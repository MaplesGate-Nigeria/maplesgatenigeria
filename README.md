# Maplesgate Nigeria

Source code for the new website of **Maplesgate Nigeria Limited** ([maplesgatenigeria.com](https://maplesgatenigeria.com)).

## About Maplesgate

Maplesgate is a clean-tech utility company with its head office in Lagos. It uses solar energy to generate clean, safe, cost-effective and sustainable electricity in urban and rural areas, for homes, businesses and communities across Nigeria.

> **Mission:** Empowering Nigerians with Clean Energy Solutions.
> **Vision:** Leading the Way in Sustainable Energy for Nigeria.

### Solar energy services
- **Solar Mini-Grids & Rural Electrification:** designing, building, deploying and managing solar mini-grids in off-grid communities, and selling the power to the homes and businesses there.
- **Solar Powered Water Pumping:** water for irrigation and domestic use.
- **Lease-to-Own Programs:** flexible payment options for switching to solar.
- **Engineering, Procurement & Construction (EPC):** design and construction of solar projects.
- **Site Assessments & Pipeline Development:** local expertise for planning solar projects in Nigeria.
- **Energizing Education & Healthcare:** hybrid systems that let schools and hospitals run without the national grid or generators.

### Power and equipment divisions
- **Power Generating Sets:** sales and servicing of diesel and gas gensets, 10 kVA to 2 MVA.
- **Equipment & Machinery:** marketing and distribution of industrial machinery and heavy equipment (sales, service and spares).
- **Agricultural Equipment:** tractors and farm implements.

### Contact
- **Head Office:** 1, Muri Okunola Street, Off Ligali Ayorinde Street, Victoria Island, Lagos
- **Phone:** 0802 240 0397 · 0806 153 6515 · 0811 295 8505

## The website

This repository replaces the old WordPress site with a faster, more secure **Next.js** site. All company copy comes word for word from the live site, and only the layout and design are new.

**Status:** front-end preview. Home, About, Contact, Services and the three equipment pages are built. Blog and Shop are placeholders until the custom CMS is built. The contact form doesn't send messages yet.

### Stack
| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 with design tokens; Chivo and Chivo Mono fonts (self-hosted) |
| Content (planned) | Custom CMS and admin built into the same app (`/admin`) |
| Data and auth (planned) | Supabase Postgres and Supabase Auth |
| Media, DNS, bot protection (planned) | Cloudflare R2, DNS and Turnstile |
| Email and rate limiting (planned) | Resend and Upstash |
| Hosting | Vercel |

### Design principles
- Paper and white backgrounds with navy ink. Signal red `#FF3131` is the Maplesgate logo red, and it's kept for highlights and calls to action.
- Illustrations are hand-built SVG line art. No stock photos or AI images.
- Built for phones first. Animations respect the "reduce motion" setting and pause when off-screen.
- No invented content: no made-up projects, statistics or testimonials.

## Getting started

Requires Node.js 20 or later.

```bash
npm install
cp .env.example .env.local   # fill in values; never commit this file
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local development server |
| `npm run build` | Creates the production build |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npx tsc --noEmit` | Type-checks the project |

Lint and the type-check must both pass before every commit.

## Project structure

```
src/
  app/          pages and routes (home, about, contact, services, blog, shop)
  components/
    art/        hand-built SVG illustrations
    bits/       adapted animated UI components (navigation, card stack)
    site/       page sections: header, footer, hero, FAQ, contact form
    ui/         icons and layout primitives
  content/      site copy taken word for word from the live site
  lib/          shared helpers
public/         images, video, brand marks
```

## Contributing

Read [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md) before making changes. They hold the design, content and git rules for developers and AI assistants. Secrets live only in `.env.local` and the deployment environment, never in the code.

© Maplesgate Nigeria Limited. All rights reserved.
