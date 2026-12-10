import { mkdir, readFile } from "fs/promises";
import path from "path";
import { getSql, usingDatabase } from "@/lib/db";

const DATA_DIR = path.join(process.cwd(), "..", "..", "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

export type User = {
  id: string;
  email: string;
  name: string;
  role?: string;
  passwordHash?: string;
};

export type CreateUserInput = {
  email: string;
  name: string;
  password: string;
  role?: string;
};

async function readDevelopmentUsers(): Promise<User[]> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("File-backed users are not available in production; configure DATABASE_URL");
  }
  await mkdir(DATA_DIR, { recursive: true }).catch(() => undefined);
  try {
    const content = await readFile(USERS_FILE, "utf-8");
    return JSON.parse(content || "[]") as User[];
  } catch {
    return [];
  }
}

export async function getUsers(): Promise<User[]> {
  const sql = getSql();
  if (sql) {
    return sql<User[]>`
      select id, email, name, role
      from "user"
      order by created_at asc
    `;
  }
  return readDevelopmentUsers();
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const sql = getSql();
  if (sql) {
    const rows = await sql<User[]>`
      select id, email, name, role
      from "user"
      where lower(email) = lower(${email})
      limit 1
    `;
    return rows[0] ?? null;
  }

  const users = await readDevelopmentUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function createUser(): Promise<User> {
  throw new Error("Direct user creation is disabled. Use the Better Auth sign-up flow.");
}
