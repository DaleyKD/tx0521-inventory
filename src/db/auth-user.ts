import { sql } from "drizzle-orm";

/**
 * Public sign-up is turned off in Neon Auth, so a person needs an auth account before
 * they can be sent a code. This creates one (no password) if it does not exist.
 */
export function ensureAuthUser(email: string, name: string) {
  return sql`
    insert into neon_auth."user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
    select gen_random_uuid(), ${name}, ${email}, false, now(), now()
    where not exists (select 1 from neon_auth."user" where lower(email) = ${email})
  `;
}
