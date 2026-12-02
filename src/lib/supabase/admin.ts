// Service-role Supabase client: bypasses RLS and can call the Auth admin API. Server-only, and only ever used
// after the DAL has confirmed an admin (src/lib/auth/dal.ts). Never import it into a client component.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase service credentials are not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
