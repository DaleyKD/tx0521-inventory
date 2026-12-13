# TX-0521 Inventory

The troop's awards inventory, shared: On Hand, On Order, Needed, and who changed what.

Next.js (vinext) on Cloudflare Workers, Neon Postgres, Neon Auth (emailed codes, no passwords), Drizzle, Tailwind.

## Run it locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in from the Neon project `tx0521-inventory` (use the `development` branch).
3. `npm run db:migrate`
4. `npm run admin:add -- you@example.com "Your Name"`
5. `npm run dev`, then open http://localhost:3200 (the first load takes about 30 seconds)

## Who can do what

| Role | Can |
| --- | --- |
| Viewer | Look |
| Counter | Change On Hand, mark counted |
| Quartermaster | Also change On Order and Needed |
| Admin | Also manage items and people |
| System Admin | Also manage admins |

## How sign-in works

Public sign-up is off in Neon Auth. Adding a person (on the People page, or with `admin:add`) creates their account, and the `members` table decides their role. The account is inserted directly into `neon_auth."user"` ([src/db/auth-user.ts](src/db/auth-user.ts)); if Neon changes that table, adding people is what would break.

## Before going live (not done yet)

- [ ] Neon Auth: add an email service (SMTP) for the codes
- [ ] Neon Auth: add the site address as a trusted domain and turn "Allow Localhost" off
- [ ] Cloudflare: `npm run deploy`, then `wrangler secret put` for each value in `.env.example`
- [ ] Check that pages stay within the free plan's CPU limit

## The data

The inventory lives only in Neon, never in this repo. A new Neon branch of production starts with a copy of it.
