# Set Kito — Kelantan Business Directory PWA
# Set Kito · 吉兰丹商家指南

A bilingual (中文 / English), installable Progressive Web App that helps people
discover local businesses across Kelantan — search, find nearby shops, and let
the community add missing ones.

- 📱 **Installable PWA** — add to home screen, works offline
- 🌐 **Bilingual** — Chinese (default) + English, with a language switcher
- 🔍 **Smart search** — exact matching on name/description/contact, plus an
  offline **AI guess** that infers the likely category (e.g. “hammer” →
  Hardware shop) from an English/Chinese/Malay synonym lexicon — no API key
- 📍 **Near me** — browser geolocation sorts businesses by distance
- 🗂️ **Business profiles** — contact details, WhatsApp / call / map links
- ➕ **Add a business** — community submissions with photo + GPS location,
  pending admin approval (stored in Supabase; local demo without it)
- ⚡ **Zero-config dev** — runs on bundled sample data until you connect Supabase

## Tech stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Framework  | Next.js 14 (App Router) + React + TypeScript |
| Styling    | Tailwind CSS                                 |
| i18n       | next-intl                                    |
| Database   | Supabase (PostgreSQL + Storage) — optional   |
| PWA        | Web manifest + service worker                |
| Hosting    | GitHub Pages (static export) via GitHub Actions |

## Quick start (local)

```bash
npm install
npm run dev
# open http://localhost:3000  → redirects to /zh
```

The app runs immediately using the sample data in `src/lib/sample-data.ts`.
**No database is required to see it working.**

## Connecting Supabase (real data)

> **Status: connected.** The live site runs on a Supabase project (`BizNearMe`).
> All objects are **`sk_`-prefixed** (e.g. `sk_members`, `sk_categories`,
> `sk_business_submissions`, view `sk_members_with_categories`) so they coexist
> with anything else in that project. The full applied script is
> `supabase/setup.sql`. The deploy workflow injects the project URL + publishable
> anon key at build time.

To wire a **different** project: run `supabase/setup.sql` in its SQL Editor, then
set `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (in
`.env.local` for dev, and in `.github/workflows/deploy.yml` for the deploy).

### Admin: adding & approving businesses (no code)

- **Approve a community submission** — Table Editor → `sk_business_submissions`,
  open the pending row, set **`status` = `approved`** (or `rejected`). Approved
  businesses appear in the directory automatically on the next deploy/build.
- **Add/edit a business directly** — Table Editor → `sk_members` (set a unique
  `slug`, `status = active`, `featured = true` to feature it), then link
  categories in `sk_member_categories`.
- **Photos** — uploaded submission photos land in the public `sk-submissions`
  storage bucket; curated logos go in `sk-member-logos` (paste the URL into
  `logo_url`).

The `sk_members_with_categories` view combines a business with its category
slugs, which is what the app reads.

## Deploying

### Live on GitHub Pages (automatic)

The app is configured as a **static export** and deploys to GitHub Pages via
GitHub Actions — no servers, no accounts, no manual steps.

- Workflow: `.github/workflows/deploy.yml`
- Every push to the default branch builds and publishes automatically
  (and enables Pages on the first run).
- Live URL: **https://martin1225.github.io/MemberApp/**

The build runs with `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` set from
the repo's Pages settings, so the site works under the `/MemberApp/` subpath.

To host at a root domain instead (e.g. a custom domain), set
`NEXT_PUBLIC_BASE_PATH=""` and point `NEXT_PUBLIC_SITE_URL` at the domain.

### Alternative: Vercel (adds live SSR + Supabase)

Static export works great for a public directory, but if you later want
server-side rendering or to connect Supabase at runtime, you can import the
repo at <https://vercel.com/new> and add the `NEXT_PUBLIC_SUPABASE_*` variables.
(Remove `output: 'export'` from `next.config.mjs` for full SSR on Vercel.)

### Backend → Supabase
Optional — the app ships with sample data. Create a project, run
`supabase/schema.sql` + `seed.sql`, and add the env vars to switch to live data.


## Project structure

```
src/
  app/[locale]/           # localized routes (zh / en)
    page.tsx              # home
    members/              # directory + [slug] profile
    categories/[slug]/    # members by industry
    about/                # about the chamber
  components/             # Navbar, MemberCard, MembersBrowser, PWA prompts…
  i18n/                   # next-intl routing, request, navigation
  lib/                    # supabase client, queries, sample data
  types/                  # shared TypeScript types
messages/                 # zh.json / en.json UI strings
public/
  manifest.json           # PWA manifest
  sw.js                   # service worker (offline caching)
  icons/                  # app icons (replace with the official logo)
supabase/
  schema.sql              # database schema + RLS
  seed.sql                # sample data
```

## Customising

- **Logo / icons** — replace the files in `public/icons/` and the `丹` mark in
  the navbar/footer with the chamber's official logo. Regenerate icons at
  192×192, 512×512 and a maskable 512×512.
- **Brand colours** — edit the `brand` / `gold` palette in
  `tailwind.config.ts`.
- **Contact details** — the chamber's own address/phone/email placeholders live
  in `src/components/Footer.tsx` and `src/app/[locale]/about/page.tsx`.
- **Text** — all UI strings are in `messages/zh.json` and `messages/en.json`.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## SEO

- `sitemap.xml` and `robots.txt` are generated automatically
  (`src/app/sitemap.ts`, `src/app/robots.ts`) with per-locale `hreflang`
  alternates.
- JSON-LD structured data: `Organization` on the home page and `LocalBusiness`
  on each member profile, so members can surface as rich results on Google.
- Open Graph / Twitter card metadata and canonical URLs are set in the root
  layout. Set `NEXT_PUBLIC_SITE_URL` so these use your real domain.

## Roadmap

- [x] Phase 1 — foundation: directory, profiles, categories, i18n, PWA
- [x] Committee / office-bearer page (`/committee`)
- [x] SEO: sitemap, robots, JSON-LD, Open Graph, canonical URLs
- [ ] Phase 2 — custom in-app admin (login-gated) for non-technical editors
- [ ] Phase 3 — events & news / announcements
- [ ] Phase 4 — analytics, custom domain
