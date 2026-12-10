import postgres from "postgres";

type SqlClient = ReturnType<typeof postgres>;

const globalForDb = globalThis as unknown as { __proventSql?: SqlClient };

export function getDatabaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function getSql(): SqlClient | null {
  const connectionString = getDatabaseUrl();

  if (!connectionString) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL must be configured in production");
    }
    return null;
  }

  if (!globalForDb.__proventSql) {
    globalForDb.__proventSql = postgres(connectionString, {
      max: 3,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }

  return globalForDb.__proventSql;
}

export function usingDatabase() {
  return Boolean(getDatabaseUrl());
}

export async function withAdvisoryLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const sql = getSql();
  if (!sql) return fn();

  const reserved = await sql.reserve();
  try {
    await reserved`select pg_advisory_lock(hashtextextended(${key}, 0))`;
    return await fn();
  } finally {
    try {
      await reserved`select pg_advisory_unlock(hashtextextended(${key}, 0))`;
    } finally {
      reserved.release();
    }
  }
}
