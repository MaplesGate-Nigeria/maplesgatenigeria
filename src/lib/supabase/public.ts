// Cookie-less Supabase client with the publishable key, for public reads inside "use cache" functions.
// RLS limits it to published products, categories and shop settings.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
