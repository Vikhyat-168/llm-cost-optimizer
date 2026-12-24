import { createClient } from "@supabase/supabase-js";

/** Server-only client. It uses the secret key, so import it from API routes and server components only. */
export function getDb() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Database is not configured");
  return createClient(url, key, { auth: { persistSession: false } });
}