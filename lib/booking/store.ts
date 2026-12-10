import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { getSql, usingDatabase } from "@/lib/db";

const DATA_DIR = path.join(process.cwd(), "..", "..", "data");
const BOOKING_FILE = path.join(DATA_DIR, "booking.json");

export type Appointment = {
  id: string;
  email: string;
  name: string;
  service: string;
  date: string;
  time: string;
  status: "scheduled" | "cancelled";
};

export type BookingStore = {
  appointments: Appointment[];
};

async function readFileStore(): Promise<BookingStore> {
  await mkdir(DATA_DIR, { recursive: true }).catch(() => undefined);
  try {
    const content = await readFile(BOOKING_FILE, "utf-8");
    const parsed = JSON.parse(content || "{}") as Partial<BookingStore>;
    return { appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [] };
  } catch {
    return { appointments: [] };
  }
}

async function writeFileStore(store: BookingStore) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("File persistence is not available in production; configure DATABASE_URL");
  }
  await mkdir(DATA_DIR, { recursive: true }).catch(() => undefined);
  await writeFile(BOOKING_FILE, JSON.stringify(store, null, 2));
}

export async function getAppointments(email?: string): Promise<Appointment[]> {
  const sql = getSql();
  if (sql) {
    const rows = email
      ? await sql<Appointment[]>`
          select id, email, name, service, date, time, status
          from booking_appointments
          where lower(email) = lower(${email})
          order by date asc, time asc
        `
      : await sql<Appointment[]>`
          select id, email, name, service, date, time, status
          from booking_appointments
          order by date asc, time asc
        `;
    return rows;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL must be configured in production");
  }

  const store = await readFileStore();
  const appointments = email
    ? store.appointments.filter((a) => a.email.toLowerCase() === email.toLowerCase())
    : store.appointments;

  return appointments.sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

export async function getAllAppointments(): Promise<Appointment[]> {
  return getAppointments();
}

export async function recordAppointment(
  data: Omit<Appointment, "id" | "status">
): Promise<Appointment> {
  const appointment: Appointment = {
    ...data,
    email: data.email.toLowerCase(),
    id: `APT-${randomUUID().slice(0, 8).toUpperCase()}`,
    status: "scheduled",
  };

  const sql = getSql();
  if (sql) {
    await sql`
      insert into booking_appointments (id, email, name, service, date, time, status)
      values (${appointment.id}, ${appointment.email}, ${appointment.name}, ${appointment.service}, ${appointment.date}, ${appointment.time}, ${appointment.status})
    `;
    return appointment;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL must be configured in production");
  }

  const store = await readFileStore();
  store.appointments.push(appointment);
  await writeFileStore(store);
  return appointment;
}
