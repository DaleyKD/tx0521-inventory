# Agent notes

The TX-0521 awards inventory. See [README.md](README.md) for the stack, roles, sign-in, checks and deploys.

## Git

- Never commit to `main`. Work on a branch and open a pull request.
- Branch names are `purpose/short-slug`, with `feat`, `fix`, `chore`, `docs` or `refactor` as the purpose.
- Commit and pull request titles start the same way, such as `fix: keep counts after sign-in`.
- Pull requests are squash merged.

## Commands

- `npm run dev` (port 3200)
- Before a pull request: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`
- Schema change: edit `src/db/schema.ts`, run `npm run db:generate`, commit the migration

## Data

- This repo is public. No inventory data, member emails, youth names or secrets in it.
- Local work uses the Neon `development` branch, never `main`.
- Reach Neon through the `neon-tx0521` MCP server ([.mcp.json](.mcp.json)), signed in as the troop's Neon account.
- Never migrate production by hand. The deploy does it, while the old version is still serving, so a migration must not break that version.

## UI

- Design for phones first (375px) and meet WCAG AA.
- Dropdowns use `src/components/Select.tsx`, never a bare `<select>`.
- No italic titles. The current page in the nav is a filled tab, not an underline.
- Brand styling follows tx0521.org and traillifeusa.com. Lucide icons are welcome.

## Writing

- No em dashes, in code, content or docs.
- Keep docs short and easy to skim.
