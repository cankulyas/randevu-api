import { randomUUID } from "node:crypto";

export interface Appointment { id: string; name: string; phone: string; date: string; time: string }

export class BookingError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/** 30 minute slots between 09:00 and 18:00 */
export const SLOTS = Array.from({ length: 18 }, (_, i) =>
  `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

// Business time zone: Türkiye (UTC+3)
const isPast = (date: string, time: string, now: Date) => new Date(`${date}T${time}:00+03:00`) <= now;

export function freeSlots(list: Appointment[], date: string, now = new Date()): string[] {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || !d.toISOString().startsWith(`${date}T`)) {
    throw new BookingError("Invalid date (YYYY-MM-DD)");
  }
  const taken = new Set(list.filter(a => a.date === date).map(a => a.time));
  return SLOTS.filter(s => !taken.has(s) && !isPast(date, s, now));
}

export function book(list: Appointment[], input: unknown, now = new Date()): Appointment {
  const data = (input ?? {}) as Record<string, unknown>;
  const text = (key: string) => {
    const v = data[key];
    if (typeof v !== "string" || !v.trim() || v.length > 80) throw new BookingError(`Invalid field: ${key}`);
    return v.trim();
  };
  const a = { id: randomUUID(), name: text("name"), phone: text("phone"), date: text("date"), time: text("time") };
  if (!SLOTS.includes(a.time)) throw new BookingError("Outside working hours");
  if (!/^\+?[\d ]{3,20}$/.test(a.phone)) throw new BookingError("Invalid field: phone");
  const free = freeSlots(list, a.date, now); // also validates the date
  if (isPast(a.date, a.time, now)) throw new BookingError("Time is in the past");
  if (!free.includes(a.time)) throw new BookingError("Slot already taken", 409);
  list.push(a);
  return a;
}
