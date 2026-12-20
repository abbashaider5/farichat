import { useState } from "react";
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
    "A compact floating chat sits on your website, the same way professional live-chat tools work. Visitors open it, ask a question, and keep browsing.",
  ],
  [
    BookOpen,
    "Answers from your knowledge",
    "Train FariChat with your pages, FAQs, and documents. The assistant replies from those facts, so visitors get useful answers about your business.",
  ],
  [
    ClipboardList,
    "Lead Form in chat",
    "Ask for name, phone, and email before or after the first message. Details stay saved, so the same visitor is not asked twice in one session.",
  ],
  [
    FileText,
    "Quote Form for price requests",
    "When a visitor asks for a price or quote, FariChat opens a quote form. Your team can follow up with a proper quotation.",
  ],
  [
    Sheet,
    "Google Sheet delivery",
    "Every submitted form can land in your Google Sheet, with Form Type showing whether it was a Lead Form or a Quote Form.",
  ],
  [
    Palette,
    "Brand colors and copy",
    "Set the header color, accent color, bot name, greeting, avatar, quick tags, and Powered by line from the admin workspace.",
  ],
  [
    MessagesSquare,
    "Conversations and leads",
    "Review chats, captured leads, and insights in one private workspace. Your team can see what visitors asked and who shared contact details.",
  ],
  [
    Code2,
    "Simple website install",
    "Copy one script onto your website. FariChat shows install status, so you can confirm the widget is connected.",
  ],
  [
    ShieldCheck,
    "Safe, controlled replies",
    "FariChat replies in English and never shares prices in chat. Missing facts stay missing, and quote requests go to your form.",
  ],
];

const helps = [
  [
    "01",
    "Answer visitors while your team is busy",
    "FariChat greets people on your website, explains products and services, and points them to the right next step at any hour.",
  ],
  [
    "02",
    "Turn chats into contactable leads",
    "The Lead Form collects name, phone, and email inside the conversation. Your sales team gets a real person to call, not an anonymous chat.",
  ],
  [
    "03",
    "Handle quote requests the right way",
    "Price questions stay professional. The assistant does not invent a number. It opens the Quote Form so your team can send the quotation.",
  ],
  [
    "04",
    "Keep the website experience clean",
    "The widget stays compact on desktop, uses your colors, and includes quick tags such as product questions and Request a Quote.",
  ],
];

const steps = [
  ["Add your website", "Create the site in the FariChat workspace and set the assistant name, greeting, and brand colors."],
  ["Train the knowledge", "Add company pages, FAQs, and documents so replies stay tied to your real information."],
  ["Choose the form", "Turn on the Lead Form or the Quote Form, then connect Google Sheet if you want rows delivered automatically."],
  ["Install the widget", "Paste the script on your website. Visitors can chat, share details, and request a quote from the same window."],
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
    <div className={"lp-chat" + (form ? " form" : "")} aria-hidden="true">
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
                We design belt and roller conveyor systems for material handling.
                I can explain the options, or you can request a quote.
              </p>
              <time>10:25 AM</time>
            </div>
          </div>
        )}
        {form && (
          <div className="lp-chat-form">
            <div>
              <strong>
                {quote
                  ? "Get a Quote"
                  : "Please share your details to start chat"}
              </strong>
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
                <textarea readOnly placeholder="Tell us what you need" rows={1} />
              </label>
            )}
            <button type="button">{quote ? "Request Quote" : "Start Chat"}</button>
          </div>
        )}
      </div>
      {mode === "chat" && (
        <div className="lp-chat-quick">
          <span>Belt Conveyor</span>
          <span>Roller Conveyor</span>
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
  const [menu, setMenu] = useState(false);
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

      <header className="lp-nav">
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
              Chat UI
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
                <Sparkles size={14} /> A TechGlobiz product
              </p>
              <h1>Your website’s AI assistant for answers, leads, and quotes.</h1>
              <p className="lp-lead">
                FariChat sits on your website as a professional chat widget.
                Visitors ask questions, get clear replies from your knowledge,
                and share their details when they want a callback or a quote.
              </p>
              <div className="lp-actions">
                <a className="lp-btn primary" href="#contact">
                  Talk to TechGlobiz <ArrowRight size={16} />
                </a>
                <a className="lp-btn" href="#chat-ui">
                  See the chat UI
                </a>
              </div>
              <ul className="lp-pills">
                <li>
                  <Check size={14} /> 24/7 website chat
                </li>
                <li>
                  <Check size={14} /> Lead and quote forms
                </li>
                <li>
                  <Check size={14} /> Google Sheet ready
                </li>
              </ul>
            </div>
            <div className="lp-hero-visual">
              <div className="lp-browser">
                <div className="lp-browser-bar">
                  <i />
                  <i />
                  <i />
                  <span>yourcompany.com</span>
                </div>
                <div className="lp-browser-page">
                  <div className="lp-fake-site">
                    <b>Your Company</b>
                    <p>Products, services, and a clear way to get in touch.</p>
                    <span />
                    <span />
                    <span />
                  </div>
                  <ChatMock />
                  <div className="lp-launcher">
                    <img src="/fareen-avatar.svg" alt="" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-trust">
          <div className="lp-wrap lp-trust-inner">
            <p>
              FariChat is designed and built by{" "}
              <a href="https://www.techglobiz.com" target="_blank" rel="noreferrer">
                TechGlobiz
              </a>
              , a software company that builds websites, custom software, and AI
              chat products for businesses.
            </p>
            <div>
              <span>Website widget</span>
              <span>Lead capture</span>
              <span>Quote requests</span>
              <span>Admin workspace</span>
            </div>
          </div>
        </section>

        <section className="lp-section" id="helps">
          <div className="lp-wrap">
            <p className="lp-kicker">How FariChat helps</p>
            <h2>Give every visitor a fast, professional conversation.</h2>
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
            <h2>Everything needed to run AI chat on a live website.</h2>
            <p className="lp-section-lead">
              The public widget, forms, Google Sheet, and private admin tools
              work together, so setup stays simple and follow-up stays organized.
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
          <div className="lp-wrap">
            <p className="lp-kicker">Chat UI</p>
            <h2>This is how the chat looks on your website.</h2>
            <p className="lp-section-lead">
              Visitors see a compact chat window with your colors, the assistant
              name, quick tags, and in-chat forms. The same layout is used on
              desktop, and phones can open it full screen.
            </p>
            <div className="lp-ui-grid">
              <figure>
                <ChatMock />
                <figcaption>
                  <strong>Live conversation</strong>
                  Greeting, product answers, timestamps, and quick tags.
                </figcaption>
              </figure>
              <figure>
                <ChatMock mode="lead" />
                <figcaption>
                  <strong>Lead Form</strong>
                  Name, phone, and email collected inside the chat.
                </figcaption>
              </figure>
              <figure>
                <ChatMock mode="quote" />
                <figcaption>
                  <strong>Quote Form</strong>
                  Price and quote requests open a dedicated form.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="lp-section alt" id="setup">
          <div className="lp-wrap">
            <p className="lp-kicker">Setup</p>
            <h2>From workspace to a live widget in four steps.</h2>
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
                    status, conversations, and leads stay behind the admin login.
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
            <a href="#chat-ui">Chat UI</a>
            <Link href="/admin">Admin login</Link>
          </div>
          <div>
            <strong>Company</strong>
            <a href="https://www.techglobiz.com" target="_blank" rel="noreferrer">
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
