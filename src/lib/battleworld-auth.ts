import { createClient } from "@supabase/supabase-js";

export const OWNER_EMAIL = "shubhamchaurasia@zohomail.in";

export function getBattleworldAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function isBattleworldAuthorized(req: Request): Promise<boolean> {
  const host = req.headers.get("host") || "";
  if (
    process.env.NODE_ENV === "development" &&
    (host.startsWith("localhost") || host.startsWith("127.0.0.1"))
  ) {
    return true;
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;

  const sb = getBattleworldAdminClient();
  if (!sb) return false;
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data?.user?.email) return false;
  return data.user.email.toLowerCase() === OWNER_EMAIL;
}
