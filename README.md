# Lost Kits Archive: store (Next.js)

Next.js 15 (App Router) + TypeScript + Prisma + PostgreSQL. One-of-one football shirts, pay on delivery at the post office, email-verified orders, English / Macedonian / Albanian, prices in EUR with MKD and ALL display.

**Status: built and running.** Storefront, checkout, and admin (orders, adding and editing jerseys with Cloudinary photos, settings, password) are all in place and have been exercised end to end against a live database, Resend, and Cloudinary. Rate limiting, the order emails to the customer and the owner, and the unverified-order expiry job are wired up too.

## Run it locally

1. Node 20+. `npm install`
2. Create a free Postgres database (Neon works well). Copy `.env.example` to `.env` and fill it in. Uploading photos needs the Cloudinary keys.
3. `npm run db:deploy` (creates the tables from `prisma/migrations`)
4. `npm run db:seed` (shipping zones, exchange rates, ~600 teams and national teams, first admin). `ADMIN_PASSWORD` is only read when that admin is first created; after that, change it in `/admin/settings`.
5. `npm run db:seed:dev-jerseys` (optional — a few sample jerseys so the storefront has something to show without going through Upload first)
6. `npm run dev` then open http://localhost:3000, or `/admin` to sign in with `ADMIN_EMAIL`/`ADMIN_PASSWORD`

Without `RESEND_API_KEY` the emailed codes are printed in the terminal, so you can test checkout without sending mail. `npm test` checks how prices are written in each language, search and filters, the owner's new-order email, how a visitor's address is read for the rate limits, that a photo upload that hangs is tried again, and that every admin page and route requires a sign-in.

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
src/app/api/admin/...         login/logout, password, jerseys, teams, settings, order status
src/app/api/cron/expire-orders  sweep for abandoned PENDING_VERIFICATION orders
netlify/functions/            calls that sweep every hour
src/lib/                      db, money + fx (prices), email, templates, verification, session,
                               cloudinary + photo, settings, rate-limit, admin-guard, catalog,
                               button-styles, jersey-art (shirts without photos), world-map.json
src/components/               storefront UI, with the admin's in admin/
src/app/[locale]/             storefront (en, mk, sq)
src/app/admin/                admin panel (plain English, no locale prefix)
```

## Business rules already implemented

- Every jersey is unique: it is AVAILABLE or SOLD. It becomes SOLD when the customer's email code is verified, using one atomic update so two buyers cannot get the same shirt.
- Cancelling or refusing a confirmed or shipped order puts the shirts back on sale. The customer is emailed, in their language, when an order is confirmed, shipped or cancelled. A refused parcel sends no email.
- The owner is emailed, in English, about every confirmed order. It goes to the address in `/admin/settings`, or to the first admin's until one is saved there.
- Shipping is flat per order by zone: Europe 5 EUR, rest of the world 15 EUR (rows in `ShippingZone`, editable from `/admin/settings`).
- Prices are stored in euro cents. The order saves the exchange rate and the amount the customer pays in MKD or ALL. Both FX rates are editable from `/admin/settings`.
- Codes are 6 digits, hashed, expire in 10 minutes, 5 attempts. `POST /api/cron/expire-orders` (bearer-token protected) sweeps orders whose code expired without ever being verified. Netlify calls it every hour.
- `POST /api/orders`, the verify route, and admin login are all rate-limited per IP (and per email for order creation), backed by a DB table so limits hold across serverless instances.
- Condition is New with tags, Mint, Excellent, Good or Worn. It's hidden until someone has graded the shirt. Match-worn and match-issued are a separate field, with a badge and a filter.
- Sold shirts leave the shop and are listed on `/sold`.
- Search nicknames ("man utd") are in `src/lib/team-aliases.ts`. The league "Various" means unknown and is never shown.
- A jersey's notes and flaws are shown to customers exactly as written, in all three languages.
- The version `REPLICA` is shown as "Fan version", because "replica" can read as a fake in Macedonian and Albanian.
- Editing a jersey keeps its web address, so shared links still work, and existing orders keep the title and price they were placed with.
- A jersey can't be deleted (`409`) while it's in any order that hasn't expired. Deleting one also removes its Cloudinary photos and any expired orders for it, which were never confirmed.
- Changing the admin password in `/admin/settings` signs out every other browser. If it's forgotten, run `node -p "require('bcryptjs').hashSync('the new password', 12)"` and paste the result into that admin's `passwordHash` in `npm run db:studio`.
- Every admin page except the login must call `requireAdminPage()` itself. The check in the layout isn't enough: Next.js can send a page's data without running the layout.
- The Instagram handle set in `/admin/settings` is what the storefront's footer and "ask about this jersey" button actually show (env vars are just the fallback before Settings has been saved once).

## Known gaps

- The about, returns and privacy texts in `src/lib/info-pages.ts` are drafts. The privacy page still needs the seller's legal name and address.

Small, intentionally deferred:

- No "resend code" endpoint — the checkout UI's recovery path is to resubmit the shipping form, which always issues a fresh code.
- `AdminRole` (`OWNER`/`STAFF`) exists in the schema but every signed-in admin currently has identical permissions.
- `BlockedContact` has no admin UI yet.
- New countries created via the admin "add new team" flow default to not-shippable. Tick them in `/admin/settings` to ship there; their shipping zone can't be edited yet.
- Country names are in English in all three languages.

## Before launch

- [ ] Verify a domain in Resend and set `EMAIL_FROM` to an address on it. The sandbox sender only delivers to the Resend account's own address, so customers would never get their code.
- [x] Change the example admin password in `/admin/settings`.
- [x] Replace the sample shirts with real ones.
- [ ] In `/admin/settings`, set the owner's address for new-order emails and confirm the shipping prices and the exchange rates.
- [ ] Ask the post office where it collects cash on delivery, then tick only those countries in `/admin/settings` (198 after seeding).
- [ ] Have the seller approve the returns, privacy and about texts, and enter a public contact email in `/admin/settings`.
- [ ] Grade the shirts that have no condition yet.
- [ ] Have a native speaker read `messages/mk.json`, `messages/sq.json` and the emails in `src/lib/templates.ts`.
- [x] Set the variables in Netlify (see Hosting), with new secrets. A new production database also needs `npm run db:seed` run against it once.
- [ ] Turn off the "Powered by Netlify" badge that floats over the shop: Project configuration > General > Powered by Netlify badge. Free teams created on or after 30 October 2026 need a paid plan for that.
- [ ] Give local development its own database (a Neon branch) once real orders come in. Until then `npm run dev` changes the live shop, and `npm run db:seed:dev-jerseys` would put the samples back in it.

## Database changes

`npm run build` runs `prisma migrate deploy`, which applies any migrations in `prisma/migrations/` that the database hasn't had yet. To change the schema: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name <what-changed>` locally, and commit the new migration folder. Never use `prisma db push` against the live database; it skips the migration history.

**One-time step for a database created before this (with `db push`):** the first deploy fails with `P3005` (database not empty). Tell Prisma the existing tables already match the migrations, once, using that database's `DIRECT_URL`:

```
npx prisma migrate resolve --applied 20261215013935_init
npx prisma migrate resolve --applied 20261215025836_rate_limit_hit
```

## Hosting (Netlify)

- **Deploys:** Netlify runs `npm run build` for every push to `main`. It recognises Next.js by itself, so there is no `netlify.toml`.
- **Variables:** under Project configuration > Environment variables, set everything from `.env.example` except `ADMIN_EMAIL`, `ADMIN_PASSWORD` (only the seed reads those) and the optional `CONTACT_INSTAGRAM`. The build stops and names any that are missing. A changed value only counts after a new deploy.
- **Database engine:** `binaryTargets` in `prisma/schema.prisma` adds the engine Netlify's servers need. Without it the build passes, but every page that reads the database fails.
- **Order cleanup:** `netlify/functions/expire-orders.mts` calls `/api/cron/expire-orders` every hour, on the published site only.
- **Photo uploads:** one request can carry about 4.5 MB, so the upload form shrinks each of the 6 photos to 700 KB or less.
- **Speed:** Netlify runs the site's code in Ohio unless a paid (Pro) plan picks another region, and the current database is in Frankfurt, so every query crosses the Atlantic. Keep the two in the same place if pages feel slow.

On another host, call `POST /api/cron/expire-orders` from its own scheduler with the `CRON_SECRET` bearer token, and change `getClientIp` in `src/lib/rate-limit.ts` to the header that host sets for the visitor's address.
