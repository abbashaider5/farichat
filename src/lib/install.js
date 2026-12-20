import { lookup } from "node:dns/promises";
import ipaddr from "ipaddr.js";
import https from "node:https";
import { read, save, clean, allowed } from "./server";

const path = (id) => "sites/" + id + "/install.json";
const recent = 10 * 60 * 1000;

function data(value) {
  return value && !Array.isArray(value) && typeof value === "object"
    ? value
    : {};
}

export async function markSeen(id, origin) {
  const key = path(id),
    prev = data(await read(key, {})),
    last = Date.parse(prev.lastSeen || 0);
  if (last && Date.now() - last < recent && prev.origin === origin) return;
  await save(key, {
    ...prev,
    lastSeen: new Date().toISOString(),
    origin: clean(origin, 200),
  });
}

function snippetFound(html, id) {
  const tagged =
    html.includes('data-bot-id="' + id + '"') ||
    html.includes("data-bot-id='" + id + "'") ||
    html.includes("data-bot-id=" + id);
  return tagged && html.includes("widget.js");
}

async function fetchHtml(client, url, remaining = 3) {
  const u = new URL(url);
  if (
    !allowed(client, u.origin) ||
    u.username ||
    u.password ||
    remaining < 0
  )
    throw Error("blocked");
  const { address } = await lookup(u.hostname, { family: 4 });
  if (ipaddr.parse(address).range() !== "unicast") throw Error("blocked");
  const response = await new Promise((resolve, reject) => {
    const request = https.get(
      u,
      {
        family: 4,
        lookup: (_, opts, cb) => cb(null, address, 4),
        headers: { "User-Agent": "FariChat-InstallCheck/1.0" },
        signal: AbortSignal.timeout(10000),
      },
      resolve,
    );
    request.on("error", reject);
  });
  if (response.statusCode >= 300 && response.statusCode < 400) {
    response.resume();
    const next = response.headers.location;
    if (!next) throw Error("redirect");
    return fetchHtml(client, new URL(next, u).href, remaining - 1);
  }
  if (
    response.statusCode !== 200 ||
    !response.headers["content-type"]?.includes("text/html")
  ) {
    response.resume();
    throw Error("html");
  }
  const parts = [];
  let size = 0;
  for await (const chunk of response) {
    size += chunk.length;
    if (size > 2500000) throw Error("large");
    parts.push(chunk);
  }
  return { url: u.href, html: Buffer.concat(parts).toString() };
}

async function scan(client) {
  const pages = [
    "https://" + client.domain + "/",
    "https://www." + client.domain + "/",
  ];
  let readable = false;
  for (const page of pages) {
    try {
      const { url, html } = await fetchHtml(client, page);
      readable = true;
      if (snippetFound(html, client.id))
        return { snippet: true, foundOn: url, checkError: "" };
    } catch {}
  }
  return {
    snippet: false,
    foundOn: "",
    checkError: readable
      ? ""
      : "Could not read the live website. Open the site once, then check again.",
  };
}

export async function installStatus(client, checkNow = false) {
  const key = path(client.id);
  let stored = data(await read(key, {}));
  if (checkNow) {
    const result = await scan(client);
    stored = {
      ...stored,
      snippet: result.snippet,
      foundOn: result.foundOn,
      checkError: result.checkError,
      checkedAt: new Date().toISOString(),
    };
    await save(key, stored);
  }
  const lastSeen = stored.lastSeen || "";
  const snippet = typeof stored.snippet === "boolean" ? stored.snippet : null;
  const age = lastSeen ? Date.now() - Date.parse(lastSeen) : Infinity;
  const live = age < 14 * 24 * 3600000;
  return {
    id: client.id,
    name: client.name,
    domain: client.domain,
    active: !!client.active,
    connected: live,
    lastSeen,
    origin: stored.origin || "",
    snippet,
    foundOn: stored.foundOn || "",
    checkedAt: stored.checkedAt || "",
    checkError: stored.checkError || "",
    state: !client.active
      ? "disabled"
      : live
        ? "connected"
        : snippet === true
          ? "installed"
          : lastSeen
            ? "stale"
            : snippet === false
              ? "missing"
              : "unknown",
  };
}
