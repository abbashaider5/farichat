import { get, put, list, del } from "@vercel/blob";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
export { del, randomUUID };
export function check(ok, message = "Invalid request", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { safe: true, status });
}
export function fail(e, r) {
  if (!e.safe)
    console.error(
      "Fari service error",
      e.name,
      e.code || "",
      String(e.message)
        .replace(/https?:\S+|gsk_\S+/g, "…")
        .slice(0, 110),
    );
  r.status(e.safe ? e.status : 503).json({
    error: e.safe ? e.message : "Service unavailable. Please try again.",
  });
}
export async function read(key, fallback = []) {
  const result = await get(key, { access: "private", useCache: false });
  return result ? new Response(result.stream).json() : fallback;
}
export async function save(key, data) {
  await put(key, JSON.stringify(data), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}
export const valid = (s) => /^[a-z0-9][a-z0-9-]{0,55}$/.test(s);
export const sites = () => read("platform/sites.json");
export async function site(id) {
  check(valid(id));
  const s = (await sites()).find((t) => t.id === id);
  check(s, "Website not found", 404);
  return s;
}
export const sources = (id) => read("sites/" + id + "/sources.json");
export const sheet = (s) =>
  s.sheet ||
  (s.id === "mfconveyor" ? process.env.GOOGLE_SHEETS_WEB_APP_URL : "");
export function view(s) {
  const { sheet: secret, ...rest } = s;
  return { ...rest, connected: !!sheet(s) };
}
export const allowed = (s, o) =>
  ["https://" + s.domain, "https://www." + s.domain].includes(o) ||
  (process.env.NODE_ENV !== "production" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || ""));
export const clean = (v, n = 200) =>
  typeof v === "string" ? v.trim().slice(0, n) : "";
function mac(s) {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(s)
    .digest("hex");
}
export const equal = (a, b) =>
  timingSafeEqual(Buffer.from(mac(a)), Buffer.from(mac(b)));
export function issue(purpose, hours = 1) {
  const stamp = Date.now() + hours * 3600000;
  return stamp + "." + mac(purpose + stamp);
}
function verify(purpose, t = "") {
  const [stamp, sig] = t.split(".");
  return Number(stamp) > Date.now() && equal(mac(purpose + stamp), sig || "");
}
function cookie(req, name) {
  if (req.cookies?.[name]) return req.cookies[name];
  try {
    const match = String(req.headers?.cookie || "").match(
      new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"),
    );
    return match ? decodeURIComponent(match[1]) : "";
  } catch {
    return "";
  }
}
async function sessionEpoch() {
  const stored = await read("platform/auth.json", {});
  return String(stored?.epoch || 0);
}
export async function admin(req) {
  return verify(
    "admin:" + (await sessionEpoch()),
    cookie(req, "fari_admin"),
  );
}
export async function issueAdmin() {
  return issue("admin:" + (await sessionEpoch()), 12);
}
export async function guard(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  check(
    req.method === "POST" &&
      req.headers["content-type"]?.startsWith("application/json"),
    "POST JSON required",
    405,
  );
  if (req.headers.origin)
    check(
      new URL(req.headers.origin).host === req.headers.host,
      "Forbidden",
      403,
    );
  check(await admin(req), "Sign in required", 401);
}
const windows = new Map();
export function limit(req, tag, count) {
  const now = Date.now(),
    key =
      tag +
      String(
        req.headers["x-vercel-forwarded-for"] ||
          req.headers["x-real-ip"] ||
          req.socket.remoteAddress,
      );
  if (windows.size > 5000)
    for (const [k, v] of windows) if (v.end < now) windows.delete(k);
  let bucket = windows.get(key);
  if (!bucket || bucket.end < now)
    windows.set(key, (bucket = { n: 0, end: now + 60000 }));
  check(++bucket.n <= count, "Please wait a minute before trying again.", 429);
}
export async function widget(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  check(
    req.method === "POST" &&
      req.headers["content-type"]?.startsWith("application/json"),
    "POST JSON required",
    405,
  );
  const id = clean(req.body?.id);
  check(
    valid(id) && verify("widget:" + id + ":", clean(req.body.token)),
    "Refresh the chat to reconnect.",
    403,
  );
  limit(req, id, 35);
  const s = await site(id);
  check(s.active || (await admin(req)), "Website disabled", 403);
  return s;
}
export async function record(id, event) {
  const item = { ...event, id: randomUUID(), date: new Date().toISOString() };
  await save(
    "sites/" +
      id +
      "/events/" +
      (9999999999999 - Date.now()) +
      "-" +
      item.id +
      ".json",
    item,
  );
}
export async function events(id, cursor) {
  const data = await list({
    prefix: "sites/" + id + "/events/",
    limit: 25,
    cursor,
  });
  const rows = await Promise.all(data.blobs.map((b) => read(b.pathname, null)));
  return { rows: rows.filter(Boolean), cursor: data.cursor };
}
