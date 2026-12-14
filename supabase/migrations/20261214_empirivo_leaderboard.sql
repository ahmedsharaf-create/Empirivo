-- Empirivo rankings. Lives in its own schema so it never touches other apps in the same project.
-- The table is not exposed through the API (schema not exposed, RLS on, no policies):
-- players only reach it through the two SECURITY DEFINER functions below.

create schema if not exists empirivo;
revoke all on schema empirivo from public, anon, authenticated;

create table if not exists empirivo.players (
  id uuid primary key,
  token_hash text not null,
  name text not null check (char_length(name) between 2 and 20),
  top_business text check (top_business is null or char_length(top_business) between 2 and 20),
  country text not null default 'ZZ' check (country ~ '^[A-Z]{2}$'),
  total_profit double precision not null default 0 check (total_profit >= 0),
  -- total_profit at registration, the starting point of the "time played" sanity cap
  cap_base double precision not null default 0,
  week_start date not null,
  week_base double precision not null default 0,
  weekly_profit double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table empirivo.players enable row level security;

create index if not exists players_total_idx on empirivo.players (total_profit desc);
create index if not exists players_weekly_idx on empirivo.players (week_start, weekly_profit desc);
create index if not exists players_country_idx on empirivo.players (country, total_profit desc);

-- Same rules as lib/game/names.ts: NFKC, no control/invisible characters or <>, single spaces, max 20.
create or replace function empirivo.clean_name(p text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(
    btrim(left(
      btrim(regexp_replace(
        regexp_replace(normalize(coalesce(p, ''), NFKC),
          '[[:cntrl:]<>­​-‏‪-‮⁠-⁤﻿]', '', 'g'),
        '\s+', ' ', 'g')),
      20)),
    '')
$$;

create or replace function public.empirivo_submit(
  p_id uuid,
  p_token text,
  p_name text,
  p_business text,
  p_country text,
  p_total double precision,
  p_age_hours double precision
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row empirivo.players%rowtype;
  v_name text := empirivo.clean_name(p_name);
  v_biz text := empirivo.clean_name(p_business);
  v_country text := case when p_country ~ '^[A-Z]{2}$' then p_country else 'ZZ' end;
  v_week date := date_trunc('week', now() at time zone 'utc')::date;
  v_hash text;
  -- The best possible empire earns ~140k coins/hour; doubling offline earnings with gems
  -- can at most double that. Anything faster than this is not possible in the game.
  v_rate constant double precision := 300000;
  v_slack constant double precision := 5000;
  v_hours double precision;
  v_total double precision := p_total;
  v_week_base double precision;
begin
  if p_id is null or p_token is null or char_length(p_token) not between 32 and 128 then
    return jsonb_build_object('ok', false, 'error', 'bad_identity');
  end if;
  if v_name is null or char_length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'bad_name');
  end if;
  if v_biz is not null and char_length(v_biz) < 2 then
    v_biz := null;
  end if;
  if v_total is null or v_total = 'NaN'::double precision or v_total < 0 or v_total > 1e13 then
    return jsonb_build_object('ok', false, 'error', 'bad_score');
  end if;

  v_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  select * into v_row from empirivo.players where id = p_id for update;

  if not found then
    v_hours := least(greatest(coalesce(nullif(p_age_hours, 'NaN'::double precision), 0), 0), 720);
    if v_total > v_rate * v_hours + v_slack then
      return jsonb_build_object('ok', false, 'error', 'rejected');
    end if;
    -- Profit counts for this week only if the whole save was started this week.
    v_week_base := case when now() - make_interval(secs => v_hours * 3600) >= v_week::timestamp then 0 else v_total end;
    insert into empirivo.players (id, token_hash, name, top_business, country, total_profit, cap_base, week_start, week_base, weekly_profit)
    values (p_id, v_hash, v_name, v_biz, v_country, v_total, v_total, v_week, v_week_base, v_total - v_week_base);
    return jsonb_build_object('ok', true);
  end if;

  if v_row.token_hash <> v_hash then
    return jsonb_build_object('ok', false, 'error', 'forbidden');
  end if;
  if now() - v_row.updated_at < interval '10 seconds' then
    return jsonb_build_object('ok', true, 'throttled', true);
  end if;

  -- Totals never go down (e.g. an older save on another tab).
  v_total := greatest(v_total, v_row.total_profit);
  v_hours := extract(epoch from now() - v_row.created_at) / 3600;
  if v_total > v_row.cap_base + v_rate * v_hours + v_slack then
    return jsonb_build_object('ok', false, 'error', 'rejected');
  end if;

  if v_row.week_start <> v_week then
    v_row.week_start := v_week;
    v_row.week_base := v_row.total_profit;
  end if;

  update empirivo.players
  set name = v_name,
      top_business = v_biz,
      country = case when v_country = 'ZZ' then country else v_country end,
      total_profit = v_total,
      week_start = v_row.week_start,
      week_base = v_row.week_base,
      weekly_profit = v_total - v_row.week_base,
      updated_at = now()
  where id = p_id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.empirivo_leaderboard(
  p_scope text,
  p_player uuid,
  p_country text,
  p_limit integer default 50
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_week date := date_trunc('week', now() at time zone 'utc')::date;
  v_scope text := case when p_scope in ('weekly', 'country', 'overall') then p_scope else 'weekly' end;
  v_country text;
  v_rows jsonb;
  v_me jsonb;
  v_count bigint;
begin
  select country into v_country from empirivo.players where id = p_player;
  v_country := coalesce(v_country, case when p_country ~ '^[A-Z]{2}$' then p_country else 'ZZ' end);

  with scored as (
    select id, name, top_business, country,
      case when v_scope = 'weekly' then weekly_profit else total_profit end as score
    from empirivo.players
    where (v_scope <> 'weekly' or (week_start = v_week and weekly_profit > 0))
      and (v_scope <> 'country' or country = v_country)
  ),
  ranked as (
    select *, rank() over (order by score desc) as rnk, count(*) over () as total_count from scored
  )
  select
    (select coalesce(jsonb_agg(jsonb_build_object(
        'rank', rnk, 'name', name, 'business', top_business, 'country', country,
        'score', round(score::numeric), 'me', id = p_player) order by rnk, name), '[]'::jsonb)
     from (select * from ranked order by rnk, name limit least(greatest(coalesce(p_limit, 50), 1), 100)) top),
    (select jsonb_build_object('rank', rnk, 'score', round(score::numeric)) from ranked where id = p_player),
    (select max(total_count) from ranked)
  into v_rows, v_me, v_count;

  return jsonb_build_object(
    'scope', v_scope,
    'country', v_country,
    'weekStart', v_week,
    'players', coalesce(v_count, 0),
    'rows', v_rows,
    'me', v_me
  );
end;
$$;

revoke all on function public.empirivo_submit(uuid, text, text, text, text, double precision, double precision) from public;
revoke all on function public.empirivo_leaderboard(text, uuid, text, integer) from public;
revoke all on function empirivo.clean_name(text) from public;
grant execute on function public.empirivo_submit(uuid, text, text, text, text, double precision, double precision) to anon, authenticated;
grant execute on function public.empirivo_leaderboard(text, uuid, text, integer) to anon, authenticated;
