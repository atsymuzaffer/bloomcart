# Bloomcart

A full-stack, Turkish-language flower and gift shop. This repository contains the application source, with a small synthetic catalog for local development.

- **Storefront:** catalog, search, favorites, cart, checkout, delivery, and order tracking.
- **Administration:** products, orders, customers, delivery, campaigns, media, and CMS.
- **Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, PostgreSQL, Prisma, and Auth.js. Iyzico, Resend, and Cloudinary are optional integrations.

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

Open [the storefront](http://localhost:3000) or [the admin sign-in](http://localhost:3000/admin/login). Update the store name, contact information, and policies before accepting orders. The sample artwork is a local SVG; real uploads are not tracked in Git. For production, use durable storage and restrict upload permissions and presets.

## Optional integrations

Configure payments with your own Iyzico sandbox credentials first. Leave payment, email, and cloud uploads unconfigured until you have a suitable account and settings. Store all private configuration outside Git.

For a disposable demo database, set `DEMO_EXPORT_DATABASE_URL` and run `npx tsx scripts/export-demo-db.ts`. The exporter writes a numeric-price catalog with synthetic names to stdout. It does not export users, settings, contacts, orders, media, or credentials, and it never overwrites the checked-in fixture.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```

## License

[MIT](LICENSE).
