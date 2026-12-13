import { asc } from "drizzle-orm";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { Select } from "@/components/Select";
import { db } from "@/db/client";
import { members } from "@/db/schema";
import { addMember, updateMember } from "@/lib/actions";
import { canManageRole, isRole, ROLES, type Role } from "@/lib/roles";
import { requireMember } from "@/lib/session";

type Props = { searchParams: Promise<{ error?: string }> };

export default function Page({ searchParams }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <People searchParams={searchParams} />
    </Suspense>
  );
}

function RoleOptions({ actor }: { actor: Role }) {
  return (Object.keys(ROLES) as Role[])
    .filter((role) => canManageRole(actor, role))
    .map((role) => <option key={role} value={role}>{ROLES[role].label}: {ROLES[role].help}</option>);
}

async function People({ searchParams }: Props) {
  const member = await requireMember("people");
  const { error } = await searchParams;
  const people = await db().select().from(members).orderBy(asc(members.name));

  return (
    <>
      <Header member={member} current="people" />
      <main className="mx-auto max-w-2xl space-y-4 px-3 py-4">
        <h1 className="text-xl font-bold">People</h1>
        {error && (
          <p role="alert" className="rounded-md border border-red bg-white px-3 py-2 text-sm text-red">
            {error === "exists" ? "That email is already on the list." : "That change is not allowed. Check the details."}
          </p>
        )}

        <form action={addMember} className="card space-y-3 p-3">
          <h2 className="text-sm tracking-wider uppercase">Add Person</h2>
          <label className="label">
            Name
            <input name="name" required maxLength={100} className="mt-1 w-full font-normal" />
          </label>
          <label className="label">
            Email
            <input name="email" type="email" required maxLength={254} className="mt-1 w-full font-normal" />
          </label>
          <label className="label">
            Role
            <Select name="role" defaultValue="viewer" wrapperClassName="mt-1">
              <RoleOptions actor={member.role} />
            </Select>
          </label>
          <button className="button">Add Person</button>
          <p className="text-xs text-muted">No invitation is emailed. Send them the site address and they sign in with this email.</p>
        </form>

        <ul className="card divide-y divide-line">
          {people.map((person) => {
            const role = isRole(person.role) ? person.role : "viewer";
            const editable = person.email !== member.email && canManageRole(member.role, role);
            return (
              <li key={person.email} className="space-y-2 p-3 text-sm">
                <p className="font-semibold">{person.name}{!person.active && " (no access)"}</p>
                <p className="break-all text-muted">{person.email}</p>
                {editable ? (
                  <form action={updateMember} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="email" value={person.email} />
                    <Select name="role" defaultValue={role} key={role} aria-label={`Role: ${person.name}`} wrapperClassName="max-w-full min-w-0">
                      <RoleOptions actor={member.role} />
                    </Select>
                    <Select name="active" defaultValue={String(person.active)} key={String(person.active)} aria-label={`Access: ${person.name}`}>
                      <option value="true">Can sign in</option>
                      <option value="false">No access</option>
                    </Select>
                    <button className="button-quiet">Save</button>
                  </form>
                ) : (
                  <p>{ROLES[role].label}</p>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
