import { config } from "dotenv";
config({ path: "../../.env" });

import { Hono } from "hono";

const app = new Hono();

app.all("/api/auth/*", (c) =>
  c.json(
    {
      error: "This legacy auth service is disabled. Authentication is served directly by the portal applications.",
    },
    410,
  ),
);

app.get("/health", (c) =>
  c.json({
    status: "ok",
    database: "postgresql",
    auth: "portal-local-better-auth",
  }),
);

const port = process.env.PORT ? parseInt(process.env.PORT) : 3001;
console.log(`API server running on http://localhost:${port}`);

Bun.serve({
  fetch: app.fetch,
  port,
});
