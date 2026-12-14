// The app's four tables, in an order that satisfies their foreign keys.
// The neon_auth schema is left out: sign-in accounts are recreated from `members`.
export const TABLES = ["categories", "items", "history", "members"] as const;

/** One statement, so every table is read at the same moment. Returns one JSON string. */
export const SNAPSHOT_QUERY = `select json_build_object(
  'version', 1,
  'takenAt', now(),
  ${TABLES.map((table) => `'${table}', coalesce((select json_agg(t) from ${table} t), '[]'::json)`).join(",\n  ")}
)::text as snapshot`;

/** Run in one transaction. `$1`, where present, is the snapshot JSON. */
export const RESTORE_STATEMENTS = [
  ...[...TABLES].reverse().map((table) => `delete from ${table}`),
  ...TABLES.map((table) => `insert into ${table} select * from json_populate_recordset(null::${table}, $1::json -> '${table}')`),
  // Restored rows keep their ids, so move each counter past them.
  ...["categories", "items", "history"].map(
    (table) => `select setval(pg_get_serial_sequence('${table}', 'id'), coalesce(max(id), 1), max(id) is not null) from ${table}`,
  ),
];

export const paramsFor = (statement: string, snapshot: string) => (statement.includes("$1") ? [snapshot] : []);
