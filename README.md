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

## Checks and deploys

Every pull request runs typecheck, lint, tests, a build, a dry-run deploy, and the migrations against a throwaway Postgres ([ci.yml](.github/workflows/ci.yml)).

Merging to `main` deploys. Cloudflare Workers Builds runs `npm run deploy`, which migrates the production database, builds, and deploys to https://inventory.tx0521.org ([scripts/deploy.ts](scripts/deploy.ts)). The old version keeps serving while this runs, so a migration must not break it. Never migrate production by hand.

## First-time setup (not done yet)

- [ ] GitHub: protect `main` (pull request and passing checks required)
- [ ] Neon Auth, `main` branch: add an email service (SMTP) for the codes
- [ ] Neon Auth, `main` branch: trust `https://inventory.tx0521.org` and turn "Allow Localhost" off
- [ ] Cloudflare: connect the repo to Workers Builds. Production branch `main`, no build command, deploy command `npm run deploy`, other branches off
- [ ] Cloudflare: build variable `DATABASE_URL` (production), stored as a secret
- [ ] Cloudflare: `wrangler secret put` for each value in `.env.example`
- [ ] Check that pages stay within the free plan's CPU limit

## Backups

Every Sunday at 09:00 UTC the Worker saves the whole inventory, including members, to the private R2 bucket `tx0521-inventory-backups` as `inventory/<date>.json`. Neon itself only keeps about 6 hours of history.

To restore, download a backup into `backups/` (never commit it) and load it:

```
npx wrangler r2 object get tx0521-inventory-backups/inventory/2026-12-20.json --file backups/2026-12-20.json --remote
npm run db:restore -- backups/2026-12-20.json --replace
```

That restores into the database in `.env.local` (development). For production, set `DATABASE_URL` to the `main` branch's connection string first. `--replace` overwrites everything there.

## The data

The inventory lives only in Neon, never in this repo. A new Neon branch of production starts with a copy of it.
