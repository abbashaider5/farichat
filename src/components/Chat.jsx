import { useState, useEffect, useRef } from "react";
import { X, Minus, Send, ChevronUp } from "lucide-react";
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
function profile() {
  try {
    return JSON.parse(localStorage.getItem("fari_lead") || "null") || {};
  } catch {
    return {};
  }
}
function ink(hex) {
  const value = String(hex || "").replace("#", "");
  if (!/^[a-f0-9]{6}$/i.test(value)) return "#ffffff";
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? "#142033" : "#ffffff";
}
function prefill(field, saved) {
  if (saved[field.id]) return saved[field.id];
  if (field.type === "phone") return saved.phone || "";
  if (field.type === "email") return saved.email || "";
  if (field.id === "name" || /name/i.test(field.label || ""))
    return saved.name || "";
  if (field.id === "requirement") return saved.requirement || "";
  return "";
}
export default function Chat({ site: s, preview, token, phone }) {
  const key = (preview ? "preview:" : "chat:") + s.id;
  const kind = s.formKind === "quote" ? "quote" : "lead";
  const form = s.form || {};
  const leadGate = kind === "lead";
  const mustFill = leadGate || !!form.required;
  const [sid, setSid] = useState(() => read(key + "session", crypto.randomUUID()));
  const [view, setView] = useState(
    preview ? "open" : read(key + "closed", false) ? "closed" : "hello",
  );
  const [messages, setMessages] = useState(() =>
    read(key, [{ role: "assistant", content: s.greeting, time: Date.now() }]),
  );
  const [submitted, setSubmitted] = useState(() => read(key + kind + "done", false));
  const [skipped, setSkipped] = useState(() =>
    mustFill ? false : read(key + "skipped", false),
  );
  const [quote, setQuote] = useState(() => {
    if (submitted) return false;
    if (read(key + "quote", false)) return true;
    return leadGate && form.trigger === "start";
  });
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [askEnd, setAskEnd] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [ended, setEnded] = useState(() => read(key + "ended", false));
  const [saved, setSaved] = useState(() => profile());
  const end = useRef(null);
  const log = useRef(null);
  const idle = useRef(null);
  const fields = form.fields || [];
  useEffect(() => {
    store(key + "session", sid);
    store(key, messages);
    store(key + "ended", ended);
    store(key + "skipped", skipped);
    store(key + "quote", quote);
    store(key + kind + "done", submitted);
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, view, typing, quote, error, ended, sid, skipped, submitted]);
  useEffect(() => {
    if (!preview) parent.postMessage({ fariState: ended ? "ended" : view }, "*");
    if (view !== "hello") store(key + "closed", true);
  }, [view, ended]);
  useEffect(() => {
    clearTimeout(idle.current);
    if (preview || ended || view !== "open") return;
    idle.current = setTimeout(() => capture("idle"), 120000);
    return () => clearTimeout(idle.current);
  }, [messages, view, ended, preview]);
  const navy = s.navy || "#0a2239";
  const accent = s.accent || "#ffc107";
  const style = {
    "--navy": navy,
    "--yellow": accent,
    "--on-navy": ink(navy),
    "--on-accent": ink(accent),
  };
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
  async function send(api, data) {
    const r = await fetch("/api/" + api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, id: s.id, token, session: sid }),
    });
    if ((r.headers.get("content-type") || "").includes("ndjson")) return r;
    const body = await r.json();
    if (!r.ok) throw Error(body.error || "Please try again.");
    return body;
  }
  function remember(lead) {
    const next = { ...saved, ...lead };
    setSaved(next);
    try {
      localStorage.setItem("fari_lead", JSON.stringify(next));
    } catch {}
    if (!preview) parent.postMessage({ fariLead: next }, "*");
  }
  function openForm() {
    setQuote(true);
  }
  async function capture(reason) {
    if (preview || submitted) return;
    try {
      const b = await send("lead", {
        mode: "extract",
        reason,
        messages: messages.map(({ role, content }) => ({ role, content })),
      });
      if (b.lead) remember(b.lead);
    } catch {}
  }
  async function finish() {
    setConfirm(false);
    setBusy(true);
    await capture("end");
    setEnded(true);
    setView("open");
    setBusy(false);
  }
  function restart() {
    const next = crypto.randomUUID();
    setSid(next);
    setMessages([{ role: "assistant", content: s.greeting, time: Date.now() }]);
    setEnded(false);
    setAskEnd(false);
    setQuote(leadGate && form.trigger === "start");
    setSkipped(false);
    store(key + "quote", leadGate && form.trigger === "start");
    setSubmitted(false);
    store(key + kind + "done", false);
    setError("");
  }
  async function ask(text, isQuote = false) {
    if (!text.trim() || busy || typing || ended) return;
    if (leadGate && !submitted && form.trigger === "start") {
      openForm();
      return;
    }
    if (askEnd && /^(yes|haan|ha|end( it| chat)?|please end)\b/i.test(text.trim())) {
      setMessages([
        ...messages,
        { role: "user", content: text.trim(), time: Date.now() },
      ]);
      setDraft("");
      return finish();
    }
    const next = [
      ...messages,
      { role: "user", content: text.trim(), time: Date.now() },
    ];
    setMessages(next);
    setDraft("");
    setError("");
    setTyping(true);
    setAskEnd(false);
    try {
      const b = await send("chat", {
        stream: true,
        messages: next
          .slice(-40)
          .map(({ role, content }) => ({ role, content })),
        quote: isQuote,
        submitted,
        skipped,
        formPending: quote,
      });
      if (b.body) {
        const reader = b.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "",
          reply = "",
          started = false,
          meta = {};
        const paint = (content, extra = {}) =>
          setMessages([
            ...next,
            { role: "assistant", content, time: Date.now(), ...extra },
          ]);
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const row = JSON.parse(line);
            if (row.type === "token") {
              if (!started) {
                started = true;
                setTyping(false);
              }
              reply += row.text;
              paint(reply);
            } else if (row.type === "replace" || row.type === "done") {
              meta = row;
              reply = row.reply || reply;
              paint(reply, { links: row.links });
            }
          }
        }
        if (!submitted && meta.showQuote && (mustFill || !skipped || isQuote))
          openForm();
        if (meta.askEnd) setAskEnd(true);
      } else {
        setMessages([
          ...next,
          {
            role: "assistant",
            content: b.reply,
            time: Date.now(),
            links: b.links,
          },
        ]);
        if (!submitted && b.showQuote && (mustFill || !skipped || isQuote))
          openForm();
        if (b.askEnd) setAskEnd(true);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setTyping(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (busy || typing || submitted || ended) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const lead = preview
        ? data
        : (await send("lead", { ...data, formType: kind })).lead || data;
      setSubmitted(true);
      setQuote(false);
      remember(lead);
      setMessages([
        ...messages,
        {
          role: "assistant",
          content: preview
            ? "Preview only. No contact details were sent."
            : s.thanksMessage || "Thank you! Our team will contact you soon.",
          time: Date.now(),
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (view !== "open")
    return (
      <div className={"mf-chat-dock" + (phone ? " mf-phone" : "")} style={style}>
        {view === "hello" && (
          <div className="mf-chat-hello">
            <button onClick={() => setView("open")}>
              <strong>{s.bot}</strong>
              {s.greeting}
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
    <section
      className={"mf-chat-panel" + (phone ? " mf-phone" : "")}
      style={style}
    >
      <div className="mf-chat-head">
        {avatar(true)}
        <div className="mf-chat-id">
          <strong>{s.bot}</strong>
          <span>
            <i />
            {s.name || "Online"}
          </span>
        </div>
        {!preview && (
          <div className="mf-chat-actions">
            <button aria-label="Minimize" onClick={() => setView("minimized")}>
              <Minus size={19} />
            </button>
            <button
              aria-label="Close"
              onClick={() => (ended ? setView("closed") : setConfirm(true))}
            >
              <X size={19} />
            </button>
          </div>
        )}
      </div>
      {ended ? (
        <div className="mf-chat-ended">
          <strong>Chat ended</strong>
          <p>{s.endMessage}</p>
          <button className="mf-chat-restart" onClick={restart}>
            Start New Chat
          </button>
        </div>
      ) : (
        <>
          <div className="mf-chat-log" role="log" ref={log}>
            {s.logo && (
              <img className="mf-client-logo" alt={s.name} src={s.logo} />
            )}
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
                <div className="mf-chat-typing" aria-label={s.bot + " is typing"}>
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}
            {quote && (
              <form onSubmit={submit} className="mf-chat-form" dir="auto">
                <div>
                  <div>
                    <strong>{form.title || (leadGate ? "Please share your details to start chat" : "Get a Quote")}</strong>
                    {form.subtitle && <small>{form.subtitle}</small>}
                  </div>
                  {!mustFill && (
                    <button
                      type="button"
                      onClick={() => {
                        setSkipped(true);
                        setQuote(false);
                      }}
                      aria-label="Skip"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                {fields.map((field) => (
                  <label key={field.id}>
                    {field.label}
                    {field.required ? " *" : ""}
                    {field.type === "textarea" ? (
                      <textarea
                        name={field.id}
                        required={field.required}
                        placeholder={field.placeholder}
                        defaultValue={prefill(field, saved)}
                        rows={2}
                      />
                    ) : field.type === "dropdown" ? (
                      <select
                        name={field.id}
                        required={field.required}
                        defaultValue={prefill(field, saved)}
                      >
                        <option value="">Select</option>
                        {field.options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        name={field.id}
                        required={field.required}
                        placeholder={field.placeholder}
                        defaultValue={prefill(field, saved)}
                        type={
                          field.type === "phone"
                            ? "tel"
                            : field.type === "email"
                              ? "email"
                              : "text"
                        }
                      />
                    )}
                  </label>
                ))}
                <button disabled={busy || typing} type="submit">
                  {busy ? "Sending…" : form.submit || (leadGate ? "Start Chat" : "Request Quote")}
                </button>
                {!mustFill && (
                  <button
                    type="button"
                    className="mf-chat-skip"
                    onClick={() => {
                      setSkipped(true);
                      setQuote(false);
                    }}
                  >
                    Skip
                  </button>
                )}
              </form>
            )}
            {askEnd && (
              <div className="mf-chat-confirm inline">
                <p>Do you want to end this chat?</p>
                <button onClick={finish}>Yes, End Chat</button>
                <button onClick={() => setAskEnd(false)}>No, Continue</button>
              </div>
            )}
            {error && <div className="mf-chat-error">{error}</div>}
            <div ref={end} />
          </div>
          {!quote && (
            <div className="mf-chat-quick">
              {s.tagsEnabled &&
                (s.tags || []).map((tag) => (
                  <button
                    key={tag.id}
                    disabled={typing}
                    onClick={() => {
                      if (/quote/i.test(tag.message)) setSkipped(false);
                      ask(tag.message, /quote/i.test(tag.message));
                    }}
                  >
                    {tag.text}
                  </button>
                ))}
              {!submitted &&
                kind === "quote" &&
                !(s.tagsEnabled &&
                  (s.tags || []).some((tag) =>
                    /quote/i.test(tag.text + tag.message),
                  )) && (
                  <button
                    disabled={typing}
                    onClick={() => {
                      setSkipped(false);
                      ask(form.title || "Request a Quote", true);
                    }}
                  >
                    {form.title || "Get a Quote"}
                  </button>
                )}
              <button disabled={typing || busy} onClick={() => setConfirm(true)}>
                End Chat
              </button>
            </div>
          )}
          {!quote && (
            <form
              className="mf-chat-compose"
              onSubmit={(e) => {
                e.preventDefault();
                ask(draft);
              }}
            >
              <input
                maxLength={1200}
                placeholder={"Ask " + s.bot + " anything…"}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button
                aria-label="Send"
                disabled={typing || busy || !draft.trim()}
              >
                <Send size={18} />
              </button>
            </form>
          )}
        </>
      )}
      {s.poweredBy?.enabled && (
        <div className="mf-credit">
          {s.poweredBy.url ? (
            <a href={s.poweredBy.url} target="_blank" rel="noopener noreferrer">
              {s.poweredBy.text}
            </a>
          ) : (
            s.poweredBy.text
          )}
        </div>
      )}
      {confirm && (
        <div className="mf-chat-shade">
          <div className="mf-chat-confirm">
            <strong>Do you want to end this chat?</strong>
            <button onClick={finish}>Yes, End Chat</button>
            <button onClick={() => setConfirm(false)}>No, Continue</button>
          </div>
        </div>
      )}
    </section>
  );
}
