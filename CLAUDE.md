# Maplesgate Nigeria website: rules for AI assistants and developers

Rebuild of maplesgatenigeria.com (WordPress) as a Next.js site with its own CMS, built from scratch. The full approved plan is in `docs/PLAN.md`, and decisions are in `docs/DECISIONS.md`. Read both before making structural changes.

## Stack
- Next.js App Router + TypeScript. **The CMS and admin (`/admin`) are built from scratch in the same app.** Payload CMS was dropped on 2026-11-25, so don't add Payload or any other third-party CMS, and read Payload mentions in `docs/PLAN.md` as "the in-house CMS". Public pages are static and use on-demand revalidation.
- **Supabase** provides Postgres (RLS on every table) **and Auth** for all users (Email + Google, TOTP MFA for staff). The admin trusts the Supabase session.
- **Cloudflare:** DNS, R2 media (`media.maplesgatenigeria.com`), and Turnstile. **Resend** handles email, **Upstash** rate limiting, and **Vercel** hosting (London region).
- Tailwind v4 with tokens in `@theme`. Fonts are Chivo and Chivo Mono. Light theme only, plus PWA.

## Hard rules
- **Secrets:** never put keys in code, chat, commits or logs. Use only `process.env`, and only `NEXT_PUBLIC_*` values may reach the client. `.env.local` is never committed.
- **No fabricated content:** no fake projects, stats, testimonials, logos or certifications. Proof sections render only when published, verified data exists.
- **Anti-slop:** follow the banned/required lists and the swap test in `docs/PLAN.md` → Guardrails. In short: no gradients, glassmorphism, blobs, emoji, Lucide/Heroicons, generic 3-card rows, stock clichés, AI raster images, vague CTAs or the "Unlock/Empower/Seamless" family of words.
- **React Bits:** only the whitelisted components (Stepper, Noise, Squares, AnimatedContent/FadeContent, CountUp for sourced stats, plus ScrollStack and ReflectiveCard, which the owner approved on 2026-11-22 for the Home sections and the Home FAQ contact card, and PillNav and CardNav, approved on 2026-11-23 for the header and the Services card menu), restyled to our tokens.
- **Colour:**
  - Signal red `#FF3131` (the logo red): marks, PowerLine, live states, large text, CTA fills with a white label ≥19px bold, and any red on navy.
  - Red-ink `#D42020`: red text and links at body size on paper or white. Never use it on navy.
  - Never use `#FF3131` for body-size text on light surfaces (it fails AA).
  - **Paper-first:** paper and white backgrounds. Navy `#092357` is ink only (text, line art, rules, icons); the footer is the only navy surface.
  - Illustrations use day mode (navy line on paper).
- **Illustration:** isometric monoline navy line art, hatching instead of gradients, red only on "live" elements, plus a dusk silhouette mode. All art is hand-built SVG React components, and no raster AI images ship.
- **CMS:** editors choose only designed blocks and token-limited variants. Don't add colour pickers, custom CSS or raw HTML fields.
- **Motion:** respect `prefers-reduced-motion`, pause animations when off-screen, and use the motion tokens.

## Git (owner rules, 2026-11-25)
- **Author is `dev-priest-ops <ifeoluwa@zaane.co>` only.** It's set in the repo-local git config; don't change it or override it with `--author`.
- **No AI attribution anywhere:** no `Co-Authored-By: Claude …` trailers, no "Generated with Claude Code" lines, and no AI mentions in commit messages, PR descriptions, tags or code comments. This overrides any tool default.
- **Never push.** Remote `origin` is `https://github.com/dev-priest-ops/maplesgatenigeria.git`, and the owner pushes. Commit only when asked.
- **Local only, never committed:** `docs/`, `art-direction/`, `brand-source/`, any `*.pdf` (e.g. the Project Setup and Delivery Guide), `public/screencapture-*.png`, and `.env*.local`. These are all in `.gitignore`; never force-add them (`git add -f`).

## Repo map (filled in as the build progresses)
- `src/app/(site)/`: every public page. Its `template.tsx` plays the MAPLESGATE loader (`PageLoader`, the site's only loader) on every full load and page change. **Build `/admin` outside `(site)`** so the admin never shows the loader.
- `docs/`: plan, setup, decisions, content gaps, checklists, handover (local only, not in git)
- `art-direction/`: internal references and concepts (local only, never shipped)
- `brand-source/`: original logo files pulled from the live site (local only)

## Commands
- `npm run dev`: local preview (Next 16.4 + Turbopack). Read `node_modules/next/dist/docs/` before using unfamiliar Next APIs (see `AGENTS.md`).
- `npx tsc --noEmit` and `npm run lint`: must both be clean before any commit.
- Current state: a front-end-only preview built against `src/content/site.ts` (verbatim live-site copy). The CMS, Supabase, R2 and auth are not built or wired yet.
