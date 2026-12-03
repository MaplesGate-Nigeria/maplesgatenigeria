// Email-link verification by token hash (staff invites from `npm run staff:invite`, and branded email templates once
// custom SMTP is set up). Works in any browser, unlike the PKCE code flow.
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { safeNext, siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["invite", "recovery", "magiclink", "email"];

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (!(await rateLimit("auth-link", await clientIp(), 30, 600))) return NextResponse.redirect(siteUrl("/login?error=too-many"));
  if (tokenHash && type && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(siteUrl(next));
  }
  return NextResponse.redirect(siteUrl("/login?error=link"));
}
