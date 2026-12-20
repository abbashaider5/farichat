import { useEffect, useState } from "react";
import Head from "next/head";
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
  const host = String(req.headers.host || "");
  const local =
    process.env.NODE_ENV !== "production" &&
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
      ? ["http://" + host]
      : [];
  const parents = preview
    ? ["'self'"]
    : ["https://" + s.domain, "https://www." + s.domain, ...local];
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
      parents,
      preview,
    },
  };
}
export default function Embed({ client, preview, parents }) {
  const fromParent = (e) =>
    e.source === parent && (parents || []).includes(e.origin);
  const [token, set] = useState("");
  const [site, setSite] = useState(client);
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    document.documentElement.classList.add("fari-embed");
    document.body.classList.add("fari-embed");
    return () => {
      document.documentElement.classList.remove("fari-embed");
      document.body.classList.remove("fari-embed");
    };
  }, []);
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
      if (fromParent(e) && e.data?.fariToken) set(e.data.fariToken);
      if (fromParent(e) && e.data?.fariSettings)
        setSite((prev) => ({ ...prev, ...e.data.fariSettings }));
      if (fromParent(e) && e.data?.fariFrame)
        setPhone(!!e.data.fariFrame.phone);
    }
    window.addEventListener("message", message);
    const ready = () => parent.postMessage("fari-ready", "*");
    ready();
    const timer = setInterval(ready, 10800000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("message", message);
    };
  }, [client, preview, parents]);
  return (
    <>
      <Head>
        <title>{(site.bot || "Fari") + " · Chat"}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      {token ? (
        <Chat
          key={site.id}
          site={site}
          preview={preview}
          token={token}
          phone={phone}
        />
      ) : null}
    </>
  );
}
