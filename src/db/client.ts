import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let instance: NeonHttpDatabase<typeof schema> | undefined;

/** Created on first use so a build without DATABASE_URL still works. */
export function db() {
  instance ??= drizzle(process.env.DATABASE_URL!, { schema });
  return instance;
}
