// The Worker entry point (wrangler.jsonc `main`): vinext serves the pages, and
// this adds the handler for the weekly backup's Cron Trigger.
import vinextWorker from "vinext/server/fetch-handler";
import { backUp, type BackupBucket } from "./src/backup/run";

export * from "vinext/server/fetch-handler";

type Env = { DATABASE_URL: string; BACKUPS: BackupBucket };

const worker = {
  ...vinextWorker,
  async scheduled(controller: { scheduledTime: number }, env: Env) {
    // An error here shows up as a failed run under the Worker's Cron Triggers.
    const key = await backUp(env.DATABASE_URL, env.BACKUPS, new Date(controller.scheduledTime));
    console.log(`Backup saved: ${key}`);
  },
};

export default worker;
