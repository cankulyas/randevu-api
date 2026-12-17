import { createServer } from "node:http";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { book, BookingError, freeSlots, type Appointment } from "./booking.ts";

const FILE = process.env.DATA_FILE ?? "data.json";
const TOKEN = process.env.ADMIN_TOKEN;
const list: Appointment[] = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];

function save() {
  writeFileSync(`${FILE}.tmp`, JSON.stringify(list, null, 2));
  renameSync(`${FILE}.tmp`, FILE);
}

createServer(async (req, res) => {
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
  };
  const admin = () => {
    if (!TOKEN || req.headers.authorization !== `Bearer ${TOKEN}`) throw new BookingError("Unauthorized", 401);
  };
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    const route = `${req.method} ${url.pathname}`;
    if (route === "GET /slots") return send(200, freeSlots(list, url.searchParams.get("date") ?? ""));
    if (route === "POST /appointments") {
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 10_000) throw new BookingError("Body too large", 413);
      }
      let body: unknown;
      try { body = JSON.parse(raw); } catch { throw new BookingError("Invalid JSON"); }
      const created = book(list, body);
      save();
      return send(201, created);
    }
    if (route === "GET /appointments") {
      admin();
      return send(200, list);
    }
    if (req.method === "DELETE" && url.pathname.startsWith("/appointments/")) {
      admin();
      const i = list.findIndex(a => a.id === url.pathname.split("/")[2]);
      if (i < 0) throw new BookingError("Not found", 404);
      list.splice(i, 1);
      save();
      return send(200, { deleted: true });
    }
    throw new BookingError("Not found", 404);
  } catch (e) {
    if (e instanceof BookingError) return send(e.status, { error: e.message });
    console.error(e);
    send(500, { error: "Server error" });
  }
}).listen(Number(process.env.PORT ?? 3000), () => console.log("Randevu API ready"));
