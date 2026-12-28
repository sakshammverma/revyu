# CLAUDE.md

Guidance for Claude Code when working in this repository.

**Revyu** is a QR-code Google-review collection tool for single-outlet local shops and small businesses of any kind (launch market: India). Product docs live in `documents/` (start at `documents/INDEX.md`; current build status and plan: `documents/23-STATUS-AND-PLAN.md`). **Compliance rules CR-1 to CR-6 in `documents/03-COMPLIANCE.md` are non-negotiable**: no review gating, no incentives tied to reviews, Google link reachable at every rating, drafts built only from the customer's own tags.

## Layout

- `frontend/` Next.js 16 (App Router) + React 19 + Tailwind 4. **It is the whole product**: UI plus the API (`src/app/api/**`, logic in `src/server/`), deployed to Vercel, talking to Supabase Postgres.
- `backend/` the former FastAPI server, now only the **database toolkit**: Alembic migrations and seed scripts (Postgres). It is not deployed and serves nothing; see `backend/README.md`.
- `documents/` specs (PRD, SRS with `FR-n`/`SRS-n` IDs, data model, API spec). Production runbook (env vars, deploy, backups): `documents/26-DEPLOYMENT.md`; template env: `frontend/.env.example`.
- Every route handler goes through `handler()` in `src/server/http.ts` (error mapping, CSRF guard for cookie writes). Rate limits: `rateLimit` (per IP) / `rateLimitKey` (any key) / `rateLimitReached` (peek, for failure-only lockouts).

## Database toolkit (`cd backend`, use `.venv/Scripts/python.exe` on Windows)

```
pip install -e .[dev]
alembic upgrade head               # the ONLY way to change the schema
python -m app.seeds.plans          # plans table (no prices in code, FR-71)
python -m app.seeds.service_catalog
python -m app.seeds.dev_outlet     # demo outlet at /r/demo-shop
pytest tests -q                    # legacy suite for the retired API; still green
```

- The FastAPI app (`app/api`, `app/services`, `app/jobs`) is **retired dead code**, kept only until the TypeScript API has run in production for a while (rollback path). Do not add features there. Alembic still imports `app.models`, so the package must stay importable.
- `DATABASE_URL` here is the Supabase **session pooler** (port 5432); the Next server uses the transaction pooler (see Frontend). The session pooler allows only ~15 client connections project-wide, so `DB_POOL_SIZE` / `DB_MAX_OVERFLOW` cap SQLAlchemy.
- Migrations are hand-written; run `alembic upgrade head` after pulling, then re-pull the Drizzle schema (see Frontend).

## Frontend (`cd frontend`)

```
npm run dev          # :3000, serves the UI and the API
npx tsc --noEmit
npx eslint src
npm run test:e2e     # Playwright; starts/reuses the dev server, needs the seeded demo-shop outlet
npm test             # Vitest for src/server/** against DATABASE_URL in .env.local (rolled-back transactions)
```

- **The API is TypeScript now** (Supabase migration finished; `documents/25-SUPABASE-MIGRATION-PLAN.md`). Every endpoint is a Next route handler under `src/app/api/**` with logic in `src/server/services/*` taking a `db: DbLike` so it is testable inside a rolled-back transaction (`src/server/testing/helpers.ts`, `handlerPattern.test.ts`). Scheduled jobs are `src/server/services/jobs.ts`, triggered by Vercel Cron (`vercel.json`, a test keeps it in sync with the registry) through `/api/cron/<job>` guarded by `CRON_SECRET`. There is no proxy or second server.
- Server code reads `frontend/.env.local` (gitignored; copy `DATABASE_URL` from `backend/.env`; set `DATABASE_POOL_URL` to the same string on port 6543 (transaction pooler); set `DISABLE_RATE_LIMITS=true` locally, since limits now persist in the DB). Supabase's session pooler allows only ~15 client connections project-wide, so keep the Next server on the transaction pooler and restart a long-running `npm run dev` after changing DB env. Schema types in `src/server/db/schema.ts` come from `drizzle-kit pull`; **Alembic is still the only migration tool**, so re-pull after a migration. The DB has no defaults for ids/booleans (Python supplied them), so TS inserts must set them.
- Functions run in Singapore (`regions: ["sin1"]` in `frontend/vercel.json`), next to the database. Do not remove it: the default is Washington, which added about 2 seconds to a customer scan.
- Email goes out through `src/server/notifications/transport.ts`: Resend key, else SMTP login (`SMTP_HOST/PORT/USER/PASS`), else it only logs. Production needs one of them.
- Tests are hermetic: `vitest.config.mts` blanks every provider key (Google, Razorpay, Resend, SMTP, Supabase) whatever is in `.env.local`. Local dev with real test keys in `.env.local` will use them (e.g. Razorpay test mode), so blank them to use the mock provider.

- `e2e/compliance.spec.ts` is the CR-3 boundary (SRS-17.1a-g, ratings 1-5, 360x640). It must stay green. It targets `/r/demo-shop/review`, which works in both hub modes. The e2e run sets `DISABLE_RATE_LIMITS` (honoured only when `ENVIRONMENT=local`) and writes scans/sessions to the dev DB, so dev metrics are not real numbers.

- **This Next.js has breaking changes.** Read `frontend/node_modules/next/dist/docs/` before using a Next API. Example: `error.tsx` receives `retry`, not `reset`.
- Admin home is `/admin/customers` (founder's customer monitor, sidebar shell in `components/admin/AdminShell.tsx`). Health verdicts and MRR rules live in `src/server/services/adminCustomers.ts` (`assessHealth`, pure and unit-tested); change the rules there, not in the UI.
- Route groups: `(marketing)` public site + `/admin/*`, `(owner)/app/(portal)` owner dashboard behind the app shell, `(owner)/app/login` and `auth/magic` outside it, `r/[slug]` the customer flow.
- **Design (redesigned 2026-12-28): loud shop colours, poster type, real voices.** One idea: customers praise you out loud at the counter and Google never hears it. Flat full-bleed colours (`--sun` marigold is the brand ground, `--rani`, `--jamun`, `--firozi`, `--mirch`, `--sky`), bottle green `--night` for ink-weight surfaces, the main button and every place the shop's name appears, gold for stars. Headlines use `.poster` (Anek Latin / Devanagari 800); customer voices are white bubbles (`.say`, one-shot `.say-pop`). White pages for work inside the owner app. No gradients, glows or uppercase eyebrows. Dark ink on sun, firozi and sky; white only on rani, jamun, night (contrast is tested in `e2e/a11y`). `.night-surface` turns `.btn-primary` gold; `.sun-surface` is the marigold ground. Tokens in `src/app/globals.css`; shared primitives in `src/components/ui/`.
- **The owner's taste:** a pale, empty, "safe" hero was rejected ("looks so bad"). They want it eye-catching and realistic, for men of 40 to 50 and people of 20 to 25: real-looking Indian shops, warm light, strong contrast, big readable type.
- **How we sell it (2026-12-28):** sell a growing business, not reviews, and say the benefit directly (the owner asked for this). Headline "Grow your business. Get more customers."; the product is three benefits, always in this order: get more customers (Google), increase your sales (customers' own words), keep your customers (rewards) (`components/home/Ways.tsx`, `t.ways`). Direct benefit lines are fine; numbers, guarantees, ratings and rankings are not, and the FAQ keeps the honest answer. Indian rivals all sell "5-star reviews on autopilot"; do not copy that. The same message runs through the site (en + hi), sales deck (`lib/marketing/salesScript.ts`, kept in step with `founder/sales-demo-script.md`), signup and emails. The first sales screen must fit without scrolling.
- **Shopkeeper cut-outs** live in `public/people/` with sizes in `src/lib/marketing/people.ts`; made with an image model, cut out by `scripts/people/cutout.py` (or `flatten.py` when matting eats the hands). The QR on the hero's board is real and must decode: re-check after regenerating. Hero bubbles are sized in `cqw` of the picture box and anchored beside the face; check 1024, 1366, 1536 and 1920, in English and Hindi. No review gain is ever shown in a picture. `people/share.jpg` is the background of `opengraph-image.tsx`. The Blender films are gone from the site (`scripts/film/` is kept for reference; `public/film/shop-*.webp` stills are still used).
- **People pictures are AI-made and labelled so on the page.** Never present one as a customer.
- **Owner app navigation** (`components/portal/nav.ts`) follows the three promises: get found (Google listing, nearby shops), get trusted (QR and ask, private messages, insights), get them back (regulars, rewards). `/app/google` holds the listing checks, the public shop page switch (`/s/<slug>`, `services/shopPage.ts`), ready replies and the topics customers can tap (`services/topics.ts`: nouns only, praise is refused, CR-1). `/app/regulars` lists members away 30 days or more. `TodayCard` gives three small jobs a day (`tasksFor`). New owner text needs both `en` and `hi`.
- **Home page (`components/home/HomePage.tsx`, text in `lib/i18n/home.ts`, English `/` and Hindi `/hi`)** answers one question per section, in the order an owner asks: what do I get (`Ways`), is it for someone like me (`Heard.tsx`, three sticky scenes, no JS), why do I need it (`PickOne`), found, trusted (`FlowStory`, the pinned phone the owner likes; leave its scroll), back, how much work, how much money (`PriceBlock`), what if, start. One idea, one short sentence. Quotes from Google are word for word and linked. Never a promised result (`documents/03-COMPLIANCE.md`, sales constraints).
- **Inner marketing pages** open with `PageHero` (`tone` picks the colour, `person` adds a cut-out). `DARK_TOP` in `chrome/Header.tsx` lists only pages whose opening needs white header text; add a page there if its tone is dark. Never a dark blue hero (owner rejected it). Scroll entrances use `<Reveal>`, never above the fold.
- **The printed sign, the customer pages and the pictures match**: shop name on green, one line, a large code (`services/printAssets.ts`, `marketing/PrintedSign.tsx`, `flow/CustomerFlow.tsx`), so the customer sees they scanned the right shop.
- **Owner Overview (2026-12-28)** opens on a marigold `.stage` under the awning with the rating board (white, thick green edge, rani panel for reviews gained). One flat colour per job: messages sky, scans jamun (`PerformanceCard`, `TrendChart`), regulars firozi (`RegularsCard`, rewards data only, never joined to reviews). Menu groups are the three benefits: Get more customers, Increase your sales, Keep your customers. Page titles use `.poster`.
- **Owner dashboard cards size themselves with container queries** (`@container`, `@3xl:` / `@4xl:`), because the same card appears full width on Overview, in a third of a row, on Insights and in the sales deck. Check all of those after changing one (`RatingCard`, `WeeklyCard`, `FeedbackPeek`). Run e2e against `next build` + `next start` when a tap test flakes: on the dev server early taps land before hydration.
- The customer flow (`components/flow/CustomerFlow.tsx`) must keep the Google option and a private-feedback entry visible at every step after rating (sticky bar), using the neutral label "Post publicly on Google" (CR-3, SRS-17.1). Never add a rating-conditional way to hide it.
- **Customer pages look like the shop (2026-12-28):** `flow/Frame.tsx` has `FlowFrame` (marigold ground), `ShopFront` (name on green, awning) and `ShopBoard`; review flow, hub, menu, rewards, links and the staff counter all use them, and `marketing/FlowScreens.tsx` mirrors them on the home page phone. The tags step keeps its main button in the bottom bar, above the Google and private options, so it is in reach at 360x640. Hub tiles must stay equal in height (`auto-rows-fr`).
- **Finding shops and rivals (2026-12-29):** every shop search goes through `findShops` (`services/places.ts`) with `searchFrom(request)`: without a location Google assumes our server's city (Singapore). Rivals come from `services/niche.ts`: what the shop sells is read from its **name** first, then a specific Google type (never `restaurant`/`service`/`store` alone), and Google is searched for that, nearest first. Unknown means no comparison, never "anything nearby". Add new shop kinds to the `NICHES` table with a real listing in `niche.test.ts`. The Google project caps text searches per day (100 on 2026-12-29) and local dev shares that cap with production, so do not run live search loops.
- **Google calls cost money:** every Places call goes through `callGoogle(kind, ...)` (`services/googleUsage.ts`), which counts it before sending and stops at the free monthly allowance (a test fails on any direct `fetch`). The numbers are fixed in `LIMITS` there, by the owner's choice, not env vars: 7000 a month, and 100 a day, which must equal the daily quota set in Google Cloud and only drives the warning on the `/marketing` search screen (`UsageNotice`). Calls made with the same key outside the production database are not counted.
- Data loading in client pages: `useAsync` (`src/lib/useAsync.ts`). Toasts via `useToast()` (wrap in `ToastProvider`).

## Country-aware pricing (2026-10-21)

- A business pays the price of its **own country's** tier and currency (`country_pricing` -> `pricing_tiers` -> `plans`, read in `src/server/services/pricing.ts`). Country comes from the Google listing (`placeCountry`), falling back to the IP header; `?country=` is display-only and never decides a charge.
- Marketing pages read `GET /api/pricing` through `PricingProvider` / `<Price>` (`src/lib/pricing.tsx`). Do not hardcode a currency symbol or amount in UI copy. The marketing layout passes the India price as `initial`, so a price is in the first paint; it is dropped once the visitor's own market loads.
- Only India prices are real; other seeded prices are placeholders, set from `/admin/pricing`. Growth services and the delivered print kit are INR/India-only (`requireIndia` in `growth.ts`).
- E2E: set `E2E_PORT` if another dev server already owns :3000.

- **Launch offer (2026-12-28, India monthly plan):** ₹999 struck through, "50% off", ₹499. The regular price lives only in `LAUNCH_OFFER` (`src/server/services/pricing.ts`), reaches the UI as `regular_minor` and is drawn by `<RegularPrice>` / `<OfferTag>` / `<OfferNote>`. It is never charged, has no countdown and no yearly figure, and must stay a price new shops will really pay later. To end it, empty the object and raise the plan in `/admin/pricing`.

## Product decisions recorded 2026-10-01

- Referral: referrer gets 70% off their next invoice **only when the referred business actually pays** (first captured payment). Applied manually by the founder at v1 via `/admin/referrals`.
- Competitor Watch: wanted, uses public Google data only (works even if the rival also uses Revyu). Not built yet.
- Revyu Pro tier: parked (owner is unsure). Google Business Profile management service: dropped.
