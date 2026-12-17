import { test } from "node:test";
import assert from "node:assert/strict";
import { book, freeSlots, type Appointment } from "../src/booking.ts";

const now = new Date("2026-01-01T00:00:00Z");
const input = { name: "Ali", phone: "555", date: "2026-02-02", time: "10:00" };

test("books a slot and blocks double booking", () => {
  const list: Appointment[] = [];
  book(list, input, now);
  assert.ok(!freeSlots(list, input.date, now).includes("10:00"));
  assert.throws(() => book(list, input, now), /taken/);
});

test("rejects bad input", () => {
  assert.throws(() => book([], { ...input, date: "2026-02-30" }, now), /date/);
  assert.throws(() => book([], { ...input, time: "23:00" }, now), /hours/);
  assert.throws(() => book([], { ...input, date: "2025-01-01" }, now), /past/);
  assert.throws(() => book([], { ...input, name: "" }, now), /name/);
  assert.throws(() => book([], { ...input, phone: "abc" }, now), /phone/);
  assert.deepEqual(freeSlots([], "2025-01-01", now), []);
});
