import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  createHmac,
} from "node:crypto";
import { read, save, check } from "./server";
const path = "platform/provider.json";
function secret() {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update("farichat/groq/v1")
    .digest();
}
function seal(value) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", secret(), iv);
  return Buffer.concat([
    iv,
    cipher.update(value, "utf8"),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64");
}
function unlock(value) {
  if (!value) return process.env.GROQ_API_KEY;
  const data = Buffer.from(value, "base64"),
    cipher = createDecipheriv("aes-256-gcm", secret(), data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(-16));
  return Buffer.concat([
    cipher.update(data.subarray(12, -16)),
    cipher.final(),
  ]).toString("utf8");
}
function display(v) {
  return {
    model: v.model || process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: v.temperature ?? 0.2,
    source: v.encrypted
      ? "Admin settings"
      : process.env.GROQ_API_KEY
        ? "Vercel environment"
        : "Missing",
  };
}
let cached = null;
export async function provider() {
  if (cached && Date.now() - cached.at < 10000) return cached.value;
  const v = await read(path, {});
  const value = { ...display(v), key: unlock(v.encrypted) };
  cached = { at: Date.now(), value };
  return value;
}
export function forgetProvider() {
  cached = null;
}
export async function configure(b) {
  if (b.action === "resetProvider") {
    await save(path, {});
    forgetProvider();
    return display({});
  }
  const v = await read(path, {});
  if (b.action === "provider") return display(v);
  const model = String(b.model || "").trim(),
    temperature = b.temperature;
  check(
    /^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,99}$/.test(model) && !model.includes(".."),
    "Enter a valid model ID.",
  );
  check(
    Number.isFinite(temperature) && temperature >= 0 && temperature <= 1,
    "Choose a temperature between 0 and 1.",
  );
  const value = String(b.key || "").trim();
  check(
    !value || /^gsk_[A-Za-z0-9_-]{15,200}$/.test(value),
    "Enter a valid Groq API key.",
  );
  const key = value || unlock(v.encrypted);
  check(key, "Enter a Groq API key.");
  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: "Bearer " + key },
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  check(
    res.ok,
    res.status === 401
      ? "Groq rejected this key."
      : "Could not verify Groq. Try again.",
  );
  check(
    (await res.json()).data.some((x) => x.id === model && x.active !== false),
    "This model is unavailable for the selected key.",
  );
  const next = {
    model,
    temperature,
    encrypted: value ? seal(value) : v.encrypted,
  };
  await save(path, next);
  forgetProvider();
  return display(next);
}
