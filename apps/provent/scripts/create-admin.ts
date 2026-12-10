import { config } from "dotenv";
import { fileURLToPath } from "url";

const rootEnvPath = fileURLToPath(new URL("../../../.env", import.meta.url));
config({ path: rootEnvPath, quiet: true });
config({ quiet: true });
process.env.AUTH_REQUIRE_EMAIL_VERIFICATION ??= "false";

const args = process.argv.slice(2);
const promoteExisting = args.includes("--promote-existing");
const [email, passwordArg, nameArg] = args.filter((arg) => arg !== "--promote-existing");
const password = passwordArg || process.env.ADMIN_PASSWORD;
const name = nameArg || process.env.ADMIN_NAME;

if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
  console.error("Usage: bun scripts/create-admin.ts <email> [password] [name] [--promote-existing]");
  console.error("Prefer passing the password through the ADMIN_PASSWORD environment variable instead of the command line.");
  process.exit(1);
}
if (!password || password.length < 12) {
  console.error("Admin password must be at least 12 characters");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL must be configured");
  process.exit(1);
}

const { getAuth } = await import("../lib/auth/server");
const { getSql } = await import("../lib/db");

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:4201").replace(/\/$/, "");
const normalizedEmail = email.trim().toLowerCase();
const displayName = name || "Pro-Vent Admin";

const sql = getSql();
if (!sql) {
  console.error("DATABASE_URL must be configured");
  process.exit(1);
}

const existing = await sql<{ id: string }[]>`
  select id from "user" where lower(email) = ${normalizedEmail} limit 1
`;

if (existing.length && !promoteExisting) {
  console.error("A user with this email already exists. Re-run with --promote-existing only if you intentionally want to make that existing user an admin.");
  await sql.end();
  process.exit(1);
}

if (!existing.length) {
  const auth = getAuth(baseURL);
  const response = await auth.handler(new Request(`${baseURL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: baseURL,
    },
    body: JSON.stringify({ email: normalizedEmail, password, name: displayName }),
  }));

  if (!response.ok) {
    console.error(`Failed to create admin user (${response.status})`);
    await sql.end();
    process.exit(1);
  }
}

const rows = await sql<{ id: string }[]>`
  update "user"
  set role = 'admin', email_verified = true, updated_at = now()
  where lower(email) = ${normalizedEmail}
  returning id
`;

if (!rows.length) {
  console.error("User was not found after signup; admin promotion failed");
  process.exit(1);
}

console.log(`Admin user configured for ${normalizedEmail}`);
await sql.end();
