"use server";

import { asc, eq, max, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { ensureAuthUser } from "@/db/auth-user";
import { categories, history, items, members } from "@/db/schema";
import { today } from "./dates";
import { canManageRole, isRole, QUANTITY_FIELDS, type QuantityField } from "./roles";
import { requireMember } from "./session";

const MAX_QUANTITY = 100_000;
const isQuantity = (n: number) => Number.isInteger(n) && n >= 0 && n <= MAX_QUANTITY;
const text = (form: FormData, key: string, max = 100) => String(form.get(key) ?? "").trim().slice(0, max);

export type SaveResult = { ok: true } | { ok: false; error: string };

/**
 * Changes one number. `expected` is what the person was looking at, so two people
 * editing the same row cannot silently overwrite each other.
 */
export async function setQuantity(
  itemId: number,
  field: QuantityField,
  value: number,
  expected: number,
): Promise<SaveResult> {
  if (!Object.hasOwn(QUANTITY_FIELDS, field)) return { ok: false, error: "Unknown field." };
  const member = await requireMember(QUANTITY_FIELDS[field].permission);
  if (!isQuantity(value)) return { ok: false, error: "Enter a whole number, 0 or more." };
  if (value === expected) return { ok: true };

  const column = sql.identifier(items[field].name);
  // One statement, so the change and its history entry are saved together or not at all.
  const result = await db().execute(sql`
    with changed as (
      update items set ${column} = ${value}, updated_at = now(), updated_by = ${member.name}
      where id = ${itemId} and ${column} = ${expected} and not archived
      returning id
    )
    insert into history (item_id, field, old_value, new_value, by_name)
    select id, ${field}, ${String(expected)}, ${String(value)}, ${member.name} from changed
  `);
  revalidatePath("/");
  return result.rowCount
    ? { ok: true }
    : { ok: false, error: "Someone else just changed this. The latest number is shown now." };
}

export async function markCounted(itemId: number): Promise<SaveResult> {
  const member = await requireMember("count");
  const day = today();
  await db().execute(sql`
    with changed as (
      update items set last_counted = ${day}, updated_at = now(), updated_by = ${member.name}
      where id = ${itemId} and not archived
      returning id, on_hand
    )
    insert into history (item_id, field, new_value, by_name)
    select id, 'counted', on_hand::text, ${member.name} from changed
  `);
  revalidatePath("/");
  return { ok: true };
}

/** Adds an item, or renames / moves one. */
export async function saveItem(form: FormData) {
  const member = await requireMember("items");
  const id = Number(form.get("id")) || null;
  const name = text(form, "name");
  const categoryId = Number(form.get("categoryId"));
  const [category] = await db().select().from(categories).where(eq(categories.id, categoryId));
  if (!name || !category) redirect(id ? `/items/${id}` : "/items/new");

  if (id) {
    const [before] = await db().select().from(items).where(eq(items.id, id));
    if (!before) redirect("/");
    const changes: { field: string; oldValue: string; newValue: string }[] = [];
    if (before.name !== name) changes.push({ field: "name", oldValue: before.name, newValue: name });
    if (before.categoryId !== categoryId) {
      const [old] = await db().select().from(categories).where(eq(categories.id, before.categoryId));
      changes.push({ field: "category", oldValue: old.name, newValue: category.name });
    }
    if (changes.length) {
      await db().batch([
        db().update(items).set({ name, categoryId, updatedAt: new Date(), updatedBy: member.name }).where(eq(items.id, id)),
        db().insert(history).values(changes.map((c) => ({ ...c, itemId: id, byName: member.name }))),
      ]);
    }
  } else {
    const [{ last }] = await db().select({ last: max(items.sortOrder) }).from(items).where(eq(items.categoryId, categoryId));
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
    const taken = new Set((await db().select({ code: items.code }).from(items).orderBy(asc(items.id))).map((r) => r.code));
    let code = slug;
    for (let n = 2; taken.has(code); n++) code = `${slug}-${n}`;
    const [added] = await db()
      .insert(items)
      .values({ code, name, categoryId, sortOrder: (last ?? -1) + 1, updatedAt: new Date(), updatedBy: member.name })
      .returning({ id: items.id });
    await db().insert(history).values({ itemId: added.id, field: "added", newValue: name, byName: member.name });
  }
  revalidatePath("/");
  redirect("/");
}

/** Hides an item (or brings it back). Nothing is deleted, so history stays intact. */
export async function setArchived(form: FormData) {
  const member = await requireMember("items");
  const id = Number(form.get("id"));
  const archived = form.get("archived") === "true";
  await db().batch([
    db().update(items).set({ archived, updatedAt: new Date(), updatedBy: member.name }).where(eq(items.id, id)),
    db().insert(history).values({ itemId: id, field: archived ? "removed" : "restored", byName: member.name }),
  ]);
  revalidatePath("/");
  redirect(`/items/${id}`);
}

export async function addMember(form: FormData) {
  const actor = await requireMember("people");
  const email = text(form, "email", 254).toLowerCase();
  const name = text(form, "name");
  const role = text(form, "role");
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || !isRole(role) || !canManageRole(actor.role, role)) {
    redirect("/people?error=invalid");
  }
  const [existing] = await db().select().from(members).where(eq(members.email, email));
  if (existing) redirect("/people?error=exists");
  await db().execute(ensureAuthUser(email, name));
  await db().insert(members).values({ email, name, role });
  revalidatePath("/people");
  redirect("/people");
}

export async function updateMember(form: FormData) {
  const actor = await requireMember("people");
  const email = text(form, "email", 254).toLowerCase();
  const role = text(form, "role");
  const active = form.get("active") === "true";
  const [target] = await db().select().from(members).where(eq(members.email, email));
  // Nobody can change their own access, so the last System Admin cannot lock everyone out.
  if (
    !target || email === actor.email || !isRole(role) || !isRole(target.role) ||
    !canManageRole(actor.role, role) || !canManageRole(actor.role, target.role)
  ) {
    redirect("/people?error=invalid");
  }
  await db().update(members).set({ role, active }).where(eq(members.email, email));
  revalidatePath("/people");
  redirect("/people");
}
