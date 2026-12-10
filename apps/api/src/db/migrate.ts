import { config } from "dotenv";
config({ path: "../../.env" });

import { migrate } from "drizzle-orm/postgres-js/migrator";
import { client, db } from "./index";

await migrate(db, { migrationsFolder: "./drizzle" });
console.log("Migrations applied");
await client.end();
