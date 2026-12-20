import { read, save, clean, check } from "./server";

const cache = new Map();
const wait = 8000;
const path = (id) => "sites/" + id + "/chatbot.json";
const tones = ["friendly", "professional", "concise", "warm"];
const triggers = ["start", "after_first", "price"];
const types = ["text", "phone", "email", "textarea", "dropdown"];
const columns = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function defaults(site) {
  const mf = site.id === "mfconveyor";
  return {
    bot: site.bot || "Fari",
    greeting:
      site.greeting || "Hi! How can I help you today?",
    tone: "friendly",
    systemPrompt: mf
      ? "You are Fari, the official AI assistant for MF Conveyor. I am Fari. I was created by Abbas, co-founder of MF Conveyor, to help visitors with conveyor and material handling questions. Use only the supplied company facts. If a fact is missing, say you do not have that information. Never request budget details in chat."
      : "You are " +
        (site.bot || "Fari") +
        ", the official AI assistant for " +
        (site.name || "this company") +
        ". Use only the supplied company facts. If a fact is missing, say you do not have that information.",
    priceMessage:
      "I'd be happy to help. I can't share prices in chat. Please fill out this quick form so our team can send a quote.",
    thanksMessage: "Thank you! Our team will contact you soon.",
    endMessage: "Thank you for chatting with us. Have a great day!",
    tagsEnabled: true,
    tags: mf
      ? [
          { id: "belt", text: "Belt Conveyor", message: "Tell me about belt conveyors" },
          { id: "roller", text: "Roller Conveyor", message: "Tell me about roller conveyors" },
          { id: "quote", text: "Request a Quote", message: "I want a quote" },
        ]
      : [{ id: "quote", text: "Request a Quote", message: "I want a quote" }],
    poweredBy: {
      enabled: true,
      text: "Powered by farichat.com",
      url: "https://farichat.com",
    },
    form: {
      trigger: "after_first",
      required: false,
      title: "Request a Quote",
      submit: "Submit Request",
      fields: [
        {
          id: "name",
          label: "Your Name",
          type: "text",
          required: true,
          placeholder: "Enter your name",
          options: [],
        },
        {
          id: "phone",
          label: "Phone Number",
          type: "phone",
          required: true,
          placeholder: "Enter your phone number",
          options: [],
        },
        {
          id: "email",
          label: "Email Address",
          type: "email",
          required: true,
          placeholder: "Enter your email",
          options: [],
        },
        {
          id: "requirement",
          label: "Requirement",
          type: "textarea",
          required: false,
          placeholder: "Tell us what you need",
          options: [],
        },
      ],
    },
    sheet: {
      url: "",
      sheetId: "",
      tab: "Leads",
      mapping: {
        name: "A",
        phone: "B",
        email: "C",
        requirement: "D",
        datetime: "E",
        summary: "F",
        source: "G",
        session: "H",
      },
    },
  };
}

function merge(site, stored) {
  const base = defaults(site);
  const v = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  return {
    ...base,
    ...v,
    tags: Array.isArray(v.tags) ? v.tags : base.tags,
    poweredBy: { ...base.poweredBy, ...(v.poweredBy || {}) },
    form: {
      ...base.form,
      ...(v.form || {}),
      fields: Array.isArray(v.form?.fields) ? v.form.fields : base.form.fields,
    },
    sheet: {
      ...base.sheet,
      ...(v.sheet || {}),
      mapping: { ...base.sheet.mapping, ...(v.sheet?.mapping || {}) },
    },
  };
}

export function forgetSettings(id) {
  cache.delete(id);
}

export async function loadSettings(site) {
  const hit = cache.get(site.id);
  if (hit && Date.now() - hit.at < wait) return hit.value;
  const value = merge(site, await read(path(site.id), {}));
  cache.set(site.id, { at: Date.now(), value });
  return value;
}

function field(row, i) {
  const type = types.includes(row?.type) ? row.type : "text";
  const options = Array.isArray(row?.options)
    ? row.options.map((v) => clean(v, 80)).filter(Boolean).slice(0, 20)
    : [];
  return {
    id: clean(row?.id, 40) || "field" + (i + 1),
    label: clean(row?.label, 80),
    type,
    required: !!row?.required,
    placeholder: clean(row?.placeholder, 120),
    options: type === "dropdown" ? options : [],
  };
}

export function validateSettings(site, body) {
  const next = merge(site, body);
  next.bot = clean(next.bot, 40);
  next.greeting = clean(next.greeting, 400);
  next.tone = tones.includes(next.tone) ? next.tone : "friendly";
  next.systemPrompt = clean(next.systemPrompt, 8000);
  next.priceMessage = clean(next.priceMessage, 500);
  next.thanksMessage = clean(next.thanksMessage, 400);
  next.endMessage = clean(next.endMessage, 400);
  next.tagsEnabled = !!next.tagsEnabled;
  next.tags = (next.tags || [])
    .slice(0, 8)
    .map((tag, i) => ({
      id: clean(tag.id, 40) || "tag" + (i + 1),
      text: clean(tag.text, 40),
      message: clean(tag.message, 200),
    }))
    .filter((tag) => tag.text && tag.message);
  next.poweredBy = {
    enabled: !!next.poweredBy.enabled,
    text: clean(next.poweredBy.text, 80),
    url: clean(next.poweredBy.url, 300),
  };
  next.form.trigger = triggers.includes(next.form.trigger)
    ? next.form.trigger
    : "after_first";
  next.form.required = !!next.form.required;
  next.form.title = clean(next.form.title, 80);
  next.form.submit = clean(next.form.submit, 40);
  next.form.fields = (next.form.fields || []).slice(0, 12).map(field);
  next.sheet.url = clean(next.sheet.url, 500);
  next.sheet.sheetId = clean(next.sheet.sheetId, 200)
    .replace(/^https:\/\/docs\.google\.com\/spreadsheets\/d\//, "")
    .replace(/\/.*$/, "");
  next.sheet.tab = clean(next.sheet.tab, 80) || "Leads";
  const mapping = {};
  for (const key of [
    "name",
    "phone",
    "email",
    "requirement",
    "datetime",
    "summary",
    "source",
    "session",
  ]) {
    const col = clean(next.sheet.mapping?.[key], 2).toUpperCase();
    mapping[key] = columns.includes(col) ? col : defaults(site).sheet.mapping[key];
  }
  next.sheet.mapping = mapping;
  check(next.bot && next.greeting && next.systemPrompt && next.priceMessage, "Check the chatbot name, greeting, prompt and price message.");
  check(next.form.fields.length && next.form.fields.every((f) => f.label), "Add at least one lead form field with a label.");
  check(
    next.form.fields.every((f) => f.type !== "dropdown" || f.options.length),
    "Add dropdown options for every dropdown field.",
  );
  check(
    !next.poweredBy.url || /^https:\/\/[^ \n]+$/.test(next.poweredBy.url),
    "Use an HTTPS Powered by link.",
  );
  check(
    !next.sheet.url ||
      /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(next.sheet.url),
    "Paste a valid Google Apps Script web app URL.",
  );
  check(
    !next.sheet.sheetId || /^[\w-]{20,80}$/.test(next.sheet.sheetId),
    "Enter a valid Google Sheet ID or URL.",
  );
  return next;
}

export async function saveSettings(site, body) {
  const next = validateSettings(site, body);
  await save(path(site.id), next);
  forgetSettings(site.id);
  return next;
}

export function publicSettings(site, settings) {
  return {
    bot: settings.bot,
    greeting: settings.greeting,
    priceMessage: settings.priceMessage,
    thanksMessage: settings.thanksMessage,
    endMessage: settings.endMessage,
    tagsEnabled: settings.tagsEnabled,
    tags: settings.tags,
    poweredBy: settings.poweredBy,
    form: settings.form,
    navy: site.navy,
    accent: site.accent,
    avatar: site.avatar,
    logo: site.logo || "",
    name: site.name,
    domain: site.domain,
    id: site.id,
  };
}
