import { useEffect, useState } from "react";
import Chat from "../components/Chat";
export async function getServerSideProps({ req, res, query }) {
  const { site, admin, clean } = await import("../lib/server");
  const preview = admin(req) && query.preview === "1";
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
  const { id, name, bot, domain, navy, accent, greeting, avatar } = s;
  return {
    props: {
      client: {
        logo: s.logo || "",
        id,
        name,
        bot,
        domain,
        navy,
        accent,
        greeting,
        avatar,
      },
      preview,
    },
  };
}
export default function Embed({ client, preview }) {
  const [token, set] = useState("");
  useEffect(() => {
    if (preview) {
      fetch("/api/start?id=" + client.id, { method: "POST" })
        .then((r) => r.json())
        .then((b) => set(b.token));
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
    <Chat key={client.id} site={client} preview={preview} token={token} />
  ) : null;
}
