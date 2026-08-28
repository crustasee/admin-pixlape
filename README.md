This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Cloudflare Workers

This project uses [OpenNext for Cloudflare](https://opennext.js.org/cloudflare) to run Next.js on Cloudflare Workers.

For a Cloudflare Workers Builds configuration, set the commands exactly as follows:

- Build command: `npm run cf:build`
- Deploy command: `npx wrangler deploy`

Do not use `npm run build` as the Cloudflare build command. That command only creates the Next.js `.next` output; OpenNext must run afterward to create the Worker bundle in `.open-next`.

Alternatively, use `npm run deploy` as the single deploy command if the Cloudflare build command is disabled. Do not combine `npm run deploy` with a separate `npm run cf:build` unless an extra build is acceptable.

1. Authenticate Wrangler with `npx wrangler login`.
2. Add production secrets in the Cloudflare dashboard or with `npx wrangler secret put NAME`.
3. Configure the environment variables used by the app, including `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `DATABASE_URL`, `NEXT_PUBLIC_TRAKTEER_URL`, and `NEXT_PUBLIC_SAWERIA_URL` where applicable.
4. Preview the production build locally with `npm run cf:preview`.
5. Build and deploy with `npm run deploy`, or let Workers Builds run the configured build and deploy commands above.

The Worker entry point and static asset binding are defined in `wrangler.jsonc`. Do not commit `.env` files or production secrets.

## Database Schema

The D1 schema is defined in `lib/db/schema.ts` and its initial migration is generated under `drizzle/`.

1. Generate a new migration after changing the schema with `npm run db:generate`.
2. Apply the generated SQL to the remote D1 database with `npx wrangler d1 execute my-asset-db --remote --file=./drizzle/<migration>/migration.sql`.

The nested arrays and objects used by the application are stored as JSON strings in SQLite text columns (`categories`, `requirements`, `features`, `specs`, `sections`, `quote`, `checklist`, `code_snippet`, `conclusion`, `skills`, `resume`, and `socials`).

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
