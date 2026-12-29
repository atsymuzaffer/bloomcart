# Bloomcart

A full-stack, Turkish-language flower and gift shop. This repository contains the application source, with a small synthetic catalog for local development.

- **Storefront:** catalog with filters, search, favourites, gift-card notes, cart, checkout with district-based delivery slots, order tracking, reviews, stock alerts, special-day reminders, newsletter, blog.
- **Administration:** orders with courier slip and card printing, refunds, stock, sales reports, customers, coupons, delivery zones and slot capacity, reviews, messages, corporate requests, home page builder, CMS, permissions, and an audit log.
- **Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, PostgreSQL, Prisma, and Auth.js. Iyzico and Resend are optional integrations.

## Local setup

Use Node.js 24, npm, and a local PostgreSQL database. Use a disposable database for sample data; do not point the setup or exporter at production.

```sh
git clone https://github.com/atsymuzaffer/bloomcart.git
cd bloomcart
npm ci
cp .env.example .env
```

Set `DATABASE_URL` to your local database, generate a unique `AUTH_SECRET` (for example, with `openssl rand -base64 32`), and set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to your app URL. The template's `CHANGE_ME_…` values are placeholders, not defaults.

To create a first administrator, set both `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in your local environment. Use a unique password of at least 12 characters and no more than 72 bytes. If either value is missing, the seed skips admin creation. It does not overwrite an existing account or log credentials. Remove the bootstrap values from your environment after setup.

```sh
npm run db:setup
npm run dev
```

Open [the storefront](http://localhost:3000) or [the admin sign-in](http://localhost:3000/admin/login). The sample artwork is local SVG; real uploads are not tracked in Git.

## Upgrading a database created with `prisma db push`

Earlier versions set the database up with `db push`, which leaves no migration history. Take a backup, then check what differs from the migrations before you mark any as applied:

```sh
npx prisma migrate status
npx prisma migrate resolve --applied 20260820120707_init
npx prisma migrate resolve --applied 20260820150000_add_order_customer_email
npx prisma migrate resolve --applied 20261228090000_catch_up_schema
npm run db:migrate
```

Only `20261229090000_store_modules` is new to such a database. Try this on a copy first. If you do not need the old data, create an empty database and run `npm run db:setup` instead.

## Going live

The admin start page lists whatever is still missing. In short:

1. **Payment.** Settings, Payment: enter the Iyzico keys and turn test mode off, or enable bank transfer with an IBAN. With neither, the shop runs in demo mode: orders are saved and no money is taken.
2. **E-mail.** Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` with a domain verified at Resend.
3. **Company details and legal texts.** Fill in the legal identity in Settings. The contracts, privacy notice and refund terms are templates and need a lawyer's review. To replace one, create a page in the admin panel with the same address, for example `gizlilik-politikasi`.
4. **Delivery.** Only districts that belong to an active delivery zone accept orders.
5. **Scheduled jobs.** Set `CRON_SECRET` and call the endpoint every 10 to 15 minutes. It closes expired card payments, sends reminders and stock alerts:

   ```sh
   curl -H "Authorization: Bearer $CRON_SECRET" https://your-shop.example/api/cron
   ```
6. **Uploads.** Set `UPLOAD_DIR` to a persistent disk. Hosts without one (most serverless platforms) lose uploaded images on each deploy.
7. **Proxy.** Rate limits use the client address from the proxy headers, so the app should only be reachable through your proxy.

`GET /api/health` returns 200 while the app and database respond.

## Demo data

For a disposable demo database, set `DEMO_EXPORT_DATABASE_URL` and run `npx tsx scripts/export-demo-db.ts`. The exporter writes a numeric-price catalog with synthetic names to stdout. It does not export users, settings, contacts, orders, media, or credentials, and it never overwrites the checked-in fixture.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The same steps run in GitHub Actions, together with the migrations and the seed on an empty database.

## License

[MIT](LICENSE).
