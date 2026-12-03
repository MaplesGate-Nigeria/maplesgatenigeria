// /robots.txt, default deny (owner, 2026-12-03: not every robot, and not every page).
// · Before launch (SITE_INDEXING not "on"): every crawler is asked to stay out.
// · After launch: anything not named below is still shut out ("*": Disallow /). Named search engines, AI *search*
//   agents (fetch a page to answer a question and cite it) and link-preview bots (WhatsApp, Facebook, X, LinkedIn…)
//   may read only the public pages and the files those pages need (CSS/JS, images, product photos). AI *training*
//   crawlers are named and refused explicitly (owner chose "AI search only").
// The public page list is PUBLIC_PAGES in src/lib/seo.ts; /shop joins only while the shop is live. The blog joins
// when it has posts. Admin, sign-in, API and auth routes are never listed, so they stay closed.
import type { MetadataRoute } from "next";
import { abs, indexable, liveProducts, PUBLIC_PAGES } from "@/lib/seo";

const SEARCH_ENGINES = ["Googlebot", "Googlebot-Image", "Bingbot", "DuckDuckBot", "Applebot", "YandexBot"];
const AI_SEARCH = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];
const LINK_PREVIEWS = ["facebookexternalhit", "WhatsApp", "Twitterbot", "LinkedInBot", "TelegramBot", "Slackbot-LinkExpanding"];
const AI_TRAINING = ["GPTBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider", "meta-externalagent"];

// Files the public pages load: Next's CSS/JS and image optimiser, drawings, product photos (served from /media/ until
// the media domain is connected), and the folders in /public.
const ASSETS = ["/_next/static/", "/_next/image", "/art/", "/media/", "/bg/", "/brand/", "/legacy/", "/hero/", "/video/", "/icon.png"];
const AI_FILES = ["/llms.txt", "/llms-full.txt", "/sitemap.xml"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!indexable) return { rules: [{ userAgent: "*", disallow: "/" }] };

  const shopLive = (await liveProducts()).length > 0;
  // "/$" is the home page only; every other entry is a path prefix (/services covers its sub-pages, /shop the products).
  const pages = [...PUBLIC_PAGES.map((p) => (p.path === "/" ? "/$" : p.path)), ...(shopLive ? ["/shop"] : [])];
  const allow = [...pages, ...ASSETS, ...AI_FILES];

  return {
    rules: [
      { userAgent: "*", disallow: "/" },
      { userAgent: AI_TRAINING, disallow: "/" },
      { userAgent: [...SEARCH_ENGINES, ...AI_SEARCH, ...LINK_PREVIEWS], allow, disallow: "/" },
    ],
    sitemap: abs("/sitemap.xml"),
  };
}
