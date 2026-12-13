import { asc, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { HistoryList } from "@/components/HistoryList";
import { Select } from "@/components/Select";
import { db } from "@/db/client";
import { categories, history, items } from "@/db/schema";
import { saveItem, setArchived } from "@/lib/actions";
import { can } from "@/lib/roles";
import { requireMember } from "@/lib/session";

/** One item: its history, and for admins its name and category. "/items/new" adds one. */
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Item params={params} />
    </Suspense>
  );
}

async function Item({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const member = await requireMember(isNew ? "items" : undefined);
  const itemId = Number(id);
  if (!isNew && !Number.isInteger(itemId)) notFound();

  const [item] = isNew ? [] : await db().select().from(items).where(eq(items.id, itemId));
  if (!isNew && !item) notFound();

  const allCategories = await db().select().from(categories).orderBy(asc(categories.sortOrder));
  const rows = item
    ? await db().select().from(history).where(eq(history.itemId, item.id)).orderBy(desc(history.id)).limit(100)
    : [];

  return (
    <>
      <Header member={member} current="items" />
      <main className="mx-auto max-w-2xl space-y-4 px-3 py-4">
        <h1 className="text-xl font-bold">{item?.name ?? "Add Item"}</h1>
        {item?.archived && <p className="text-sm font-semibold text-red">Removed from the list.</p>}

        {can(member.role, "items") && (
          <form action={saveItem} className="card space-y-3 p-3">
            <input type="hidden" name="id" value={item?.id ?? ""} />
            <label className="label">
              Name
              <input name="name" required maxLength={100} defaultValue={item?.name} className="mt-1 w-full font-normal" />
            </label>
            <label className="label">
              Category
              <Select name="categoryId" defaultValue={item?.categoryId} wrapperClassName="mt-1">
                {allCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </label>
            <button className="button">{item ? "Save Changes" : "Add Item"}</button>
          </form>
        )}

        {item && can(member.role, "items") && (
          <form action={setArchived}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="archived" value={String(!item.archived)} />
            <button className="button-quiet">{item.archived ? "Restore Item" : "Remove From List"}</button>
          </form>
        )}

        {item && (
          <>
            <h2 className="text-sm tracking-wider uppercase">History</h2>
            <HistoryList rows={rows.map((r) => ({ ...r, itemName: item.name }))} />
          </>
        )}
      </main>
    </>
  );
}
