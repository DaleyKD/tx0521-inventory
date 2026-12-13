import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { members } from "@/db/schema";
import { neonAuth } from "./auth";
import { can, isRole, type Permission, type Role } from "./roles";

export type Member = { email: string; name: string; role: Role };

/** The signed-in email, only if Neon Auth has verified it. */
export async function signedInEmail() {
  const { data } = await neonAuth().getSession();
  return data?.user?.emailVerified ? data.user.email.toLowerCase() : null;
}

export async function currentMember(): Promise<Member | null> {
  const email = await signedInEmail();
  if (!email) return null;
  const [row] = await db()
    .select()
    .from(members)
    .where(and(eq(members.email, email), eq(members.active, true)));
  return row && isRole(row.role) ? { email, name: row.name, role: row.role } : null;
}

/** Every page and action calls this. The role is read fresh, so removing someone takes effect at once. */
export async function requireMember(permission?: Permission): Promise<Member> {
  const member = await currentMember();
  if (!member) redirect("/sign-in");
  if (permission && !can(member.role, permission)) redirect("/");
  return member;
}
