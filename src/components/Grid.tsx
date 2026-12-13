"use client";

import { Check, Search, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Select } from "@/components/Select";
import { markCounted, setQuantity, type SaveResult } from "@/lib/actions";
import { formatDay } from "@/lib/dates";
import { can, QUANTITY_FIELDS, type QuantityField, type Role } from "@/lib/roles";

export type GridItem = {
  id: number;
  name: string;
  categoryId: number;
  onHand: number;
  onOrder: number;
  needed: number;
  lastCounted: string | null;
  updatedBy: string | null;
};

const FIELDS = Object.keys(QUANTITY_FIELDS) as QuantityField[];
const COLUMNS = "sm:grid sm:grid-cols-[minmax(0,1fr)_4.25rem_4.25rem_4.25rem_3rem_4rem] lg:grid-cols-[minmax(0,1fr)_6rem_6rem_6rem_5rem_5rem] sm:items-center sm:gap-2";
const balance = (item: GridItem) => item.onHand + item.onOrder - item.needed;

export function Grid({
  role,
  today,
  groups,
}: {
  role: Role;
  today: string;
  groups: { id: number; name: string; items: GridItem[] }[];
}) {
  const [search, setSearch] = useState("");
  const [shortOnly, setShortOnly] = useState(false);
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");

  const query = search.trim().toLowerCase();
  const inCategory = groups.filter((group) => !category || String(group.id) === category);
  const visible = inCategory
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => (!shortOnly || balance(item) < 0) && `${group.name} ${item.name}`.toLowerCase().includes(query),
      ),
    }))
    .filter((group) => group.items.length > 0);
  const shortCount = inCategory.flatMap((g) => g.items).filter((i) => balance(i) < 0).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-auto sm:min-w-0 sm:flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items"
            aria-label="Search items"
            className="min-h-11 w-full pl-9"
          />
        </div>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
          wrapperClassName="w-full sm:w-64"
        >
          <option value="">All categories</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>{group.name}</option>
          ))}
        </Select>
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-brown-dark">
          <input type="checkbox" className="size-5" checked={shortOnly} onChange={(e) => setShortOnly(e.target.checked)} />
          Short only ({shortCount})
        </label>
      </div>

      <p
        role="status"
        className={message ? "sticky top-2 z-10 rounded-md border border-red bg-white px-3 py-2 text-sm text-red" : "sr-only"}
      >
        {message}
      </p>

      {visible.length === 0 && <p className="text-sm">No items match.</p>}

      {visible.map((group) => (
        <section key={group.id} aria-labelledby={`category-${group.id}`} className="card">
          <div className={`rounded-t-md border-b-2 border-tan px-3 py-3 ${COLUMNS}`}>
            <h2 id={`category-${group.id}`} className="text-sm tracking-wider uppercase">{group.name}</h2>
            {[...FIELDS.map((f) => QUANTITY_FIELDS[f].label), "Total", "+/-"].map((label) => (
              <span key={label} aria-hidden="true" className="hidden text-center text-[0.7rem] font-bold tracking-wider text-muted uppercase sm:block">{label}</span>
            ))}
          </div>
          <ul className="divide-y divide-line">
            {group.items.map((item) => (
              <Row key={item.id} item={item} role={role} today={today} report={setMessage} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Row({
  item,
  role,
  today,
  report,
}: {
  item: GridItem;
  role: Role;
  today: string;
  report: (message: string) => void;
}) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const difference = balance(item);

  function save(action: () => Promise<SaveResult>) {
    startSaving(async () => {
      let result: SaveResult;
      try {
        result = await action();
      } catch {
        result = { ok: false, error: "Not saved. Check your connection and try again." };
      }
      report(result.ok ? "" : `${item.name}: ${result.error}`);
      router.refresh();
    });
  }

  return (
    <li className={`px-3 py-2.5 ${COLUMNS} ${saving ? "opacity-60" : ""}`}>
      <div>
        <Link href={`/items/${item.id}`} className="text-sm font-bold text-brown-dark underline-offset-4 hover:text-red hover:underline">
          {item.name}
        </Link>
        <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted">
          <span>{item.lastCounted ? `Counted ${formatDay(item.lastCounted)}` : "Never counted"}</span>
          {item.updatedBy && <span>Edited by {item.updatedBy}</span>}
          {can(role, "count") && item.lastCounted !== today && (
            <button
              type="button"
              disabled={saving}
              onClick={() => save(() => markCounted(item.id))}
              className="inline-flex min-h-8 items-center gap-1 rounded font-bold text-navy hover:underline"
            >
              <Check aria-hidden="true" className="size-4" />
              Mark Counted<span className="sr-only">: {item.name}</span>
            </button>
          )}
        </p>
      </div>
      <div className="mt-1 grid grid-cols-5 gap-2 text-center sm:contents">
        {FIELDS.map((field) => (
          <label key={field} className="block">
            <span className="block text-xs text-muted sm:sr-only">{QUANTITY_FIELDS[field].label}</span>
            {can(role, QUANTITY_FIELDS[field].permission) ? (
              <input
                // A new key resets the box whenever the saved number changes.
                key={item[field]}
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                defaultValue={item[field]}
                aria-label={`${QUANTITY_FIELDS[field].label}: ${item.name}`}
                className="w-full text-center tabular-nums"
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                onBlur={(e) => {
                  const value = e.target.value === "" ? NaN : Number(e.target.value);
                  if (value === item[field]) return;
                  if (!Number.isInteger(value) || value < 0) {
                    e.target.value = String(item[field]);
                    report(`${item.name}: enter a whole number, 0 or more.`);
                    return;
                  }
                  save(() => setQuantity(item.id, field, value, item[field]));
                }}
              />
            ) : (
              <span className="block py-2 tabular-nums">{item[field]}</span>
            )}
          </label>
        ))}
        <p>
          <span className="block text-xs text-muted sm:sr-only">Total</span>
          <span className="block py-2 text-muted tabular-nums">{item.onHand + item.onOrder}</span>
        </p>
        <p>
          <span className="block text-xs text-muted sm:sr-only">+/-</span>
          <span
            className={`flex items-center justify-center gap-1 rounded py-2 font-extrabold tabular-nums ${difference < 0 ? "bg-red text-white" : "text-brown-dark"}`}
          >
            {difference < 0 && <TriangleAlert aria-hidden="true" className="size-3.5" />}
            {difference}
            {difference < 0 && <span className="sr-only"> (short)</span>}
          </span>
        </p>
      </div>
    </li>
  );
}
