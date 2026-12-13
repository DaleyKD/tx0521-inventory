// Creates (or restores) a System Admin: npm run admin:add -- you@example.com "Your Name"
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";
import { members } from "../src/db/schema.ts";
import { ensureAuthUser } from "../src/db/auth-user.ts";

config({ path: ".env.local" });
const [rawEmail, ...nameParts] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
const name = nameParts.join(" ").trim();
if (!email?.includes("@") || !name) {
  console.error('Usage: npm run admin:add -- you@example.com "Your Name"');
  process.exit(1);
}

const db = drizzle(process.env.DATABASE_URL!);
await db.execute(ensureAuthUser(email, name));
await db
  .insert(members)
  .values({ email, name, role: "system_admin" })
  .onConflictDoUpdate({ target: members.email, set: { name, role: "system_admin", active: true } });
console.log(`${email} is now a System Admin.`);
