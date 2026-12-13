import Link from "next/link";
import { formatTime } from "@/lib/dates";
import { QUANTITY_FIELDS, type QuantityField } from "@/lib/roles";

export type HistoryRow = {
  id: number;
  itemId: number;
  itemName: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  byName: string;
  at: Date;
};

function describe({ field, oldValue, newValue }: HistoryRow) {
  if (field === "counted") return `Counted: ${newValue} on hand`;
  if (field === "imported") return "Imported";
  if (field === "added") return "Added";
  if (field === "removed") return "Removed from the list";
  if (field === "restored") return "Restored";
  const label = QUANTITY_FIELDS[field as QuantityField]?.label ?? (field === "name" ? "Name" : "Category");
  return `${label}: ${oldValue} to ${newValue}`;
}

export function HistoryList({ rows, showItem }: { rows: HistoryRow[]; showItem?: boolean }) {
  if (!rows.length) return <p className="text-sm">No changes yet.</p>;
  return (
    <ul className="card divide-y divide-line">
      {rows.map((row) => (
        <li key={row.id} className="px-3 py-2 text-sm">
          {showItem && (
            <Link href={`/items/${row.itemId}`} className="font-semibold text-navy underline">{row.itemName}</Link>
          )}
          <p>{describe(row)}</p>
          <p className="text-xs text-muted">{row.byName}, {formatTime(row.at)}</p>
        </li>
      ))}
    </ul>
  );
}
