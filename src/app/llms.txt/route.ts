// /llms.txt: a short, plain-text guide to the site for AI assistants (llmstxt.org). Text built in src/lib/llms.ts.
import { llmsTxt } from "@/lib/llms";

export async function GET() {
  return new Response(await llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
