import {
  widget,
  clean,
  check,
  fail,
  record,
  limit,
} from "../../lib/server";
import { validContact } from "../../lib/quote";
import { loadSettings, activeForm } from "../../lib/settings";
import { deliverLead } from "../../lib/sheets";
import { extractLead } from "../../lib/extract-lead";
import { sessionLead, markLead } from "../../lib/leadstore";

function values(fields, body) {
  const data = {};
  for (const field of fields) {
    data[field.id] = clean(body[field.id] ?? body.fields?.[field.id], 400);
    if (field.required) check(data[field.id], "Please complete " + field.label + ".");
    if (field.type === "email" && data[field.id])
      check(
        /^[^\s@=+\-][^\s@]*@[^\s@]+\.[^\s@]{2,}$/.test(data[field.id]),
        "Please enter a valid email address.",
      );
    if (field.type === "phone" && data[field.id])
      check(
        /^\+?[1-9]\d{7,14}$/.test(data[field.id].replace(/[\s()-]/g, "")),
        "Please enter a valid phone number.",
      );
    if (field.type === "dropdown" && data[field.id])
      check(field.options.includes(data[field.id]), "Choose a valid option.");
  }
  return data;
}

function pick(fields, data, type, ids) {
  const byId = ids.map((id) => data[id]).find(Boolean);
  if (byId) return byId;
  const field = fields.find((row) => row.type === type);
  return field ? data[field.id] || "" : "";
}

export default async function lead(req, res) {
  try {
    const s = await widget(req, res);
    limit(req, "lead", 8);
    const b = req.body || {},
      session = clean(b.session, 55),
      settings = await loadSettings(s),
      existing = await sessionLead(s.id, session);
    const active = activeForm(settings);
    const formType = active.kind === "quote" ? "Quote Form" : "Lead Form";
    if (b.mode === "extract") {
      if (existing?.delivered) return res.json({ ok: true, duplicate: true });
      check(Array.isArray(b.messages), "Chat history required.");
      const extracted = await extractLead(
        b.messages.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: clean(m.content, 1200),
        })),
      );
      if (!extracted) return res.json({ ok: true, empty: true });
      const delivery = await deliverLead(s, settings, {
        ...extracted,
        source: "Auto Extracted from Chat",
        formType: "Auto Extracted from Chat",
        session,
        datetime: new Date().toISOString(),
      });
      await markLead(s.id, session, { ...extracted, delivery, delivered: true });
      await record(s.id, {
        type: "lead",
        name: extracted.name,
        phone: extracted.phone,
        email: extracted.email,
        delivery,
        session,
        source: "Auto Extracted from Chat",
      });
      return res.json({ ok: true, lead: extracted, delivery });
    }
    if (
      existing?.delivered &&
      (existing.formType === formType ||
        existing.source === formType ||
        existing.source === "Form")
    )
      return res.json({ ok: true, duplicate: true, lead: existing });
    const fields = active.fields || [];
    const data = fields.length
      ? values(fields, b)
      : {
          name: clean(b.name, 120),
          phone: clean(b.phone, 30),
          email: clean(b.email, 160),
        };
    if (!fields.length)
      check(
        validContact(data.name, data.phone, data.email),
        "Please check your contact details.",
      );
    const name = pick(fields, data, "text", ["name"]) || data.name || "";
    const phone = pick(fields, data, "phone", ["phone"]) || data.phone || "";
    const email = pick(fields, data, "email", ["email"]) || data.email || "";
    if (name && phone && email)
      check(
        validContact(name, phone, email),
        "Please check your contact details.",
      );
    const extras = fields
      .filter((field) => !["name", "phone", "email", "requirement"].includes(field.id))
      .map((field) => field.label + ": " + (data[field.id] || ""))
      .filter((row) => !row.endsWith(": "))
      .join("; ");
    const lead = {
      name,
      phone,
      email,
      requirement:
        data.requirement ||
        clean(b.requirement, 400) ||
        extras ||
        (active.kind === "quote" ? "Quote request" : "Lead form"),
      summary:
        formType +
        " submitted in chat." +
        (extras ? " " + extras : ""),
      source: formType,
      formType,
      session,
      datetime: new Date().toISOString(),
    };
    const delivery = await deliverLead(s, settings, lead);
    await markLead(s.id, session, {
      ...lead,
      ...data,
      delivery,
      delivered: true,
    });
    await record(s.id, {
      type: "lead",
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      delivery,
      session,
      source: formType,
    });
    res.json({ ok: true, lead: { ...data, ...lead }, delivery });
  } catch (e) {
    fail(e, res);
  }
}
