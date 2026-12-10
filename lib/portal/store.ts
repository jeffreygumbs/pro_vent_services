import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { getSql, usingDatabase } from "@/lib/db";

const DATA_DIR = path.join(process.cwd(), "..", "..", "data");
const PORTAL_FILE = path.join(DATA_DIR, "portal.json");

export type Job = {
  id: string;
  service: string;
  location: string;
  date: string;
  status: "scheduled" | "completed" | "in-progress";
};

export type ServiceQuoteDetails = {
  quoteType?: "residential" | "commercial";
  furnaces?: string;
  buildingType?: string;
  squareFootage?: string;
  dryerVentCleaning?: boolean;
  dryerVentLocation?: string;
  centralAirConditioning?: string;
  hrv?: string;
  centralVac?: string;
  systemSanitizer?: string;
  additionalNotes?: string;
  preferredDate?: string;
  companyName?: string;
  serviceInterests?: string[];
  rtuCount?: string;
  muaCount?: string;
  fanCoilCount?: string;
  dryerVentCount?: string;
  preferredTiming?: string;
  vendorPortalRequirements?: string;
  siteAccessNotes?: string;
  projectDetails?: string;
};

export type Quote = {
  id: string;
  service: string;
  property: string;
  amount: number;
  status: "pending" | "approved" | "declined";
  details?: ServiceQuoteDetails;
  breakdown?: { base: number; gst: number; total: number };
};

export type Invoice = {
  id: string;
  service: string;
  date: string;
  amount: number;
  status: "paid" | "pending";
  url?: string;
  stripeInvoiceId?: string;
  quoteId?: string;
};

export type Message = {
  id: string;
  from: string;
  subject: string;
  text: string;
  time: string;
  status: "read" | "unread";
};

export type Address = {
  street: string;
  street2?: string;
  city: string;
  province: string;
  postalCode: string;
  country?: string;
};

export type PortalUserProfile = {
  name: string;
  company: string;
  phone?: string;
  stripeCustomerId?: string;
  address?: Address;
  type?: "individual" | "company";
};

export type DashboardData = {
  user: PortalUserProfile;
  stats: {
    totalJobs: number;
    activeQuotes: number;
    pendingInvoices: number;
    nextVisit: string;
  };
  jobs: Job[];
  quotes: Quote[];
  messages: Message[];
};

export type PortalRecord = {
  user: PortalUserProfile;
  jobs: Job[];
  quotes: Quote[];
  invoices: Invoice[];
  messages: Message[];
};

export type PortalStore = Record<string, PortalRecord>;

type PortalRow = {
  email: string;
  user: PortalUserProfile;
  jobs: Job[];
  quotes: Quote[];
  invoices: Invoice[];
  messages: Message[];
};

const defaultRecord = (email: string): PortalRecord => ({
  user: {
    name: email.split("@")[0] || "Client",
    company: "",
    address: undefined,
    type: "individual",
  },
  jobs: [],
  quotes: [],
  invoices: [],
  messages: [],
});

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeRecord(record: Partial<PortalRecord> | undefined, email: string): PortalRecord {
  const fallback = defaultRecord(email);
  return {
    user: { ...fallback.user, ...(record?.user || {}) },
    jobs: Array.isArray(record?.jobs) ? record.jobs : [],
    quotes: Array.isArray(record?.quotes) ? record.quotes : [],
    invoices: Array.isArray(record?.invoices) ? record.invoices : [],
    messages: Array.isArray(record?.messages) ? record.messages : [],
  };
}

async function readFileStore(): Promise<PortalStore> {
  await mkdir(DATA_DIR, { recursive: true }).catch(() => undefined);
  try {
    const content = await readFile(PORTAL_FILE, "utf-8");
    const parsed = JSON.parse(content || "{}") as PortalStore;
    return Object.fromEntries(
      Object.entries(parsed).map(([email, record]) => [normalizeEmail(email), normalizeRecord(record, email)]),
    );
  } catch {
    return {};
  }
}

async function writeFileStore(store: PortalStore) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("File persistence is not available in production; configure DATABASE_URL");
  }
  await mkdir(DATA_DIR, { recursive: true }).catch(() => undefined);
  await writeFile(PORTAL_FILE, JSON.stringify(store, null, 2));
}

function rowsToStore(rows: PortalRow[]): PortalStore {
  return Object.fromEntries(
    rows.map((row) => [
      normalizeEmail(row.email),
      normalizeRecord(
        {
          user: row.user,
          jobs: row.jobs,
          quotes: row.quotes,
          invoices: row.invoices,
          messages: row.messages,
        },
        row.email,
      ),
    ]),
  );
}

async function readDatabaseStore(): Promise<PortalStore> {
  const sql = getSql();
  if (!sql) return readFileStore();

  const rows = await sql<PortalRow[]>`
    select email, "user", jobs, quotes, invoices, messages
    from portal_records
  `;
  return rowsToStore(rows);
}

async function writeDatabaseStore(store: PortalStore) {
  const sql = getSql();
  if (!sql) return writeFileStore(store);

  for (const [email, record] of Object.entries(store)) {
    const normalized = normalizeRecord(record, email);
    await sql`
      insert into portal_records (email, "user", jobs, quotes, invoices, messages, updated_at)
      values (
        ${normalizeEmail(email)},
        ${JSON.stringify(normalized.user)}::jsonb,
        ${JSON.stringify(normalized.jobs)}::jsonb,
        ${JSON.stringify(normalized.quotes)}::jsonb,
        ${JSON.stringify(normalized.invoices)}::jsonb,
        ${JSON.stringify(normalized.messages)}::jsonb,
        now()
      )
      on conflict (email) do update set
        "user" = excluded."user",
        jobs = excluded.jobs,
        quotes = excluded.quotes,
        invoices = excluded.invoices,
        messages = excluded.messages,
        updated_at = now()
    `;
  }
}

export async function getStore(): Promise<PortalStore> {
  if (usingDatabase()) return readDatabaseStore();
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL must be configured in production");
  }
  return readFileStore();
}

export async function mutateStore<T>(mutator: (store: PortalStore) => T | Promise<T>): Promise<T> {
  const sql = getSql();

  if (!sql) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL must be configured in production");
    }
    const store = await readFileStore();
    const result = await mutator(store);
    await writeFileStore(store);
    return result;
  }

  const transactionResult = await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('provent_portal_store'))`;
    const rows = await tx<PortalRow[]>`
      select email, "user", jobs, quotes, invoices, messages
      from portal_records
    `;
    const store = rowsToStore(rows);
    const result = await mutator(store);

    for (const [email, record] of Object.entries(store)) {
      const normalized = normalizeRecord(record, email);
      await tx`
        insert into portal_records (email, "user", jobs, quotes, invoices, messages, updated_at)
        values (
          ${normalizeEmail(email)},
          ${JSON.stringify(normalized.user)}::jsonb,
          ${JSON.stringify(normalized.jobs)}::jsonb,
          ${JSON.stringify(normalized.quotes)}::jsonb,
          ${JSON.stringify(normalized.invoices)}::jsonb,
          ${JSON.stringify(normalized.messages)}::jsonb,
          now()
        )
        on conflict (email) do update set
          "user" = excluded."user",
          jobs = excluded.jobs,
          quotes = excluded.quotes,
          invoices = excluded.invoices,
          messages = excluded.messages,
          updated_at = now()
      `;
    }

    return result;
  }) as unknown as T;

  return transactionResult;
}

export async function saveStore(store: PortalStore): Promise<void> {
  if (usingDatabase()) return writeDatabaseStore(store);
  return writeFileStore(store);
}

async function getRecord(email: string): Promise<PortalRecord> {
  const key = normalizeEmail(email);
  const store = await getStore();
  return store[key] ?? defaultRecord(key);
}

export async function getDashboard(email: string): Promise<DashboardData> {
  const record = await getRecord(email);
  const upcoming = record.jobs.find((j) => j.status === "scheduled");
  const pendingInvoices = record.invoices.filter((i) => i.status === "pending").length;

  return {
    user: { ...record.user },
    stats: {
      totalJobs: record.jobs.length,
      activeQuotes: record.quotes.filter((q) => q.status === "pending").length,
      pendingInvoices,
      nextVisit: upcoming ? upcoming.date : "—",
    },
    jobs: record.jobs.slice(0, 4),
    quotes: record.quotes.slice(0, 4),
    messages: record.messages.slice(0, 3),
  };
}

export async function getJobs(email: string): Promise<Job[]> {
  const record = await getRecord(email);
  return record.jobs;
}

export async function getQuotes(email: string): Promise<Quote[]> {
  const record = await getRecord(email);
  return record.quotes;
}

export async function getInvoices(email: string): Promise<Invoice[]> {
  const record = await getRecord(email);
  return record.invoices;
}

export async function getMessages(email: string): Promise<Message[]> {
  const record = await getRecord(email);
  return record.messages ?? [];
}

function emptyRecord(email: string): PortalRecord {
  return {
    user: { name: "", company: "" },
    jobs: [],
    quotes: [],
    invoices: [],
    messages: [],
  };
}

export async function addMessage(email: string, message: Message): Promise<void> {
  const key = normalizeEmail(email);
  await mutateStore((store) => {
    const record = store[key] ?? emptyRecord(key);
    record.messages.push(message);
    store[key] = record;
  });
}

export async function approveQuote(email: string, quoteId: string): Promise<Quote | null> {
  const key = normalizeEmail(email);
  return mutateStore((store) => {
    const record = store[key] ?? defaultRecord(key);
    const quote = record.quotes.find((q) => q.id === quoteId);
    if (!quote || quote.status !== "pending") return null;
    if (quote.id.startsWith("CQ-") && quote.amount === 0) return null;
    quote.status = "approved";
    store[key] = record;
    return quote;
  });
}

export async function revertQuoteApproval(email: string, quoteId: string): Promise<void> {
  const key = normalizeEmail(email);
  await mutateStore((store) => {
    const record = store[key];
    const quote = record?.quotes.find((q) => q.id === quoteId);
    if (quote?.status === "approved") {
      quote.status = "pending";
    }
  });
}

export async function addInvoice(email: string, invoice: Invoice): Promise<void> {
  const key = normalizeEmail(email);
  await mutateStore((store) => {
    const record = store[key] ?? defaultRecord(key);
    record.invoices.push(invoice);
    store[key] = record;
  });
}

export async function getUserProfile(email: string): Promise<PortalRecord["user"]> {
  const record = await getRecord(email);
  return record.user;
}

export async function updateUserProfile(
  email: string,
  updates: Partial<PortalRecord["user"]>
): Promise<void> {
  const key = normalizeEmail(email);
  await mutateStore((store) => {
    const record = store[key] ?? defaultRecord(key);
    record.user = { ...record.user, ...updates };
    store[key] = record;
  });
}
