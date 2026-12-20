import { sheet as legacySheet } from "./server";

export function sheetUrl(site, settings) {
  return settings?.sheet?.url || legacySheet(site) || "";
}

function sheetId(value) {
  const raw = String(value || "");
  const match = raw.match(/\/spreadsheets\/d\/([\w-]+)/);
  return match ? match[1] : raw.replace(/\/.*$/, "");
}

function cell(value) {
  const text = String(value || "");
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

export async function deliverLead(site, settings, lead) {
  const url = sheetUrl(site, settings);
  if (!url) return "Dashboard";
  const mapping = settings?.sheet?.mapping || {};
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(13000),
      body: JSON.stringify({
        name: cell(lead.name),
        phone: cell(lead.phone),
        email: cell(lead.email),
        requirement: cell(lead.requirement || "Quote request"),
        product_name: cell(lead.requirement),
        source: cell(lead.source || lead.formType || "Form"),
        formType: cell(lead.formType || lead.source || "Form"),
        website: site.domain,
        bot: site.bot,
        datetime: lead.datetime || new Date().toISOString(),
        summary: cell(lead.summary),
        session: cell(lead.session),
        sheetId: sheetId(settings?.sheet?.sheetId),
        tab: settings?.sheet?.tab || "Leads",
        mapping,
        test: !!lead.test,
      }),
    });
    if (r.ok && (await r.json()).success === true) return "Sheets";
  } catch {}
  return "Failed";
}
