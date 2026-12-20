import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  Globe,
  ChevronDown,
  Plus,
  LogOut,
  BookOpen,
  Settings2,
  Code2,
  MessagesSquare,
  Play,
  Trash2,
  ArrowRight,
  FileText,
  Upload,
  Link2,
  Copy,
  Check,
  X,
  Users,
  Database,
  Layers,
  PanelLeft,
  ShieldCheck,
  Download,
  Search,
  BarChart3,
  KeyRound,
  ExternalLink,
  CircleAlert,
  Bot,
  ClipboardList,
  Sheet,
  LayoutDashboard,
  Lock,
} from "lucide-react";
import ChatbotAdmin from "../components/ChatbotAdmin";
const pages = [
  ["Dashboard", LayoutDashboard],
  ["Knowledge", BookOpen],
  ["Conversations", MessagesSquare],
  ["Leads", Users],
  ["Insights", BarChart3],
  ["Appearance", Settings2],
  ["Chatbot", Bot],
  ["Form Settings", ClipboardList],
  ["Lead Form", ClipboardList],
  ["Quote Form", FileText],
  ["Google Sheet", Sheet],
  ["Install", Code2],
];
const defaults = {
  name: "",
  domain: "",
  id: "",
  bot: "Fari",
  instructions: "",
  greeting: "Hi! How can I help you today?",
  avatar: "",
  logo: "",
  active: true,
  navy: "#0a2239",
  accent: "#ffc107",
};
function Logo() {
  return (
    <div className="brand">
      <i>
        <b />
        <b />
        <b />
      </i>
      Fari<span>Chat</span>
    </div>
  );
}
async function api(action, data = {}, path = "manage") {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, action }),
  });
  const result = await r
    .json()
    .catch(() => ({ error: "Could not complete this request." }));
  if (!r.ok) throw Error(result.error);
  return result;
}
export async function getServerSideProps({ req }) {
  const { admin } = await import("../lib/server");
  return { props: { signedIn: !!(await admin(req)) } };
}
export default function Admin({ signedIn }) {
  const [sites, setSites] = useState(null),
    [auth, setAuth] = useState(signedIn ? "boot" : "login"),
    [id, choose] = useState(""),
    [tab, setTab] = useState("Dashboard"),
    [modal, setModal] = useState(""),
    [menu, toggle] = useState(false);
  const [busy, start] = useState(false),
    [error, err] = useState(""),
    [notice, tell] = useState(""),
    [docs, setDocs] = useState([]),
    [events, setEvents] = useState([]),
    [cursor, setCursor] = useState(""),
    [filter, search] = useState("");
  const [edit, setEdit] = useState(defaults),
    [kind, mode] = useState("Text"),
    [name, title] = useState(""),
    [text, write] = useState(""),
    [url, link] = useState("");
  const [provider, setProvider] = useState(null),
    [area, setArea] = useState("site"),
    [install, setInstall] = useState(null),
    [installs, setInstalls] = useState([]),
    [chatbot, setChatbot] = useState(null),
    [branding, setBranding] = useState(null);
  const s = sites?.find((v) => v.id === id);
  async function load(selected) {
    const { sites } = await api("list");
    setSites(sites);
    setAuth("ok");
    choose(selected || sites[0]?.id || "");
  }
  useEffect(() => {
    load().catch(() => setAuth("login"));
  }, []);
  async function run(f) {
    if (busy) return;
    start(true);
    err("");
    tell("");
    try {
      await f();
    } catch (e) {
      if (e.message === "Sign in required") setAuth("login");
      err(e.message);
    } finally {
      start(false);
    }
  }
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => tell(""), 5000);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    let current = true;
    if (!s) return;
    setEdit({ ...s, sheet: "" });
    setDocs([]);
    setEvents([]);
    setCursor("");
    setInstall(null);
    setChatbot(null);
    search("");
    err("");
    api("detail", { id })
      .then((r) => {
        if (current) setDocs(r.sources);
      })
      .catch((e) => current && err(e.message));
    if (["Dashboard", "Conversations", "Leads", "Insights"].includes(tab))
      api("events", { id })
        .then((r) => {
          if (current) {
            setEvents(r.rows);
            setCursor(r.cursor);
          }
        })
        .catch((e) => current && err(e.message));
    if (tab === "Install" || tab === "Dashboard")
      api("install", { id })
        .then((r) => current && setInstall(r))
        .catch((e) => current && err(e.message));
    if (["Chatbot", "Form Settings", "Lead Form", "Quote Form", "Google Sheet"].includes(tab))
      api("chatbot", { id })
        .then((r) => current && setChatbot(r.settings))
        .catch((e) => current && err(e.message));
    return () => {
      current = false;
    };
  }, [s, tab]);
  const banner = error ? (
    <div className="error" role="alert">
      {error}
    </div>
  ) : null;
  if (auth === "boot")
    return (
      <main className="login">
        <Head>
          <title>FariChat · Workspace</title>
          <meta name="robots" content="noindex,nofollow" />
        </Head>
        <form>
          <Logo />
          <h1>Opening workspace</h1>
          <p>Loading your dashboard…</p>
        </form>
      </main>
    );
  if (auth !== "ok")
    return (
      <main className="login">
        <Head>
          <title>FariChat · Workspace</title>
          <meta name="robots" content="noindex,nofollow" />
        </Head>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const password = e.target.elements.password.value;
            run(async () => {
              await api("login", { password });
              await load();
            });
          }}
        >
          <Logo />
          <h1>Welcome back</h1>
          <p>Sign in to manage your AI assistants.</p>
          {banner}
          <label>
            Admin password
            <input
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              type="password"
              required
            />
          </label>
          <button className="primary" disabled={busy || auth === "loading"}>
            {busy || auth === "loading" ? "Connecting…" : "Sign in"}{" "}
            <ArrowRight />
          </button>
          <small>
            <ShieldCheck /> Private workspace
          </small>
          <Link href="/" className="login-home">
            Back to FariChat
          </Link>
        </form>
      </main>
    );
  function close() {
    setModal("");
    err("");
    setEdit(s || defaults);
  }
  function open(v) {
    err("");
    toggle(false);
    setModal(v);
    if (v === "new") setEdit(defaults);
    if (v === "train") {
      title("");
      write("");
      mode("Text");
      link("");
    }
  }
  const field = (key, label, type = "text", required = false) => (
    <label>
      {label}
      <input
        type={type}
        required={required}
        value={edit[key] || ""}
        onChange={(e) => setEdit({ ...edit, [key]: e.target.value })}
      />
    </label>
  );
  const settings = (creating) => (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const result = await api("save", { ...edit, create: creating });
          await load(result.site.id);
          close();
          if (creating) setTab("Knowledge");
          tell(
            creating
              ? "Website added. Add your first source."
              : "Settings saved.",
          );
        });
      }}
    >
      <div className="pair">
        {field("name", "Company name", "text", true)}
        {field("domain", "Domain · example.com", "text", true)}
      </div>
      {creating &&
        field(
          "id",
          "Website ID · lowercase letters, numbers and hyphens",
          "text",
          true,
        )}
      <div className="pair">
        {field("bot", "Assistant name", "text", true)}
        {field("avatar", "Avatar URL · optional", "url")}
      </div>
      <div className="pair">
        {field("navy", "Header color", "color")}
        {field("accent", "Accent color", "color")}
      </div>
      <label>
        Client logo · PNG, JPEG or WebP up to 5 MB
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files[0];
            e.target.value = "";
            if (!f) return;
            run(async () => {
              if (
                f.size > 5242880 ||
                !["image/png", "image/jpeg", "image/webp"].includes(f.type)
              )
                throw Error("Choose a PNG, JPEG or WebP under 5 MB.");
              const img = await createImageBitmap(f).catch(() => null);
              if (!img) throw Error("Cannot read this image.");
              const c = document.createElement("canvas"),
                scale = Math.min(1, 256 / img.width, 128 / img.height);
              c.width = Math.max(1, Math.round(img.width * scale));
              c.height = Math.max(1, Math.round(img.height * scale));
              c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
              img.close();
              const logo = c.toDataURL("image/webp", 0.88);
              if (logo.length > 48000 || !logo.startsWith("data:image/webp"))
                throw Error(
                  "Choose a smaller logo or use a WebP-compatible browser.",
                );
              setEdit((prev) => ({ ...prev, logo }));
            });
          }}
        />
      </label>
      {edit.logo && (
        <div className="row">
          <img
            src={edit.logo}
            alt="Client logo preview"
            style={{ width: 116, height: 52, objectFit: "contain" }}
          />
          <button type="button" onClick={() => setEdit({ ...edit, logo: "" })}>
            Remove logo
          </button>
        </div>
      )}
      {field("greeting", "Welcome message", "text", true)}
      <label>
        Assistant instructions
        <textarea
          rows="4"
          value={edit.instructions}
          onChange={(e) => setEdit({ ...edit, instructions: e.target.value })}
          placeholder="Tone, product guidance and company-specific rules"
        />
      </label>
      {field(
        "sheet",
        edit.connected
          ? "Google Apps Script · connected, leave blank to keep"
          : "Google Apps Script URL · optional",
        "password",
      )}
      <label className="inline">
        <input
          type="checkbox"
          checked={edit.active}
          onChange={(e) => setEdit({ ...edit, active: e.target.checked })}
        />
        Enable widget on this domain and www
      </label>
      <button className="primary" disabled={busy}>
        {creating ? "Create website" : "Save changes"} <ArrowRight />
      </button>
    </form>
  );
  const visible = events.filter(
    (e) => e.type === (tab === "Leads" ? "lead" : "chat"),
  );
  const chats = events.filter((e) => e.type === "chat");
  const rows = docs.filter((d) =>
    d.name.toLowerCase().includes(filter.toLowerCase()),
  );
  const snippet =
    '<script src="' +
    "https://farichat.techglobiz.com" +
    '/widget.js" data-bot-id="' +
    id +
    '" defer></script>';
  const installCopy = {
    connected: {
      title: "Chatbot connected",
      text:
        "The assistant loaded on " +
        (install?.origin || s?.domain) +
        (install?.lastSeen
          ? " · last seen " + new Date(install.lastSeen).toLocaleString()
          : "") +
        ".",
    },
    installed: {
      title: "Snippet found on the website",
      text: "The install code is on the live site. Open " + s?.domain + " once so FariChat can confirm the chatbot loaded.",
    },
    missing: {
      title: "Chatbot not connected",
      text: "The install snippet was not found on " + s?.domain + ". Follow the steps below, then check again.",
    },
    unknown: {
      title: "Connection not confirmed yet",
      text: "Paste the snippet on the live website, then check the connection. Status updates after a visitor loads the chatbot.",
    },
    stale: {
      title: "Chatbot not seen recently",
      text:
        "The assistant last loaded on " +
        (install?.origin || s?.domain) +
        (install?.lastSeen
          ? " · " + new Date(install.lastSeen).toLocaleString()
          : "") +
        ". Open the live website, then check the connection again.",
    },
    disabled: {
      title: "Widget disabled",
      text: "Turn the widget on in Appearance before the chatbot can connect to " + s?.domain + ".",
    },
  };
  const currentInstall = !install
    ? {
        title: "Checking connection",
        text: "Loading the latest chatbot status for " + (s?.domain || "this website") + ".",
      }
    : installCopy[install.state] || installCopy.unknown;
  function extract(payload) {
    run(async () => {
      const data = await api("extract", { id, ...payload }, "extract");
      write(data.text);
      if (data.truncated)
        err(
          "First 60,000 characters loaded. Split the remaining text into another source.",
        );
    });
  }
  const count = docs.reduce((sum, d) => sum + d.count, 0);
  function stats(items) {
    return (
      <div className="stats">
        {items.map(([label, value, Icon]) => (
          <div key={label}>
            <i>
              <Icon />
            </i>
            <div>
              <small>{label}</small>
              <b>{value}</b>
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <main className={"app " + (menu ? "menu" : "")}>
      <Head>
        <title>FariChat · Workspace</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <aside>
        <Logo />
        <div className="switch">
          <Globe />
          <div>
            {s?.name || "Select website"}
            <small>{s?.domain || "Your workspace"}</small>
          </div>
          <ChevronDown />
          <select
            aria-label="Website"
            value={id}
            disabled={busy}
            onChange={(e) => {
              choose(e.target.value);
              setArea("site");
              setTab("Dashboard");
              toggle(false);
            }}
          >
            {sites.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
        <button className="new" onClick={() => open("new")}>
          <Plus />
          Add website
        </button>
        <div className="nav">
          <h5>Client website</h5>
          {pages.map(([label, Icon], i) => (
            <div key={label}>
              {i === 5 && <h5>Website setup</h5>}
              <button
                disabled={!s || busy}
                className={area === "site" && label === tab ? "selected" : ""}
                onClick={() => {
                  setArea("site");
                  setTab(label);
                  toggle(false);
                }}
              >
                <Icon />
                {label}
              </button>
            </div>
          ))}
          <h5>FariChat admin</h5>
          <button
            disabled={busy}
            className={area === "admin" ? "selected" : ""}
            onClick={() =>
              run(async () => {
                setProvider(await api("provider"));
                setInstalls((await api("installs")).rows);
                setBranding(await api("branding"));
                setArea("admin");
                setModal("");
                toggle(false);
              })
            }
          >
            <KeyRound />
            Admin settings
          </button>
        </div>
        <button
          className="exit"
          onClick={() =>
            run(async () => {
              await api("logout");
              location.reload();
            })
          }
        >
          <LogOut />
          Sign out
        </button>
      </aside>
      <section className="work">
        <header>
          <button className="mobile" onClick={() => toggle(!menu)}>
            <PanelLeft />
          </button>
          <span className="crumb">
            {area === "admin" ? "FariChat" : "Websites"} /{" "}
          </span>
          <strong>
            {area === "admin" ? (
              "Admin settings"
            ) : (
              <>
                {s?.logo && (
                  <img
                    src={s.logo}
                    alt=""
                    style={{
                      width: 52,
                      height: 28,
                      objectFit: "contain",
                      verticalAlign: "middle",
                      marginRight: 8,
                    }}
                  />
                )}
                {s?.name}
              </>
            )}
          </strong>
          {area !== "admin" && s && (
            <>
              <em className={s.active ? "" : "off"}>
                {s.active ? "Enabled" : "Disabled"}
              </em>
              <button onClick={() => open("preview")}>
                <Play />
                Test assistant
              </button>
            </>
          )}
        </header>
        <div className="inner">
          {!modal && banner}
          {notice && <div className="success">{notice}</div>}
          {area === "admin" ? (
            <>
              <div className="row">
                <div>
                  <h1>Admin settings</h1>
                  <p>
                    FariChat-wide Groq, password, Powered by and website
                    connection status. These controls apply to every client.
                  </p>
                </div>
              </div>
              <article className="padding">
                {provider ? (
                  <form
                    key={provider.model + provider.temperature + provider.source}
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = new FormData(e.currentTarget);
                      run(async () => {
                        setProvider(
                          await api("saveProvider", {
                            key: form.get("key"),
                            model: form.get("model"),
                            temperature: Number(form.get("temperature")),
                          }),
                        );
                        tell(
                          "Groq settings verified and saved for all websites.",
                        );
                      });
                    }}
                  >
                    <div>
                      <strong>Groq · All websites</strong>
                      <p>
                        Key source: {provider.source}. Changes apply to new
                        replies across all clients.
                      </p>
                    </div>
                    <label>
                      New API key
                      <input
                        name="key"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Leave blank to keep the current key"
                      />
                    </label>
                    <label>
                      Chat model ID
                      <input
                        name="model"
                        required
                        defaultValue={provider.model}
                      />
                    </label>
                    <label>
                      Temperature · 0 focused, 1 creative
                      <input
                        name="temperature"
                        type="number"
                        min="0"
                        max="1"
                        step="0.01"
                        required
                        defaultValue={provider.temperature}
                      />
                    </label>
                    <button className="primary" disabled={busy}>
                      Verify and save <ArrowRight />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm(
                            "Remove the saved Groq override and use environment defaults for all websites?",
                          )
                        )
                          run(async () => {
                            setProvider(await api("resetProvider"));
                            tell("Groq defaults restored.");
                          });
                      }}
                    >
                      Restore environment defaults
                    </button>
                  </form>
                ) : (
                  <p className="empty">Loading Groq settings…</p>
                )}
              </article>
              <article className="padding">
                {branding ? (
                  <form
                    key={branding.text + branding.url + branding.enabled}
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = new FormData(e.currentTarget);
                      run(async () => {
                        setBranding(
                          await api("saveBranding", {
                            enabled: form.get("enabled") === "on",
                            text: form.get("text"),
                            url: form.get("url"),
                          }),
                        );
                        tell("Powered by settings saved for every chatbot.");
                      });
                    }}
                  >
                    <div>
                      <strong>Powered by</strong>
                      <p>
                        This footer appears on every client chatbot. It is a
                        FariChat admin setting, not a per-website option.
                      </p>
                    </div>
                    <label className="inline">
                      <input
                        name="enabled"
                        type="checkbox"
                        defaultChecked={branding.enabled}
                      />
                      Show Powered by line
                    </label>
                    <div className="pair">
                      <label>
                        Powered by text
                        <input name="text" defaultValue={branding.text} />
                      </label>
                      <label>
                        Powered by link
                        <input name="url" defaultValue={branding.url} />
                      </label>
                    </div>
                    <button className="primary" disabled={busy}>
                      Save Powered by <ArrowRight />
                    </button>
                  </form>
                ) : (
                  <p className="empty">Loading Powered by settings…</p>
                )}
              </article>
              <article className="padding">
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const data = new FormData(form);
                    run(async () => {
                      await api("changePassword", {
                        current: data.get("current"),
                        next: data.get("next"),
                        confirm: data.get("confirm"),
                      });
                      form.reset();
                      tell("Admin password updated.");
                    });
                  }}
                >
                  <div>
                    <strong>Change admin password</strong>
                    <p>
                      Use at least 8 characters. You will stay signed in on this
                      browser after the change.
                    </p>
                  </div>
                  <label>
                    Current password
                    <input
                      name="current"
                      type="password"
                      autoComplete="current-password"
                      required
                    />
                  </label>
                  <label>
                    New password
                    <input
                      name="next"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </label>
                  <label>
                    Confirm new password
                    <input
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </label>
                  <button className="primary" disabled={busy}>
                    <Lock />
                    Update password
                  </button>
                </form>
              </article>
              <article>
                <div className="row">
                  <h2>Website connections</h2>
                </div>
                {installs.map((row) => (
                  <div className="tr install-row" key={row.id}>
                    <div className="source">
                      <i>
                        <Globe />
                      </i>
                      <div>
                        {row.name}
                        <small>{row.domain}</small>
                      </div>
                    </div>
                    <em
                      className={
                        row.state === "connected"
                          ? ""
                          : row.state === "disabled" || row.state === "missing"
                            ? "off"
                            : "wait"
                      }
                    >
                      {row.state === "connected"
                        ? "Connected"
                        : row.state === "installed"
                          ? "Snippet found"
                          : row.state === "disabled"
                            ? "Disabled"
                            : row.state === "missing"
                              ? "Not connected"
                              : row.state === "stale"
                                ? "Not seen recently"
                                : "Not confirmed"}
                    </em>
                    <button
                      disabled={busy}
                      onClick={() => {
                        choose(row.id);
                        setArea("site");
                        setTab("Install");
                      }}
                    >
                      Open install
                    </button>
                  </div>
                ))}
                {!installs.length && (
                  <p className="empty">Add a website to track chatbot installs.</p>
                )}
              </article>
            </>
          ) : !s ? (
            <button className="primary" onClick={() => open("new")}>
              Add your first website
            </button>
          ) : (
            <>
              <div className="row">
                <div>
                  <h1>
                    {tab === "Knowledge"
                      ? "Knowledge base"
                      : tab === "Dashboard"
                        ? s.name
                        : tab}
                  </h1>
                  <p>
                    {
                      {
                        Dashboard:
                          "Overview for " +
                          s.bot +
                          " on " +
                          s.domain +
                          ". Train, test, install and review leads from here.",
                        Knowledge:
                          "Manage the information " +
                          s.bot +
                          " uses to answer questions.",
                        Conversations:
                          "Recent exchanges with " +
                          s.bot +
                          ", including admin previews.",
                        Leads: "Quote requests saved for " + s.domain + ".",
                        Appearance:
                          "Customize your assistant and control access.",
                        Chatbot:
                          "Edit the chatbot name, greeting, tone, prompt and tags.",
                        "Form Settings":
                          "Choose whether chat uses the Lead Form or the Quote Form.",
                        "Lead Form":
                          "Build the Lead Form visitors fill before chat continues.",
                        "Quote Form":
                          "Build the Quote Form shown when a visitor asks for a price.",
                        "Google Sheet":
                          "Connect a Google Sheet in three simple steps.",
                        Install:
                          "See whether the chatbot is connected and add it to your website.",
                        Insights:
                          "Activity for the loaded events, including preview chats.",
                      }[tab]
                    }
                  </p>
                </div>
                {tab === "Knowledge" && (
                  <button className="primary" onClick={() => open("train")}>
                    <Plus />
                    Add source
                  </button>
                )}
              </div>
              {tab === "Dashboard" && (
                <>
                  {stats([
                    ["Sources", docs.length, Layers],
                    [
                      "Conversations",
                      events.filter((e) => e.type === "chat").length,
                      MessagesSquare,
                    ],
                    [
                      "Leads",
                      events.filter((e) => e.type === "lead").length,
                      Users,
                    ],
                  ])}
                  <div className="dash-grid">
                    <article className="padding stack">
                      <h2>Website status</h2>
                      <p>
                        {s.bot} is {s.active ? "enabled" : "disabled"} on{" "}
                        {s.domain}.
                      </p>
                      <em
                        className={
                          install?.state === "connected"
                            ? ""
                            : install?.state === "missing" ||
                                install?.state === "disabled"
                              ? "off"
                              : "wait"
                        }
                      >
                        {install?.state === "connected"
                          ? "Chatbot connected"
                          : install?.state === "installed"
                            ? "Snippet found"
                            : install?.state === "missing"
                              ? "Not connected"
                              : "Checking connection"}
                      </em>
                      <button onClick={() => setTab("Install")}>
                        Open install
                      </button>
                    </article>
                    <article className="padding stack">
                      <h2>Quick actions</h2>
                      <button className="primary" onClick={() => open("train")}>
                        <Plus />
                        Add source
                      </button>
                      <button onClick={() => open("preview")}>
                        <Play />
                        Test assistant
                      </button>
                      <button onClick={() => setTab("Chatbot")}>
                        <Bot />
                        Chatbot settings
                      </button>
                      <button onClick={() => setTab("Google Sheet")}>
                        <Sheet />
                        Connect Google Sheet
                      </button>
                    </article>
                  </div>
                  <article>
                    <div className="row">
                      <h2>Recent activity</h2>
                    </div>
                    {events.slice(0, 6).map((e) => (
                      <div className="event" key={e.id}>
                        <small>
                          {new Date(e.date).toLocaleString()} · {e.type}
                        </small>
                        <h3>{e.name || e.question}</h3>
                        <p>{e.reply || e.phone + " · " + e.email}</p>
                      </div>
                    ))}
                    {!events.length && (
                      <p className="empty">No conversations or leads yet.</p>
                    )}
                  </article>
                </>
              )}
              {tab === "Knowledge" && (
                <>
                  {stats([
                    ["Sources", docs.length, Layers],
                    ["Indexed passages", count, Database],
                    ["Assistant", s.bot, MessagesSquare],
                  ])}
                  <article>
                    <div className="row">
                      <h2>Training sources</h2>
                      <label className="search">
                        <Search />
                        <input
                          aria-label="Search"
                          value={filter}
                          onChange={(e) => search(e.target.value)}
                          placeholder="Search sources"
                        />
                      </label>
                    </div>
                    <div className="tr heading">
                      <span>Source</span>
                      <span>Passages</span>
                      <span>Status</span>
                      <span />
                    </div>
                    {rows.map((d) => (
                      <div className="tr" key={d.id}>
                        <div className="source">
                          <i>
                            <FileText />
                          </i>
                          <div>
                            {d.name}
                            <small>
                              {new Date(d.created).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </small>
                          </div>
                        </div>
                        <b>{d.count}</b>
                        <em>Indexed</em>
                        <button
                          title="Remove source"
                          aria-label={"Remove " + d.name}
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                "Remove " + d.name + " from this assistant?",
                              )
                            )
                              run(async () => {
                                await api("remove", { id, source: d.id });
                                setDocs(docs.filter((x) => x.id !== d.id));
                                tell("Source removed.");
                              });
                          }}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    ))}
                    {!rows.length && (
                      <p className="empty">
                        {filter
                          ? "No matching sources."
                          : "Add a source to train your assistant."}
                      </p>
                    )}
                  </article>
                  <div className="tip">
                    <BookOpen />
                    <div>
                      <h3>Teach {s.bot} something new</h3>
                      <p>
                        Paste FAQs, import a web page or upload a product guide.
                        Review the text before indexing it for {s.domain}.
                      </p>
                    </div>
                  </div>
                </>
              )}

              {tab === "Appearance" && (
                <article className="padding">{settings(false)}</article>
              )}
              {["Chatbot", "Form Settings", "Lead Form", "Quote Form", "Google Sheet"].includes(tab) && (
                <ChatbotAdmin
                  key={tab + (chatbot ? "ready" : "load") + id}
                  tab={tab}
                  settings={chatbot}
                  busy={busy}
                  onSave={(next) =>
                    run(async () => {
                      const r = await api("saveChatbot", { id, settings: next });
                      setChatbot(r.settings);
                      await load(id);
                      tell("Chatbot settings saved.");
                    })
                  }
                  onTest={(next) =>
                    run(async () => {
                      const r = await api("saveChatbot", { id, settings: next });
                      setChatbot(r.settings);
                      await api("testSheet", { id });
                      tell("Test row sent to Google Sheet.");
                    })
                  }
                />
              )}
              {tab === "Install" && (
                <>
                  <article
                    className={
                      "padding install-status " + (install?.state || "unknown")
                    }
                  >
                    <div className="row">
                      <div>
                        <h2>{currentInstall.title}</h2>
                        <p>{currentInstall.text}</p>
                        {install?.checkError && <p>{install.checkError}</p>}
                        {install?.foundOn && (
                          <p>Snippet found on {install.foundOn}</p>
                        )}
                      </div>
                      <em
                        className={
                          install?.state === "connected"
                            ? ""
                            : install?.state === "disabled" ||
                                install?.state === "missing"
                              ? "off"
                              : "wait"
                        }
                      >
                        {install?.state === "connected"
                          ? "Connected"
                          : install?.state === "installed"
                            ? "Snippet found"
                            : install?.state === "disabled"
                              ? "Disabled"
                              : install?.state === "missing"
                                ? "Not connected"
                                : install?.state === "stale"
                                  ? "Not seen recently"
                                  : "Not confirmed"}
                      </em>
                    </div>
                    <div className="row">
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            setInstall(await api("install", { id, check: true }));
                            tell("Connection checked.");
                          })
                        }
                      >
                        Check connection
                      </button>
                      <a
                        className="link-btn"
                        href={"https://" + s.domain}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink />
                        Open website
                      </a>
                    </div>
                  </article>
                  <article className="padding stack">
                    <h2>Install on {s.domain}</h2>
                    <ol className="guide">
                      <li>
                        Copy the snippet below and paste it once before the
                        closing <code>&lt;/body&gt;</code> tag on every page, or
                        in the site-wide footer.
                      </li>
                      <li>
                        The website must use HTTPS. Only {s.domain} and
                        www.{s.domain} can load this chatbot.
                      </li>
                      <li>
                        Keep the widget enabled in Appearance. If the site uses
                        a Content Security Policy, allow this FariChat origin
                        for scripts, connections and frames.
                      </li>
                      <li>
                        Open the live website, then use Check connection. Status
                        becomes Connected after the chatbot loads on the site.
                      </li>
                    </ol>
                    <pre>{snippet}</pre>
                    <button
                      className="primary"
                      onClick={() =>
                        run(async () => {
                          await navigator.clipboard.writeText(snippet);
                          tell("Copied");
                        })
                      }
                    >
                      <Copy />
                      Copy snippet
                    </button>
                  </article>
                  <div className="tip">
                    <CircleAlert />
                    <div>
                      <h3>How connection status works</h3>
                      <p>
                        Connected means a visitor loaded the chatbot on the
                        registered domain. Snippet found means the install code
                        is on the homepage, but the widget has not loaded yet.
                        Preview in this dashboard does not count as a live
                        connection.
                      </p>
                    </div>
                  </div>
                </>
              )}
              {tab === "Insights" &&
                stats([
                  ["Messages", chats.length, MessagesSquare],
                  [
                    "Sessions",
                    new Set(chats.map((e) => e.session)).size,
                    Users,
                  ],
                  ["Leads", events.length - chats.length, Layers],
                ])}
              {["Leads", "Conversations"].includes(tab) && (
                <article>
                  {visible.map((e) => (
                    <div className="event" key={e.id}>
                      <small>
                        {new Date(e.date).toLocaleString()} ·{" "}
                        {e.session?.slice(0, 8)} {e.delivery}
                      </small>
                      <h3>{e.name || e.question}</h3>
                      <p>{e.reply || e.phone + " · " + e.email}</p>
                    </div>
                  ))}
                  {!visible.length && (
                    <p className="empty">
                      No {tab.toLowerCase()} in these events.
                    </p>
                  )}
                </article>
              )}
              {cursor && (
                <button
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      const d = await api("events", { id, cursor });
                      setEvents([...events, ...d.rows]);
                      setCursor(d.cursor);
                    })
                  }
                >
                  Load older events
                </button>
              )}
            </>
          )}
        </div>
      </section>
      {modal && (
        <div className="shade">
          <div className={"modal " + modal}>
            <div className="row">
              <h2>
                {modal === "train"
                  ? "Add training source"
                  : modal === "preview"
                    ? "Test assistant"
                    : "Add website"}
              </h2>
              <button onClick={close} disabled={busy}>
                <X />
              </button>
            </div>
            {banner}
            {modal === "new" && settings(true)}
            {modal === "preview" && (
              <iframe
                title="Assistant preview"
                src={"/embed?preview=1&id=" + id}
              />
            )}
            {modal === "train" && (
              <div className="stack">
                <div className="tabs">
                  {["Text", "FAQ", "URL", "File"].map((k) => (
                    <button
                      disabled={busy}
                      className={kind === k ? "active" : ""}
                      key={k}
                      onClick={() => {
                        mode(k);
                        write("");
                        title("");
                        err("");
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>
                {kind === "URL" && (
                  <>
                    <input
                      placeholder={"https://" + s.domain}
                      value={url}
                      onChange={(e) => link(e.target.value)}
                    />
                    <button
                      disabled={busy}
                      onClick={() => {
                        title(url);
                        extract({ url });
                      }}
                    >
                      Import page
                    </button>
                  </>
                )}
                {kind === "File" && (
                  <label>
                    PDF, DOCX, XLSX, CSV, TXT or Markdown · 2.8 MB max
                    <input
                      disabled={busy}
                      type="file"
                      accept=".pdf,.docx,.xlsx,.csv,.txt,.md"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        if (file.size > 2800000) return err("File too large");
                        title(file.name);
                        const reader = new FileReader();
                        reader.onload = () =>
                          extract({
                            data: reader.result.split(",")[1],
                            name: file.name,
                          });
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                )}
                <label>
                  {kind === "FAQ" ? "Question" : "Source name"}
                  <input
                    maxLength={120}
                    value={name}
                    onChange={(e) => title(e.target.value)}
                  />
                </label>
                <label>
                  {kind === "FAQ" ? "Answer" : "Review text"}
                  <textarea
                    rows={7}
                    value={text}
                    maxLength={60000}
                    onChange={(e) => write(e.target.value)}
                  />
                </label>
                <button
                  className="primary"
                  disabled={!text.trim() || !name.trim() || busy}
                  onClick={() =>
                    run(async () => {
                      const r = await api(
                        "train",
                        {
                          id,
                          name,
                          text: kind === "FAQ" ? name + "\n" + text : text,
                        },
                        "train",
                      );
                      setDocs([r.doc, ...docs]);
                      close();
                      tell("Training complete.");
                    })
                  }
                >
                  {busy ? "Processing…" : "Train assistant"} <ArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
