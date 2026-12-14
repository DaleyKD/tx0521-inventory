import { neon } from "@neondatabase/serverless";
import { SNAPSHOT_QUERY } from "./sql";

/** The part of an R2 bucket this uses. */
export type BackupBucket = { put(key: string, value: string): Promise<unknown> };

/** Saves today's snapshot of the database and returns its name in the bucket. */
export async function backUp(databaseUrl: string, bucket: BackupBucket, at: Date) {
  const [row] = await neon(databaseUrl).query(SNAPSHOT_QUERY);
  const key = `inventory/${at.toISOString().slice(0, 10)}.json`;
  await bucket.put(key, row.snapshot as string);
  return key;
}
