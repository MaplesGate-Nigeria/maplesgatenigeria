// /llms-full.txt: /llms.txt plus the services in detail and the full published catalogue. Text built in src/lib/llms.ts.
import { llmsFullTxt } from "@/lib/llms";

export async function GET() {
  return new Response(await llmsFullTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
