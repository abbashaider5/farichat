import { read, save, clean, check } from "./server";

const path = "platform/branding.json";
const fallback = {
  enabled: true,
  text: "Powered by farichat.com",
  url: "https://farichat.com",
};

export async function loadBranding() {
  const stored = await read(path, {});
  const value = stored && !Array.isArray(stored) ? stored : {};
  return {
    enabled: value.enabled !== false,
    text: value.text || fallback.text,
    url: value.url || fallback.url,
  };
}

export async function saveBranding(body) {
  const next = {
    enabled: !!body.enabled,
    text: clean(body.text, 80) || fallback.text,
    url: clean(body.url, 300),
  };
  check(
    !next.url || /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/i.test(next.url),
    "Use an HTTPS Powered by link.",
  );
  await save(path, next);
  return next;
}
