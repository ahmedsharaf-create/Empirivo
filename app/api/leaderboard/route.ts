import { config, countryFrom, isPlayerId, parseSubmit, rpc, SCOPES, type Scope } from "@/lib/leaderboard/server";

const NO_STORE = { "Cache-Control": "no-store" };

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: NO_STORE });
}

/** GET /api/leaderboard?scope=weekly|country|overall&player=<uuid> */
export async function GET(request: Request) {
  if (!config()) return json({ error: "not_configured" }, 503);
  const params = new URL(request.url).searchParams;
  const scopeParam = params.get("scope");
  const scope: Scope = SCOPES.includes(scopeParam as Scope) ? (scopeParam as Scope) : "weekly";
  const player = params.get("player");
  try {
    const data = await rpc("empirivo_leaderboard", {
      p_scope: scope,
      p_player: isPlayerId(player) ? player : null,
      p_country: countryFrom(request.headers),
      p_limit: 50,
    });
    return json(data);
  } catch {
    return json({ error: "unavailable" }, 502);
  }
}

/** POST /api/leaderboard  { id, token, name, business, total, ageHours } */
export async function POST(request: Request) {
  if (!config()) return json({ error: "not_configured" }, 503);
  const text = await request.text();
  if (text.length > 2000) return json({ ok: false, error: "too_large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const input = parseSubmit(body);
  if (!input) return json({ ok: false, error: "bad_request" }, 400);
  try {
    const result = await rpc("empirivo_submit", {
      p_id: input.id,
      p_token: input.token,
      p_name: input.name,
      p_business: input.business,
      p_country: countryFrom(request.headers),
      p_total: input.total,
      p_age_hours: input.ageHours,
    });
    return json(result);
  } catch {
    return json({ ok: false, error: "unavailable" }, 502);
  }
}
