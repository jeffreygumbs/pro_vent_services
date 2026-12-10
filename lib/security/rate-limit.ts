import { createHash } from "crypto";
import { headers as nextHeaders } from "next/headers";
import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

type MemoryEntry = {
  count: number;
  windowStart: number;
};

const globalForRateLimit = globalThis as unknown as {
  __proventRateLimitMemory?: Map<string, MemoryEntry>;
};

function memoryStore() {
  globalForRateLimit.__proventRateLimitMemory ??= new Map<string, MemoryEntry>();
  return globalForRateLimit.__proventRateLimitMemory;
}

function hashKey(value: string) {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RATE_LIMIT_SALT must be configured in production");
    }
    return createHash("sha256").update(`development-rate-limit-salt:${value}`).digest("hex");
  }
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

function firstHeaderValue(value: string | null) {
  return value?.split(",")[0]?.trim() || "";
}

export async function clientIdentifier(requestHeaders?: Headers) {
  const hdrs = requestHeaders ?? (await nextHeaders());
  const ip =
    firstHeaderValue(hdrs.get("x-vercel-forwarded-for")) ||
    firstHeaderValue(hdrs.get("cf-connecting-ip")) ||
    firstHeaderValue(hdrs.get("x-forwarded-for")) ||
    firstHeaderValue(hdrs.get("x-real-ip")) ||
    "unknown";
  return hashKey(ip);
}

export async function consumeRateLimit(input: {
  action: string;
  identifier?: string;
  windowSeconds: number;
  max: number;
  requestHeaders?: Headers;
}): Promise<RateLimitResult> {
  const identifier = input.identifier || (await clientIdentifier(input.requestHeaders));
  const rateKey = hashKey(`${input.action}:${identifier}`);
  const now = Date.now();
  const windowMs = input.windowSeconds * 1000;
  const sql = getSql();

  if (!sql) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL must be configured for production rate limiting");
    }

    const store = memoryStore();
    const existing = store.get(rateKey);
    if (!existing || now - existing.windowStart >= windowMs) {
      store.set(rateKey, { count: 1, windowStart: now });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (existing.count >= input.max) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((existing.windowStart + windowMs - now) / 1000),
      };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const result = await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtextextended(${rateKey}, 0))`;

    const rows = await tx<{ count: number; windowStart: number }[]>`
      select count, window_start as "windowStart"
      from app_rate_limits
      where key = ${rateKey}
      limit 1
    `;
    const existing = rows[0];

    if (!existing || now - Number(existing.windowStart) >= windowMs) {
      await tx`
        insert into app_rate_limits (key, count, window_start)
        values (${rateKey}, 1, ${now})
        on conflict (key) do update set
          count = 1,
          window_start = ${now}
      `;
      return { allowed: true, retryAfterSeconds: 0 } as RateLimitResult;
    }

    if (existing.count >= input.max) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((Number(existing.windowStart) + windowMs - now) / 1000)),
      } as RateLimitResult;
    }

    await tx`
      update app_rate_limits
      set count = count + 1
      where key = ${rateKey}
    `;
    return { allowed: true, retryAfterSeconds: 0 } as RateLimitResult;
  }) as unknown as RateLimitResult;

  return result;
}

export async function rateLimitErrorResponse(input: {
  action: string;
  identifier?: string;
  windowSeconds: number;
  max: number;
  requestHeaders?: Headers;
}) {
  const result = await consumeRateLimit(input);
  return result.allowed ? null : result;
}

export async function rateLimitResponse(input: {
  action: string;
  identifier?: string;
  windowSeconds: number;
  max: number;
  requestHeaders?: Headers;
}) {
  const result = await consumeRateLimit(input);
  if (result.allowed) return null;
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } },
  );
}
