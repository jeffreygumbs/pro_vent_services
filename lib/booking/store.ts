import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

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

async function ensureStore(): Promise<BookingStore> {
  await mkdir(DATA_DIR, { recursive: true }).catch(() => undefined);

  try {
    const content = await readFile(BOOKING_FILE, "utf-8");
    const parsed = JSON.parse(content || "{}") as Partial<BookingStore>;
    return { appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [] };
  } catch {
    const seed: BookingStore = { appointments: [] };
    await writeFile(BOOKING_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
}

async function saveBookingStore(store: BookingStore): Promise<void> {
  await writeFile(BOOKING_FILE, JSON.stringify(store, null, 2));
}

export async function getAppointments(email?: string): Promise<Appointment[]> {
  const store = await ensureStore();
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
  const store = await ensureStore();
  const appointment: Appointment = {
    ...data,
    id: `APT-${randomUUID().slice(0, 8).toUpperCase()}`,
    status: "scheduled",
  };
  store.appointments.push(appointment);
  await saveBookingStore(store);
  return appointment;
}
