# Lost Kits Archive: store (Next.js)

Next.js 15 (App Router) + TypeScript + Prisma + PostgreSQL. One-of-one football shirts, pay on delivery at the post office, email-verified orders, English / Macedonian / Albanian, prices in EUR with MKD and ALL display.

**Status: built and running.** Storefront, checkout, and admin (login, orders, jersey upload with Cloudinary photos, settings) are all in place and have been exercised end to end against a live database, Resend, and Cloudinary. Rate limiting, the order-confirmation email, and the unverified-order expiry job are wired up too.

## Run it locally

1. Node 20+. `npm install`
2. Create a free Postgres database (Neon works well). Copy `.env.example` to `.env` and fill it in.
3. `npx prisma migrate dev --name init`
4. `npm run db:seed` (shipping zones, exchange rates, ~600 teams and national teams, first admin)
5. `npm run db:seed:dev-jerseys` (optional — a few sample jerseys so the storefront has something to show without going through Upload first)
6. `npm run dev` then open http://localhost:3000, or `/admin` to sign in with `ADMIN_EMAIL`/`ADMIN_PASSWORD`

Without `RESEND_API_KEY` the emailed codes are printed in the terminal, so you can test checkout without sending mail.

## Structure

```
prisma/schema.prisma          data model (teams, jerseys, orders, shipping zones, FX rates, rate limiting)
prisma/seed.ts                loads zones, countries, teams from prisma/data/*
prisma/seed-dev-jerseys.ts    dev-only sample jerseys, not part of the production seed
prisma/data/                  team and country lists (same format as the prototype)
messages/{en,mk,sq}.json      storefront translations (keys are the prototype's short keys)
src/server/orders.ts          createOrder, verifyOrder, changeStatus, expireStalePendingOrders
src/server/{auth,jerseys,teams,settings}.ts   admin business logic
src/app/api/orders/...        POST /api/orders, POST /api/orders/:id/verify
src/app/api/admin/...         login/logout, jerseys, teams, settings, order status
src/app/api/cron/expire-orders  scheduled sweep for abandoned PENDING_VERIFICATION orders
src/lib/                      db, money (FX), email, templates, verification, session,
                               cloudinary, rate-limit, admin-guard, geo-map, catalog
src/app/[locale]/             storefront (en, mk, sq)
src/app/admin/                admin panel (plain English, no locale prefix)
```

## Business rules already implemented

- Every jersey is unique: it is AVAILABLE or SOLD. It becomes SOLD when the customer's email code is verified, using one atomic update so two buyers cannot get the same shirt.
- Cancelling or refusing a confirmed or shipped order puts the shirts back on sale and emails the customer (cancel and shipped emails, in the customer's language). A confirmed order also gets its own confirmation email.
- Shipping is flat per order by zone: Europe 5 EUR, rest of the world 15 EUR (rows in `ShippingZone`, editable from `/admin/settings`).
- Prices are stored in euro cents. The order saves the exchange rate and the amount the customer pays in MKD or ALL. Both FX rates are editable from `/admin/settings`.
- Codes are 6 digits, hashed, expire in 10 minutes, 5 attempts. `POST /api/cron/expire-orders` (bearer-token protected, Vercel Cron-compatible) sweeps orders whose code expired without ever being verified.
- `POST /api/orders`, the verify route, and admin login are all rate-limited per IP (and per email for order creation), backed by a DB table so limits hold across serverless instances.
- Deleting a jersey that was ever part of a real order is blocked (`409`) — only unordered jerseys can be deleted, which also removes their Cloudinary photos.
- Instagram/Facebook handles set in `/admin/settings` are what the storefront's footer and "ask about this jersey" button actually show (env vars are just the fallback before Settings has been saved once).

## Known gaps (small, intentionally deferred)

- No "resend code" endpoint — the checkout UI's recovery path is to resubmit the shipping form, which always issues a fresh code.
- `AdminRole` (`OWNER`/`STAFF`) exists in the schema but every signed-in admin currently has identical permissions.
- `BlockedContact` has no admin UI yet.
- New countries created via the admin "add new team" flow default to not-shippable — there's no UI yet for editing which countries are shippable or which shipping zone they belong to.

## Database changes

`npm run build` runs `prisma migrate deploy`, which applies any migrations in `prisma/migrations/` that the database hasn't had yet. To change the schema: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name <what-changed>` locally, and commit the new migration folder. Never use `prisma db push` against the live database; it skips the migration history.

**One-time step for a database created before this (with `db push`):** the first deploy fails with `P3005` (database not empty). Tell Prisma the existing tables already match the migrations, once, using that database's `DIRECT_URL`:

```
npx prisma migrate resolve --applied 20261215013935_init
npx prisma migrate resolve --applied 20261215025836_rate_limit_hit
```

## Hosting notes (check each provider's current terms)

Database: Neon or Supabase free tier. Email: Resend free tier. Vercel's free Hobby plan is for non-commercial use, so for a business site compare Netlify, Cloudflare, or a paid Vercel plan. `vercel.json` wires up the expire-orders cron for Vercel; other hosts need their own scheduler pointed at the same URL with the `CRON_SECRET` bearer token.
