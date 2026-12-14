import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { paramsFor, RESTORE_STATEMENTS, SNAPSHOT_QUERY } from "./sql";

const MIGRATIONS = "src/db/migrations";

async function migratedDatabase() {
  const db = new PGlite();
  for (const file of readdirSync(MIGRATIONS).filter((name) => name.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(`${MIGRATIONS}/${file}`, "utf8"));
  }
  return db;
}

async function snapshot(db: PGlite) {
  const { rows } = await db.query<{ snapshot: string }>(SNAPSHOT_QUERY);
  return rows[0].snapshot;
}

async function restore(db: PGlite, data: string) {
  for (const statement of RESTORE_STATEMENTS) await db.query(statement, paramsFor(statement, data));
}

const contents = (data: string) => ({ ...JSON.parse(data), takenAt: null });

// Each test starts real Postgres (PGlite) in-process, which takes a few seconds.
describe("backup and restore", { timeout: 30_000 }, () => {
  it("brings every row back and keeps new ids from colliding", async () => {
    const source = await migratedDatabase();
    await source.exec(`
      insert into categories (id, name, sort_order) values (3, 'Awards', 1);
      insert into items (id, code, category_id, name, sort_order, on_hand, last_counted, updated_at, updated_by)
        values (7, 'A-1', 3, 'Patch "Gold", O''Brien', 1, 4, '2026-12-01', '2026-12-01T12:34:56.789Z', 'Test');
      insert into history (id, item_id, field, old_value, new_value, by_name) values (9, 7, 'onHand', null, '4', 'Test');
      insert into members (email, name, role) values ('test@example.com', 'Test', 'viewer');
    `);
    const saved = await snapshot(source);

    const target = await migratedDatabase();
    await target.exec("insert into categories (name, sort_order) values ('Leftover', 9)");
    await restore(target, saved);

    expect(contents(await snapshot(target))).toEqual(contents(saved));
    const added = await target.query<{ id: number }>(
      "insert into categories (name, sort_order) values ('New', 2) returning id",
    );
    expect(added.rows[0].id).toBe(4);
  });

  it("handles an empty database", async () => {
    const empty = await migratedDatabase();
    const saved = await snapshot(empty);
    await restore(empty, saved);
    expect(contents(await snapshot(empty))).toEqual(contents(saved));
  });
});
