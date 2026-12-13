import { asc, eq } from "drizzle-orm";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Grid } from "@/components/Grid";
import { Header } from "@/components/Header";
import { db } from "@/db/client";
import { categories, items } from "@/db/schema";
import { today } from "@/lib/dates";
import { can } from "@/lib/roles";
import { requireMember } from "@/lib/session";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Items />
    </Suspense>
  );
}

async function Items() {
  const member = await requireMember();
  const [allCategories, allItems] = await Promise.all([
    db().select().from(categories).orderBy(asc(categories.sortOrder)),
    db().select().from(items).where(eq(items.archived, false)).orderBy(asc(items.sortOrder), asc(items.id)),
  ]);
  const groups = allCategories.map((category) => ({
    id: category.id,
    name: category.name,
    items: allItems
      .filter((item) => item.categoryId === category.id)
      .map(({ id, name, categoryId, onHand, onOrder, needed, lastCounted, updatedBy }) => ({
        id, name, categoryId, onHand, onOrder, needed, lastCounted, updatedBy,
      })),
  }));

  return (
    <>
      <Header member={member} current="items" />
      <main className="mx-auto max-w-5xl space-y-4 px-3 py-4">
        <h1 className="sr-only">Items</h1>
        <Grid role={member.role} today={today()} groups={groups} />
        {can(member.role, "items") && <Link href="/items/new" className="button">
            <Plus aria-hidden="true" className="size-4" />
            Add Item
          </Link>}
      </main>
    </>
  );
}
