import { read, save, clean, check } from "./server";

const cache = new Map();
const wait = 1000;
const path = (id) => "sites/" + id + "/chatbot.json";
const tones = ["friendly", "professional", "concise", "warm"];
const leadTriggers = ["start", "after_first"];
const types = ["text", "phone", "email", "textarea", "dropdown"];
const columns = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const kinds = ["lead", "quote"];

function defaultFields() {
  return [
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
  ];
}

function blankForm(kind) {
  if (kind === "lead")
    return {
      trigger: "after_first",
      title: "Please share your details to start chat",
      subtitle: "Share your name, phone and email so we can continue.",
      submit: "Start Chat",
      fields: defaultFields(),
    };
  return {
    required: false,
    title: "Get a Quote",
    subtitle: "Share your details and our team will send a quote.",
    submit: "Request Quote",
    fields: defaultFields(),
  };
}

function copyFields(fields, fallback) {
  return Array.isArray(fields) ? fields : fallback;
}

export function activeKind(settings) {
  return settings?.forms?.active === "quote" ? "quote" : "lead";
}

export function activeForm(settings) {
  const kind = activeKind(settings);
  return { kind, ...(settings?.forms?.[kind] || blankForm(kind)) };
}

function normalizeForms(stored) {
  const v = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  const old = v.form && typeof v.form === "object" ? v.form : null;
  const saved = v.forms && typeof v.forms === "object" ? v.forms : {};
  const leadBase = blankForm("lead");
  const quoteBase = blankForm("quote");
  const leadTrigger = leadTriggers.includes(saved.lead?.trigger)
    ? saved.lead.trigger
    : old?.trigger === "start"
      ? "start"
      : "after_first";
  const active = kinds.includes(saved.active)
    ? saved.active
    : old?.trigger === "price"
      ? "quote"
      : "lead";
  return {
    active,
    lead: {
      ...leadBase,
      ...(saved.lead || {}),
      trigger: leadTrigger,
      title: saved.lead?.title || leadBase.title,
      subtitle: saved.lead?.subtitle || leadBase.subtitle,
      submit: saved.lead?.submit || leadBase.submit,
      fields: copyFields(saved.lead?.fields, copyFields(old?.fields, leadBase.fields)),
    },
    quote: {
      ...quoteBase,
      ...(saved.quote || {}),
      required: saved.quote ? !!saved.quote.required : !!old?.required,
      title: saved.quote?.title || old?.title || quoteBase.title,
      subtitle: saved.quote?.subtitle || quoteBase.subtitle,
      submit: saved.quote?.submit || old?.submit || quoteBase.submit,
      fields: copyFields(saved.quote?.fields, copyFields(old?.fields, quoteBase.fields)),
    },
  };
}

function snapshot(forms) {
  const kind = forms.active === "quote" ? "quote" : "lead";
  const form = forms[kind];
  return {
    trigger: kind === "lead" ? form.trigger : "price",
    required: kind === "lead" ? true : !!form.required,
    title: form.title,
    subtitle: form.subtitle,
    submit: form.submit,
    fields: form.fields,
  };
}

export function defaults(site) {
  const mf = site.id === "mfconveyor";
  const forms = normalizeForms({});
  return {
    bot: site.bot || "Fari",
    greeting: site.greeting || "Hi! How can I help you today?",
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
    forms,
    form: snapshot(forms),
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
        formType: "I",
      },
    },
  };
}

function merge(site, stored) {
  const base = defaults(site);
  const v = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  const forms = normalizeForms(v);
  return {
    ...base,
    ...v,
    tags: Array.isArray(v.tags) ? v.tags : base.tags,
    poweredBy: { ...base.poweredBy, ...(v.poweredBy || {}) },
    forms,
    form: snapshot(forms),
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

function cleanForm(kind, row, fallback) {
  const next = {
    title: clean(row?.title, 80) || fallback.title,
    subtitle: clean(row?.subtitle, 160),
    submit: clean(row?.submit, 40) || fallback.submit,
    fields: (row?.fields || []).slice(0, 12).map(field),
  };
  if (kind === "lead")
    next.trigger = leadTriggers.includes(row?.trigger) ? row.trigger : "after_first";
  else next.required = !!row?.required;
  return next;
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
  const forms = normalizeForms(next);
  next.forms = {
    active: kinds.includes(body?.forms?.active)
      ? body.forms.active
      : kinds.includes(next.forms.active)
        ? next.forms.active
        : "lead",
    lead: cleanForm("lead", forms.lead, blankForm("lead")),
    quote: cleanForm("quote", forms.quote, blankForm("quote")),
  };
  next.form = snapshot(next.forms);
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
    "formType",
  ]) {
    const col = clean(next.sheet.mapping?.[key], 2).toUpperCase();
    mapping[key] = columns.includes(col) ? col : defaults(site).sheet.mapping[key];
  }
  next.sheet.mapping = mapping;
  check(next.bot && next.greeting && next.systemPrompt && next.priceMessage, "Check the chatbot name, greeting, prompt and price message.");
  for (const kind of kinds) {
    const form = next.forms[kind];
    check(form.fields.length && form.fields.every((f) => f.label), "Add at least one " + kind + " form field with a label.");
    check(
      form.fields.every((f) => f.type !== "dropdown" || f.options.length),
      "Add dropdown options for every dropdown field.",
    );
    check(
      form.fields.some((f) => f.id === "name" || /name/i.test(f.label)) &&
        form.fields.some((f) => f.id === "phone" || f.type === "phone") &&
        form.fields.some((f) => f.id === "email" || f.type === "email"),
      "Keep name, phone and email fields on the " + kind + " form.",
    );
  }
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
  const form = activeForm(settings);
  return {
    bot: settings.bot,
    greeting: settings.greeting,
    priceMessage: settings.priceMessage,
    thanksMessage: settings.thanksMessage,
    endMessage: settings.endMessage,
    tagsEnabled: settings.tagsEnabled,
    tags: settings.tags,
    poweredBy: settings.poweredBy,
    forms: settings.forms,
    formKind: form.kind,
    form,
    navy: site.navy,
    accent: site.accent,
    avatar: site.avatar,
    logo: site.logo || "",
    name: site.name,
    domain: site.domain,
    id: site.id,
  };
}
