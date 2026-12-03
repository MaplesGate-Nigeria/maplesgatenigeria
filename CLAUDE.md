# Maplesgate Nigeria website: rules for AI assistants and developers

Rebuild of maplesgatenigeria.com (WordPress) as a Next.js site with its own CMS, built from scratch. The full approved plan is in `docs/PLAN.md`, and decisions are in `docs/DECISIONS.md`. Read both before making structural changes.

## Stack
- Next.js App Router + TypeScript. **The CMS and admin (`/admin`) are built from scratch in the same app.** Payload CMS was dropped on 2026-11-25, so don't add Payload or any other third-party CMS, and read Payload mentions in `docs/PLAN.md` as "the in-house CMS". Public pages are static and use on-demand revalidation.
- **Supabase** provides Postgres (RLS on every table) **and Auth** for all users (Email + Google, TOTP MFA for staff). The admin trusts the Supabase session.
- **Cloudflare:** DNS, R2 media (`media.maplesgatenigeria.com`), and Turnstile. **Resend** handles email, **Upstash** rate limiting, and **Vercel** hosting (London region).
- Tailwind v4 with tokens in `@theme`. Fonts are Chivo and Chivo Mono (self-hosted in `src/app/fonts`); the one exception is Big Shoulders 900 for the shop tagline only (`ShopTagline`, owner 2026-12-03). Light theme only, plus PWA.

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
- **No browser dialogs:** never `window.alert`, `confirm` or `prompt`. Use custom modals (`ConfirmSubmit` in the admin, `<dialog>`-based components elsewhere) (owner, 2026-12-03).

## Git (owner rules, 2026-11-25)
- **Author is `dev-priest-ops <ifeoluwa@zaane.co>` only.** It's set in the repo-local git config; don't change it or override it with `--author`.
- **No AI attribution anywhere:** no `Co-Authored-By: Claude …` trailers, no "Generated with Claude Code" lines, and no AI mentions in commit messages, PR descriptions, tags or code comments. This overrides any tool default.
- **Never push.** Remote `origin` is `https://github.com/dev-priest-ops/maplesgatenigeria.git`, and the owner pushes. Commit only when asked.
- **Local only, never committed:** `docs/`, `art-direction/`, `brand-source/`, any `*.pdf` (e.g. the Project Setup and Delivery Guide), `public/screencapture-*.png`, and `.env*.local`. These are all in `.gitignore`; never force-add them (`git add -f`).

## Repo map (filled in as the build progresses)
- `src/app/(site)/`: every public page. Its `layout.tsx` holds the public header and footer, and its `template.tsx` plays the MAPLESGATE loader (`PageLoader`, the site's only loader) on every full load and page change. **Build `/admin` outside `(site)`** so the admin never shows the public shell or the loader.
- `src/app/(auth)/`: staff sign-in steps on Supabase Auth: `/login`, `/forgot-password`, `/update-password`, `/mfa/setup`, `/mfa/verify`, `/suspended` (actions in `actions.ts`). Email links return through `src/app/auth/callback` (PKCE) and `src/app/auth/confirm` (token hash). Invite-only is enforced in the database: the Before User Created hook (`public.hook_before_user_created`) refuses any non-email account, so Google can't create accounts; the callback deletes any role-less account.
- `src/app/admin/`: the in-house admin (outside `(site)`), Shopify-style UI kit in `components/admin/ui.tsx`. Home (catalogue analytics, `lib/shop/insights.ts`), products, categories (the only product grouping), shop settings, users (`admin/users/`, admins only; directory via the service-role RPC `admin_staff_directory`). Mutations in `admin/actions.ts` and `admin/users/actions.ts`, uploads in `admin/api/upload`. Every page/action/handler calls the DAL (`src/lib/auth/dal.ts`); `src/proxy.ts` is only a fast pre-check. Each admin page sets `instant = false`.
- **Roles** (`src/lib/auth/roles.ts`): `admin` and `editor` only (staff, `/admin`, invite-only, TOTP required). The role lives on `profiles.role` (what RLS and the DAL read) and is mirrored from `app_metadata.role` by a trigger. The guide's business/customer/user types are left out for the present setup; a customer role returns with checkout. Don't add roles without the owner. RLS writes need role + `aal2` + an active profile. Deletes (products, categories, enquiries) are admin only (`DELETE_ROLES`, owner 2026-12-03); editors add, edit and archive.
- Email: `src/lib/email/send.ts` (Resend REST) and branded templates in `src/lib/email/`. Needs the sending domain verified in Resend.
- Enquiries (forms/leads): the Contact form (`ContactForm`) and the product quote modal (`components/shop/QuoteRequest.tsx`) post to the server actions in `src/app/(site)/actions.ts`. Each one: zod validation, honeypot, Turnstile (`src/lib/turnstile.ts`, widget `components/site/Turnstile.tsx`; dev uses Cloudflare's test keys), rate limits, an idempotency key (unique column), insert into `public.enquiries` with the service role, then `after()` emails every active admin (`admin_notification_emails` RPC, template `lib/email/enquiry.ts`, reply-to the visitor). Admin module at `/admin/enquiries` (status, internal note, reply links; admins delete). Turnstile also guards `/login` and `/forgot-password`.
- Analytics (built in, cookieless, owner 2026-12-03; replaces the GA4 plan): beacon `components/site/Analytics.tsx` in the `(site)` layout posts to `src/app/api/collect` (skips bots, signed-in staff, admin/auth paths; rate limited), which stores `public.page_views` with a daily-salted visitor hash (no cookies, no raw IPs). The admin reads `analytics_report(days, scope)` at `/admin/analytics` (whole site or shop only) and on the dashboard. No consent banner is needed; don't add GA4 without the owner.
- Legal + SEO: `/privacy` and `/terms` (text in `src/content/legal.ts`, kept true to the setup: change it when data handling changes). `src/lib/seo.ts` holds the page list and the `SITE_INDEXING=on` launch switch used by the root robots meta and `app/robots.ts`; `app/sitemap.ts`, `app/llms.txt`, `app/llms-full.txt` (text in `src/lib/llms.ts`, no CONFIRM-flagged claims). Production needs `NEXT_PUBLIC_SITE_URL` set to the live domain.
- Rate limiting (`src/lib/ratelimit.ts`) on every public write point: Upstash when configured, else the Postgres counter `public.rate_limit_hit` (service role). Fails open.
- `supabase/migrations/`: SQL migrations, applied in filename order. Never edit one that has run; add a new file.
- Shop data: `src/lib/shop/schema.ts` (zod + types; categories have one optional level of subcategories via `parent_id`), `src/lib/shop/queries.ts` (cached public reads, tag `products` / `shop-settings`). Photos are optional: products without them show a drawn illustration from `src/components/shop/art/`, always labelled "Illustration". `artKeyFor` picks the drawing from the product's own name via the ordered regex list in `rules.ts` (then its subcategory's, then its parent's); add a rule plus a drawing for any new machine type. Drawings are served as static files at `/art/<key>.svg` (route `src/app/art/[file]`, serializer `art/svg.tsx` with literal token colours) and shown with `ArtImage`; never inline them in lists (116 inline drawings made `/shop` 10.5 MB). Client components import only `art/image.tsx` and `art/rules.ts`. Bulk photo import at `/admin/products/import-photos` (`PhotoImporter`, matcher `src/lib/shop/match-files.ts`, browser ZIP reader `src/lib/unzip.ts`, attach action `attachMedia`). Catalogue mapping from the 2026 profile: `scripts/catalog/profile-2026.mjs`, seeded by `npm run catalog:seed`. Media in R2 via `src/lib/r2.ts`; URLs from `mediaUrl()` (falls back to the `/media/<key>` route while the media domain isn't connected).
- `docs/`: plan, setup, decisions, content gaps, checklists, handover, and `docs/prd-docs/` (production-readiness checklist) (local only, not in git)
- `art-direction/`: internal references and concepts (local only, never shipped)
- `brand-source/`: original logo files pulled from the live site (local only)

## Commands
- `npm run dev`: local preview (Next 16.4 + Turbopack). Read `node_modules/next/dist/docs/` before using unfamiliar Next APIs (see `AGENTS.md`).
- `npx tsc --noEmit` and `npm run lint`: must both be clean before any commit.
- `npm run staff:invite -- <email> <admin|editor>`: creates/updates a staff account and prints a one-time set-password link (no email sent). Reads `.env`.
- `npm run catalog:seed [-- --dry-run]`: adds the 2026 profile's categories and draft products; idempotent, never overwrites admin edits.
- Current state (2026-12-03): public pages built against `src/content/site.ts` (verbatim live-site copy). Supabase Auth (staff + TOTP, invite-only), the admin (dashboard, shop module with subcategories and photo import, users module) and the `/shop` catalogue are wired to the dev Supabase project and R2; 140 profile products are seeded as drafts. Forms/leads (Contact + quote requests → `/admin/enquiries`, admin emails) are built (2026-12-03). Blog, bookings and checkout are not built yet.
- Dev gotcha: the Tailwind Turbopack loader caches `@theme`. After adding theme tokens, make a real content edit to `globals.css` (a `touch` isn't enough) or restart `npm run dev`.
