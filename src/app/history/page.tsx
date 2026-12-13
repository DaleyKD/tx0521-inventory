import { desc, eq, ne } from "drizzle-orm";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { HistoryList } from "@/components/HistoryList";
import { db } from "@/db/client";
import { history, items } from "@/db/schema";
import { requireMember } from "@/lib/session";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <History />
    </Suspense>
  );
}

async function History() {
  const member = await requireMember();
  const rows = await db()
    .select({
      id: history.id,
      itemId: history.itemId,
      itemName: items.name,
      field: history.field,
      oldValue: history.oldValue,
      newValue: history.newValue,
      byName: history.byName,
      at: history.at,
    })
    .from(history)
    .innerJoin(items, eq(items.id, history.itemId))
    .where(ne(history.field, "imported"))
    .orderBy(desc(history.id))
    .limit(200);

  return (
    <>
      <Header member={member} current="history" />
      <main className="mx-auto max-w-2xl space-y-4 px-3 py-4">
        <h1 className="text-xl font-bold">Recent Changes</h1>
        <HistoryList rows={rows} showItem />
      </main>
    </>
  );
}
