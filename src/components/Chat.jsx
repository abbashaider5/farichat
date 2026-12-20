import { useState, useEffect, useRef } from "react";
import { X, Minus, Send, ChevronUp } from "lucide-react";
import { english, validContact } from "../lib/quote";
const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});
function store(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
function read(key, otherwise) {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
export default function Chat({ site: s, preview, token }) {
  const key = (preview ? "preview:" : "chat:") + s.id;
  const [sid] = useState(() => read(key + "session", crypto.randomUUID()));
  const [view, setView] = useState(
    preview ? "open" : read(key + "closed", false) ? "closed" : "hello",
  );
  const [messages, setMessages] = useState(() =>
    read(key, [{ role: "assistant", content: s.greeting, time: Date.now() }]),
  );
  const [copy, setCopy] = useState(() => read(key + "copy", english));
  const [quote, setQuote] = useState(false),
    [busy, setBusy] = useState(false),
    [typing, setTyping] = useState(false),
    [error, setError] = useState(""),
    [draft, setDraft] = useState("");
  const [submitted, setSubmitted] = useState(() => {
    try {
      return localStorage.getItem(key + "lead") === "1";
    } catch {
      return false;
    }
  });
  const end = useRef(null);
  useEffect(() => {
    store(key + "session", sid);
    store(key, messages);
    store(key + "copy", copy);
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, view, typing, quote, copy, error]);
  useEffect(() => {
    if (!preview) parent.postMessage({ fariState: view }, "*");
    if (view !== "hello") store(key + "closed", true);
    const esc = (e) => {
      if (e.key === "Escape" && !preview) setView("closed");
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [view]);
  const style = { "--navy": s.navy, "--yellow": s.accent };
  const avatar = (online = false) => (
    <span className="mf-chat-avatar">
      <img
        src={s.avatar || "/fareen-avatar.svg"}
        alt=""
        referrerPolicy="no-referrer"
      />
      {online && <i />}
    </span>
  );
  const label = (t) => t.replaceAll("Fari", s.bot);
  async function send(api, data) {
    const r = await fetch("/api/" + api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, id: s.id, token, session: sid }),
    });
    const body = await r.json();
    if (!r.ok) throw Error(body.error || copy.failed);
    return body;
  }
  async function ask(text, isQuote = false) {
    if (!text.trim() || busy || typing) return;
    const next = [
      ...messages,
      { role: "user", content: text.trim(), time: Date.now() },
    ];
    setMessages(next);
    setDraft("");
    setError("");
    setTyping(true);
    try {
      const b = await send("chat", {
        messages: next
          .slice(-40)
          .map(({ role, content }) => ({ role, content })),
        quote: isQuote,
        submitted,
      });
      setMessages([
        ...next,
        {
          role: "assistant",
          content: b.reply,
          time: Date.now(),
          links: b.links,
        },
      ]);
      setCopy(b.copy);
      if (!submitted && b.showQuote) setQuote(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setTyping(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (busy || typing || submitted) return;
    const { name, email, phone } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    if (!validContact(name.trim(), phone, email.trim()))
      return setError(copy.invalid);
    if (preview) return setError("Preview only. No contact details were sent.");
    setBusy(true);
    setError("");
    try {
      await send("lead", { name, phone, email });
      setSubmitted(true);
      setQuote(false);
      try {
        localStorage.setItem(key + "lead", "1");
      } catch {}
      setMessages([
        ...messages,
        { role: "assistant", content: copy.thanks, time: Date.now() },
      ]);
    } catch {
      setError(copy.failed);
    } finally {
      setBusy(false);
    }
  }
  if (view !== "open")
    return (
      <div className="mf-chat-dock" style={style}>
        {view === "hello" && (
          <div className="mf-chat-hello">
            <button onClick={() => setView("open")}>
              <strong>Hi, I am {s.bot} 👋</strong>How can I help you?
            </button>
            <button aria-label="Dismiss" onClick={() => setView("closed")}>
              <X size={14} />
            </button>
          </div>
        )}
        <button
          className={"mf-chat-launcher " + view}
          aria-label={"Chat with " + s.bot}
          onClick={() => setView("open")}
        >
          {avatar(true)}
          {view === "minimized" && (
            <>
              {s.bot}
              <ChevronUp size={16} />
            </>
          )}
        </button>
      </div>
    );
  return (
    <section className="mf-chat-panel" style={style}>
      <div className="mf-chat-head">
        {avatar(true)}
        <div className="mf-chat-id">
          <strong>{s.bot}</strong>
          <span>
            <i />
            Online • Replies Instantly
          </span>
        </div>
        {!preview && (
          <div className="mf-chat-actions">
            <button aria-label="Minimize" onClick={() => setView("minimized")}>
              <Minus size={19} />
            </button>
            <button aria-label="Close" onClick={() => setView("closed")}>
              <X size={19} />
            </button>
          </div>
        )}
      </div>
      <div className="mf-chat-log" role="log">
        {s.logo && <img className="mf-client-logo" alt={s.name} src={s.logo} />}
        {messages.map((m, i) => (
          <div
            key={i}
            className={"mf-chat-row " + (m.role === "user" ? "user" : "bot")}
          >
            {m.role === "assistant" && avatar()}
            <div className="mf-chat-content">
              <div
                dir="auto"
                className={
                  "mf-chat-bubble " + (m.role === "user" ? "user" : "bot")
                }
              >
                {m.content}
                {m.links?.length > 0 && (
                  <div className="mf-chat-sources">
                    {m.links.map((l) => (
                      <a
                        key={l.url}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {l.name} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <time>{clock.format(m.time)}</time>
            </div>
          </div>
        ))}
        {typing && (
          <div className="mf-chat-row bot">
            {avatar()}
            <div className="mf-chat-typing">
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
        {quote && (
          <form onSubmit={submit} className="mf-chat-form" dir="auto">
            <div>
              <strong>{copy.title}</strong>
              <button
                type="button"
                onClick={() => setQuote(false)}
                aria-label={copy.close}
              >
                <X size={16} />
              </button>
            </div>
            {["name", "phone", "email"].map((k) => (
              <label key={k}>
                {copy[k]} *
                <input
                  required
                  name={k}
                  type={
                    k === "phone" ? "tel" : k === "email" ? "email" : "text"
                  }
                />
              </label>
            ))}
            <button disabled={busy || typing} type="submit">
              {busy ? copy.sending : copy.submit}
            </button>
          </form>
        )}
        {error && <div className="mf-chat-error">{error}</div>}
        <div ref={end} />
      </div>
      {!quote && (
        <div className="mf-chat-quick">
          {s.id === "mfconveyor" &&
            [copy.belt, copy.roller].map((q) => (
              <button key={q} disabled={typing} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          {!submitted && (
            <button disabled={typing} onClick={() => ask(copy.title, true)}>
              {copy.title}
            </button>
          )}
        </div>
      )}
      <form
        className="mf-chat-compose"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <input
          maxLength={1200}
          placeholder={label(copy.ask)}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button aria-label="Send" disabled={typing || busy || !draft.trim()}>
          <Send size={18} />
        </button>
      </form>
      <div className="mf-credit">
        Powered by <strong>farichat.com</strong>
      </div>
    </section>
  );
}
