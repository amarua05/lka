# Lost Kits Archive: store (Next.js)

Next.js 15 (App Router) + TypeScript + Prisma + PostgreSQL. One-of-one football shirts, pay on delivery at the post office, email-verified orders, English / Macedonian / Albanian, prices in EUR with MKD and ALL display.

**Status: scaffold.** The data model, order logic, API routes and seed are written. The storefront and admin screens are NOT ported yet (the home page is a placeholder). Nothing here has been installed, built or run, so expect a few small fixes on the first `npm run build`.

## Run it locally

1. Node 20+. `npm install`
2. Create a free Postgres database (Neon works well). Copy `.env.example` to `.env` and fill it in.
3. `npx prisma migrate dev --name init`
4. `npm run db:seed` (shipping zones, exchange rates, ~600 teams and national teams, first admin)
5. `npm run dev` then open http://localhost:3000

Without `RESEND_API_KEY` the emailed codes are printed in the terminal, so you can test checkout without sending mail.

## Structure

```
prisma/schema.prisma     data model (teams, jerseys, orders, shipping zones, FX rates)
prisma/seed.ts           loads zones, countries, teams from prisma/data/*
prisma/data/             team and country lists (same format as the prototype)
messages/{en,mk,sq}.json translations (keys are the prototype's short keys)
src/server/orders.ts     createOrder, verifyOrder, changeStatus: the business rules
src/app/api/orders/...   POST /api/orders, POST /api/orders/:id/verify
src/app/api/admin/...    POST /api/admin/orders/:id/status (needs admin session)
src/lib/                 db, money (FX), email, templates, verification, session
src/app/[locale]/        storefront (en, mk, sq)
```

## Business rules already implemented

- Every jersey is unique: it is AVAILABLE or SOLD. It becomes SOLD when the customer's email code is verified, using one atomic update so two buyers cannot get the same shirt.
- Cancelling or refusing a confirmed or shipped order puts the shirts back on sale and emails the customer (cancel and shipped emails, in the customer's language).
- Shipping is flat per order by zone: Europe 5 EUR, rest of the world 15 EUR (rows in `ShippingZone`).
- Prices are stored in euro cents. The order saves the exchange rate and the amount the customer pays in MKD or ALL.
- Codes are 6 digits, hashed, expire in 10 minutes, 5 attempts.

## Still to build (in this order)

1. Storefront UI: filters from URL params (continent, country, league, team, year, size, price), cards, detail with gallery and zoom, cart, checkout, map.
2. Admin: login, orders, jersey list, upload form with team search, settings (rates, shipping, social handles).
3. Cloudinary upload (signed) and image deletion.
4. Rate limiting on `/api/orders` and the verify route.
5. Order confirmation email, expiry job for unverified orders (Vercel/Netlify cron or a scheduled function).

## Hosting notes (check each provider's current terms)

Database: Neon or Supabase free tier. Email: Resend free tier. Vercel's free Hobby plan is for non-commercial use, so for a business site compare Netlify, Cloudflare, or a paid Vercel plan.
