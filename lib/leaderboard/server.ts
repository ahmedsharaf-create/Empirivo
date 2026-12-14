/**
 * Server-side bridge to the Supabase ranking functions (see supabase/migrations).
 * Runs only in the /api/leaderboard route: the browser never talks to Supabase directly,
 * and the player's country comes from Vercel's geo header, not from the client.
 */

export type Scope = "weekly" | "country" | "overall";
export const SCOPES: Scope[] = ["weekly", "country", "overall"];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TOKEN = /^[0-9a-f]{64}$/i;

export interface SubmitInput {
  id: string;
  token: string;
  name: string;
  business: string | null;
  total: number;
  ageHours: number;
}

/** Validate an untrusted POST body. Returns null when anything is malformed. */
export function parseSubmit(body: unknown): SubmitInput | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.id !== "string" || !UUID.test(b.id)) return null;
  if (typeof b.token !== "string" || !TOKEN.test(b.token)) return null;
  if (typeof b.name !== "string" || b.name.length > 80) return null;
  if (b.business !== null && b.business !== undefined && (typeof b.business !== "string" || b.business.length > 80)) return null;
  if (typeof b.total !== "number" || !Number.isFinite(b.total) || b.total < 0 || b.total > 1e13) return null;
  const age = typeof b.ageHours === "number" && Number.isFinite(b.ageHours) ? Math.max(0, b.ageHours) : 0;
  return { id: b.id, token: b.token, name: b.name, business: typeof b.business === "string" ? b.business : null, total: Math.floor(b.total), ageHours: age };
}

export function isPlayerId(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

/** Two-letter country code from Vercel's geo header, or "ZZ" when unknown. */
export function countryFrom(headers: Headers): string {
  const c = (headers.get("x-vercel-ip-country") ?? "").toUpperCase();
  return /^[A-Z]{2}$/.test(c) ? c : "ZZ";
}

export function config(): { url: string; key: string } | null {
  const url = process.env.EMPIRIVO_SUPABASE_URL;
  const key = process.env.EMPIRIVO_SUPABASE_KEY;
  return url && key ? { url: url.replace(/\/+$/, ""), key } : null;
}

export async function rpc(fn: "empirivo_submit" | "empirivo_leaderboard", args: Record<string, unknown>): Promise<unknown> {
  const cfg = config();
  if (!cfg) throw new Error("not_configured");
  const res = await fetch(`${cfg.url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: cfg.key, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`upstream_${res.status}`);
  return res.json();
}
