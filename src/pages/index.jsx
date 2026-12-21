import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  ClipboardList,
  Code2,
  FileText,
  Globe,
  LayoutDashboard,
  Menu,
  MessageCircle,
  MessagesSquare,
  Send,
  Palette,
  Sheet,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const features = [
  [
    MessageCircle,
    "Website chat widget",
    "Visitors can ask a question and keep browsing without leaving the page.",
  ],
  [
    BookOpen,
    "Answers from your knowledge",
    "Use your pages, FAQs and documents to answer questions about your business.",
  ],
  [
    ClipboardList,
    "Lead capture",
    "Choose when to ask for a name, phone number and email. Ask just once per session.",
  ],
  [
    FileText,
    "Quote requests",
    "Open a quote form when a visitor asks about pricing. Your team can follow up with a tailored offer.",
  ],
  [
    Sheet,
    "Google Sheets integration",
    "Send each submission to Google Sheets with a label for leads or quote requests.",
  ],
  [
    Palette,
    "Brand colors and copy",
    "Customize the colors, avatar, greeting, quick replies and branding for each website.",
  ],
  [
    MessagesSquare,
    "Conversations and leads",
    "Review visitor questions and contact details together in your private workspace.",
  ],
  [
    Code2,
    "Simple website install",
    "Add one script to your website and check the connection in your dashboard.",
  ],
  [
    ShieldCheck,
    "Safe, controlled replies",
    "Keep prices out of chat and route pricing questions to your quote form.",
  ],
];

const helps = [
  [
    "01",
    "Answer questions anytime",
    "FariChat greets people on your website, explains products and services, and points them to the right next step at any hour.",
  ],
  [
    "02",
    "Collect contact details",
    "The Lead Form collects name, phone, and email inside the conversation. Your sales team gets a real person to call, not an anonymous chat.",
  ],
  [
    "03",
    "Route quote requests",
    "Price questions stay professional. The assistant does not invent a number. It opens the Quote Form so your team can send the quotation.",
  ],
  [
    "04",
    "Match your brand",
    "The widget stays compact on desktop, uses your colors, and includes quick tags such as product questions and Request a Quote.",
  ],
];

const steps = [
  [
    "Add your website",
    "Create the site in the FariChat workspace and set the assistant name, greeting, and brand colors.",
  ],
  [
    "Add your content",
    "Add company pages, FAQs, and documents so replies stay tied to your real information.",
  ],
  [
    "Choose the form",
    "Turn on the Lead Form or the Quote Form, then connect Google Sheet if you want rows delivered automatically.",
  ],
  [
    "Install the widget",
    "Paste the script on your website. Visitors can chat, share details, and request a quote from the same window.",
  ],
];

function Logo() {
  return (
    <Link href="/" className="lp-logo" aria-label="FariChat home">
      <i>
        <b />
        <b />
        <b />
      </i>
      Fari<span>Chat</span>
    </Link>
  );
}

function ChatMock({ mode = "chat" }) {
  const form = mode !== "chat";
  const quote = mode === "quote";
  return (
    <div
      className={"lp-chat" + (form ? " form" : "")}
      role="img"
      aria-label={mode + " widget example"}
      inert={true}
    >
      <div className="lp-chat-head">
        <img src="/fareen-avatar.svg" alt="" />
        <div>
          <strong>Fari</strong>
          <span>
            <i /> Online · Replies instantly
          </span>
        </div>
      </div>
      <div className="lp-chat-log">
        {!form && (
          <div className="lp-chat-row">
            <img src="/fareen-avatar.svg" alt="" />
            <div>
              <p>Hi! How can I help you today?</p>
              <time>10:24 AM</time>
            </div>
          </div>
        )}
        <div className="lp-chat-row user">
          <div>
            <p>
              {quote
                ? "I want a quote for this product."
                : mode === "lead"
                  ? "Hi, I need help choosing the right system."
                  : "Tell me about your conveyor systems."}
            </p>
            <time>10:24 AM</time>
          </div>
        </div>
        {mode === "chat" && (
          <div className="lp-chat-row">
            <img src="/fareen-avatar.svg" alt="" />
            <div>
              <p>
                We make belt and roller conveyors. What materials do you need to
                move?
              </p>
              <time>10:25 AM</time>
            </div>
          </div>
        )}
        {form && (
          <div className="lp-chat-form">
            <div>
              <strong>{quote ? "Get a Quote" : "Your contact details"}</strong>
              <small>
                {quote
                  ? "Share your details and our team will send a quote."
                  : "Share your name, phone and email so we can continue."}
              </small>
            </div>
            <label>
              Your Name *
              <input readOnly placeholder="Enter your name" />
            </label>
            <label>
              Phone Number *
              <input readOnly placeholder="Enter your phone number" />
            </label>
            <label>
              Email Address *
              <input readOnly placeholder="Enter your email" />
            </label>
            {quote && (
              <label>
                Requirement
                <textarea
                  readOnly
                  placeholder="Tell us what you need"
                  rows={1}
                />
              </label>
            )}
            <button type="button">
              {quote ? "Request Quote" : "Start Chat"}
            </button>
          </div>
        )}
      </div>
      {mode === "chat" && (
        <div className="lp-chat-quick">
          <span>Explore products</span>
          <span>Request a Quote</span>
        </div>
      )}
      <div className="lp-chat-compose">
        <em>Write a message…</em>
        <b>
          <Send size={14} />
        </b>
      </div>
      <div className="lp-chat-credit">Powered by FariChat</div>
    </div>
  );
}

export default function Home() {
  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add("lp-reveal");
          observer.unobserve(target);
        });
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(
        ".lp-section article,.lp-section h2,.lp-admin-card,.lp-cta-inner",
      )
      .forEach((node, i) => {
        node.style.setProperty(
          "--delay",
          node.tagName === "ARTICLE" ? (i % 3) * 55 + "ms" : "0ms",
        );
        observer.observe(node);
      });
    return () => observer.disconnect();
  }, []);
  const [menu, setMenu] = useState(false);
  const [mode, setMode] = useState("chat");
  const close = () => setMenu(false);
  return (
    <div className="lp">
      <Head>
        <title>FariChat · AI website assistant by TechGlobiz</title>
        <meta
          name="description"
          content="FariChat is a TechGlobiz product. Add a professional AI chat widget to your website to answer visitors, capture leads, and collect quote requests."
        />
        <meta name="robots" content="index,follow" />
        <link rel="icon" href="/fareen-avatar.svg" />
      </Head>

      <header
        className="lp-nav"
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
      >
        <div className="lp-wrap lp-nav-inner">
          <Logo />
          <nav className={menu ? "open" : ""}>
            <a href="#helps" onClick={close}>
              How it helps
            </a>
            <a href="#features" onClick={close}>
              Features
            </a>
            <a href="#chat-ui" onClick={close}>
              Demo
            </a>
            <a href="#setup" onClick={close}>
              Setup
            </a>
            <a href="#contact" onClick={close}>
              Contact
            </a>
            <Link href="/admin" className="lp-nav-admin" onClick={close}>
              Admin login
            </Link>
          </nav>
          <button
            className="lp-menu"
            type="button"
            aria-expanded={menu}
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div>
              <p className="lp-kicker">
                <Sparkles size={14} /> AI website chat by TechGlobiz
              </p>
              <h1>
                Turn website chats into <span>sales leads.</span>
              </h1>
              <p className="lp-lead">
                FariChat answers questions using your company’s content,
                captures contact details and sends quote requests to your team.
              </p>
              <div className="lp-actions">
                <a className="lp-btn primary" href="#contact">
                  Talk to TechGlobiz <ArrowRight size={16} />
                </a>
                <a className="lp-btn" href="#chat-ui">
                  Explore the demo
                </a>
              </div>
              <ul className="lp-pills">
                <li>
                  <Check size={14} /> 24/7 chat
                </li>
                <li>
                  <Check size={14} /> In-chat forms
                </li>
                <li>
                  <Check size={14} /> Google Sheets
                </li>
              </ul>
            </div>
            <div className="lp-hero-visual">
              <ChatMock />
              <div className="lp-float">
                <i>
                  <Sheet size={20} />
                </i>
                <div>
                  <strong>New lead saved</strong>
                  <span>Google Sheets</span>
                </div>
                <Check size={16} />
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" id="helps">
          <div className="lp-wrap">
            <p className="lp-kicker">How FariChat helps</p>
            <h2>From first question to follow-up</h2>
            <p className="lp-section-lead">
              FariChat is built for business websites that need more than a
              contact form. It answers common questions, collects the right
              details, and hands serious enquiries to your team.
            </p>
            <div className="lp-help-grid">
              {helps.map(([num, title, text]) => (
                <article key={num}>
                  <em>{num}</em>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section alt" id="features">
          <div className="lp-wrap">
            <p className="lp-kicker">Features</p>
            <h2>One workspace for your website chat</h2>
            <p className="lp-section-lead">
              The public widget, forms, Google Sheet, and private admin tools
              work together, so setup stays simple and follow-up stays
              organized.
            </p>
            <div className="lp-feature-grid">
              {features.map(([Icon, title, text]) => (
                <article key={title}>
                  <i>
                    <Icon size={18} />
                  </i>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section" id="chat-ui">
          <div className="lp-wrap lp-showcase">
            <div>
              <p className="lp-kicker">Demo</p>
              <h2>See the conversation in action</h2>
              <p className="lp-section-lead">
                Visitors see a compact chat window with your colors, the
                assistant name, quick tags, and in-chat forms. The same layout
                is used on desktop, and phones can open it full screen.
              </p>
              <div
                className="lp-modes"
                role="group"
                aria-label="Widget preview"
              >
                {[
                  [
                    "chat",
                    "Conversation",
                    "See how Fari answers a product question.",
                  ],
                  [
                    "lead",
                    "Lead form",
                    "Collect a name, phone number and email in chat.",
                  ],
                  [
                    "quote",
                    "Quote form",
                    "Let visitors describe what they need for a quote.",
                  ],
                ].map(([key, label, desc]) => (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={mode === key}
                    onClick={() => setMode(key)}
                  >
                    <strong>{label}</strong>
                    <span>{desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="lp-demo" aria-live="polite">
              <ChatMock key={mode} mode={mode} />
            </div>
          </div>
        </section>

        <section className="lp-section alt" id="setup">
          <div className="lp-wrap">
            <p className="lp-kicker">Setup</p>
            <h2>Go live in four steps</h2>
            <div className="lp-steps">
              {steps.map(([title, text], i) => (
                <article key={title}>
                  <b>{i + 1}</b>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="lp-admin-card">
              <div>
                <LayoutDashboard size={20} />
                <div>
                  <h3>Private admin workspace</h3>
                  <p>
                    Appearance, chatbot settings, forms, Google Sheet, install
                    status, conversations, and leads stay behind the admin
                    login.
                  </p>
                </div>
              </div>
              <Link href="/admin" className="lp-btn primary">
                Open admin <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="lp-cta" id="contact">
          <div className="lp-wrap lp-cta-inner">
            <div>
              <p className="lp-kicker light">TechGlobiz</p>
              <h2>Want FariChat on your website?</h2>
              <p>
                FariChat is a TechGlobiz product. Share your website and goals,
                and the team can help you set up the assistant, forms, and
                install.
              </p>
            </div>
            <div className="lp-cta-actions">
              <a
                className="lp-btn gold"
                href="mailto:contact@techglobiz.com?subject=FariChat%20enquiry"
              >
                Email TechGlobiz <ArrowRight size={16} />
              </a>
              <a
                className="lp-btn ghost"
                href="https://www.techglobiz.com"
                target="_blank"
                rel="noreferrer"
              >
                Visit techglobiz.com
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap lp-foot-inner">
          <div>
            <Logo />
            <p>
              FariChat is an AI website chat product by TechGlobiz. It helps
              businesses answer visitors, capture leads, and collect quote
              requests.
            </p>
          </div>
          <div>
            <strong>Product</strong>
            <a href="#features">Features</a>
            <a href="#chat-ui">Demo</a>
            <Link href="/admin">Admin login</Link>
          </div>
          <div>
            <strong>Company</strong>
            <a
              href="https://www.techglobiz.com"
              target="_blank"
              rel="noreferrer"
            >
              TechGlobiz
            </a>
            <a href="mailto:contact@techglobiz.com">contact@techglobiz.com</a>
            <span>
              <Globe size={14} /> farichat.techglobiz.com
            </span>
          </div>
        </div>
        <div className="lp-wrap lp-copy">
          <span>© {new Date().getFullYear()} TechGlobiz. FariChat.</span>
          <span>
            <Bot size={14} /> Built for professional website conversations
          </span>
        </div>
      </footer>
    </div>
  );
}
