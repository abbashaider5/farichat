import { useEffect, useState } from "react";
import Chat from "../components/Chat";
export async function getServerSideProps({ req, res, query }) {
  const { site, admin, clean } = await import("../lib/server");
  const { loadSettings, publicSettings } = await import("../lib/settings");
  const { loadBranding } = await import("../lib/branding");
  const preview = (await admin(req)) && query.preview === "1";
  let s;
  try {
    s = await site(clean(query.id));
  } catch {
    return { notFound: true };
  }
  if (!s.active && !preview) return { notFound: true };
  const parents = preview
    ? ["'self'"]
    : ["https://" + s.domain, "https://www." + s.domain];
  res.setHeader(
    "Content-Security-Policy",
    "frame-ancestors " + parents.join(" "),
  );
  res.setHeader("Cache-Control", "private, no-store");
  return {
    props: {
      client: {
        ...publicSettings(s, await loadSettings(s)),
        poweredBy: await loadBranding(),
      },
      preview,
    },
  };
}
export default function Embed({ client, preview }) {
  const [token, set] = useState("");
  const [site, setSite] = useState(client);
  useEffect(() => {
    function apply(b) {
      if (b.token) set(b.token);
      if (b.settings) setSite((prev) => ({ ...prev, ...b.settings }));
    }
    if (preview) {
      fetch("/api/start?id=" + client.id, { method: "POST" })
        .then((r) => r.json())
        .then(apply);
      return;
    }
    if (parent === window) return;
    function message(e) {
      if (
        e.source === parent &&
        ["https://" + client.domain, "https://www." + client.domain].includes(
          e.origin,
        ) &&
        e.data?.fariToken
      )
        set(e.data.fariToken);
      if (
        e.source === parent &&
        ["https://" + client.domain, "https://www." + client.domain].includes(
          e.origin,
        ) &&
        e.data?.fariSettings
      )
        setSite((prev) => ({ ...prev, ...e.data.fariSettings }));
    }
    window.addEventListener("message", message);
    const ready = () => parent.postMessage("fari-ready", "*");
    ready();
    const timer = setInterval(ready, 10800000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("message", message);
    };
  }, [client, preview]);
  return token ? (
    <Chat key={site.id} site={site} preview={preview} token={token} />
  ) : null;
}
