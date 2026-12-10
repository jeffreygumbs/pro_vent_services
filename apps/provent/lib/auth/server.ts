import { betterAuth } from "better-auth";
import { z } from "zod";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { drizzle } from "drizzle-orm/postgres-js";
import { getSql } from "@/lib/db";
import { account, rateLimit, session, user, verification } from "@/lib/db-schema";
import { sendPasswordResetEmail, sendVerificationEmail } from "./email";
import { mutateStore } from "@/lib/portal/store";


const signupProfileSchema = z.object({
  phone: z.string().trim().min(7).max(32).optional(),
  companyName: z.string().trim().max(120).optional(),
  address: z.string().trim().min(3).max(120).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  province: z.string().trim().min(2).max(80).optional(),
  postalCode: z.string().trim().min(5).max(16).optional(),
});

async function createSignupProfile(user: { email: string; name?: string | null }, body: unknown) {
  const parsed = signupProfileSchema.safeParse(body && typeof body === "object" ? body : {});
  const details = parsed.success ? parsed.data : {};
  const email = user.email.toLowerCase();

  await mutateStore((store) => {
    const existing = store[email];
    store[email] = {
      jobs: existing?.jobs ?? [],
      quotes: existing?.quotes ?? [],
      invoices: existing?.invoices ?? [],
      messages: existing?.messages ?? [],
      user: {
        ...(existing?.user ?? {}),
        name: user.name || existing?.user.name || email,
        company: details.companyName || existing?.user.company || "",
        phone: details.phone || existing?.user.phone,
        type: details.companyName ? "company" : existing?.user.type || "individual",
        address: details.address && details.city && details.province && details.postalCode
          ? {
              street: details.address,
              city: details.city,
              province: details.province,
              postalCode: details.postalCode,
              country: "Canada",
            }
          : existing?.user.address,
      },
    };
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as {
  __proventAuthInstances?: Map<string, AuthInstance>;
};

function authSecret() {
  const secret = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("BETTER_AUTH_SECRET must be configured in production");
    }
    return "local-development-only-secret";
  }
  if (process.env.NODE_ENV === "production" && secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters in production");
  }
  return secret;
}

function normalizeBaseUrl(baseURL: string) {
  return baseURL.replace(/\/$/, "");
}

function isLoopbackBaseUrl(baseURL: string) {
  try {
    const hostname = new URL(baseURL).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
}

function trustedOrigins(baseURL: string) {
  const configured = (process.env.BETTER_AUTH_TRUSTED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  const values = new Set([normalizeBaseUrl(baseURL), ...configured]);
  if (process.env.NODE_ENV !== "production") {
    values.add("http://localhost:4201");
    values.add("http://localhost:4202");
    values.add("http://localhost:3000");
  }
  return [...values];
}

function shouldRequireEmailVerification() {
  if (typeof process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === "string") {
    return process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === "true";
  }
  return process.env.NODE_ENV === "production";
}

function disabledAuthPaths() {
  const disabled = ["/change-email", "/delete-user", "/delete-user/callback"];
  if (process.env.BETTER_AUTH_DISABLE_SIGNUP === "true") disabled.push("/sign-up/email");
  return disabled;
}

function createAuth(baseURLInput: string) {
  const sql = getSql();
  if (!sql) {
    throw new Error("DATABASE_URL must be configured for authentication");
  }

  const baseURL = normalizeBaseUrl(baseURLInput);
  if (process.env.NODE_ENV === "production" && !baseURL.startsWith("https://") && !isLoopbackBaseUrl(baseURL)) {
    throw new Error("BETTER_AUTH_URL must use HTTPS in production");
  }

  const db = drizzle(sql, { schema: { user, session, account, verification, rateLimit } });
  const requireEmailVerification = shouldRequireEmailVerification();

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user, session, account, verification, rateLimit },
    }),
    baseURL,
    secret: authSecret(),
    basePath: "/api/auth",
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification,
      sendResetPassword: async ({ user: authUser, url }) => {
        await sendPasswordResetEmail(authUser, url);
      },
    },
    emailVerification: {
      sendOnSignUp: requireEmailVerification,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user: authUser, url }) => {
        await sendVerificationEmail(authUser, url);
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "client",
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          after: async (createdUser, context) => {
            try {
              await createSignupProfile(createdUser, context?.body);
            } catch (error) {
              console.error("Failed to create portal profile:", error);
            }
          },
        },
      },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 10,
      max: 100,
    },
    disabledPaths: disabledAuthPaths(),
    trustedOrigins: trustedOrigins(baseURL),
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
      ipAddress: {
        ipAddressHeaders: ["x-vercel-forwarded-for", "cf-connecting-ip", "x-forwarded-for", "x-real-ip"],
      },
    },
    plugins: [nextCookies()],
  });
}

export function getAuth(baseURLInput?: string) {
  const baseURL = normalizeBaseUrl(
    baseURLInput ||
      process.env.BETTER_AUTH_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.NODE_ENV === "production" ? "" : "http://localhost:4201"),
  );

  if (!baseURL) {
    throw new Error("BETTER_AUTH_URL or NEXT_PUBLIC_APP_URL must be configured in production");
  }

  globalForAuth.__proventAuthInstances ??= new Map<string, AuthInstance>();
  const cached = globalForAuth.__proventAuthInstances.get(baseURL);
  if (cached) return cached;

  const instance = createAuth(baseURL);
  globalForAuth.__proventAuthInstances.set(baseURL, instance);
  return instance;
}

export type PortalSession = Awaited<ReturnType<AuthInstance["api"]["getSession"]>>;
