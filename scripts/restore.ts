// Puts a backup into a database: npm run db:restore -- backups/2026-12-20.json [--replace]
// Uses DATABASE_URL, or .env.local (the development branch) when it is not set.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";
import { paramsFor, RESTORE_STATEMENTS, TABLES } from "../src/backup/sql.ts";
import { ensureAuthUser } from "../src/db/auth-user.ts";

config({ path: ".env.local" });
const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error("Usage: npm run db:restore -- <backup.json> [--replace]");
  process.exit(1);
}

const url = process.env.DATABASE_URL!;
const data = readFileSync(file, "utf8");
const backup = JSON.parse(data) as { version: number; takenAt: string; members: { email: string; name: string }[] };
if (backup.version !== 1) throw new Error(`Unknown backup version: ${backup.version}`);

const sql = neon(url);
console.log(`Restoring the backup taken ${backup.takenAt} into ${new URL(url).host}`);
if (flag !== "--replace") {
  const counts = await Promise.all(TABLES.map((table) => sql.query(`select count(*)::int as n from ${table}`)));
  if (counts.some(([row]) => row.n > 0)) {
    throw new Error("That database already has data. Add --replace to overwrite all of it.");
  }
}

await sql.transaction(RESTORE_STATEMENTS.map((statement) => sql.query(statement, paramsFor(statement, data))));
const db = drizzle(url);
for (const member of backup.members) await db.execute(ensureAuthUser(member.email, member.name));
console.log(TABLES.map((table) => `${table}: ${(backup as unknown as Record<string, unknown[]>)[table].length}`).join(", "));
