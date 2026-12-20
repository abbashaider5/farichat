import { configure } from "../../lib/provider";
import { installStatus } from "../../lib/install";
import { loadSettings, saveSettings } from "../../lib/settings";
import { deliverLead, sheetUrl } from "../../lib/sheets";
import { forgetKnowledge } from "../../lib/knowledge";
import { checkPassword, changePassword } from "../../lib/auth";
import { loadBranding, saveBranding } from "../../lib/branding";
import {
  guard,
  check,
  fail,
  save,
  sites,
  site,
  sources,
  view,
  events,
  del,
  issueAdmin,
  equal,
  limit,
  valid,
  clean,
} from "../../lib/server";
export default async function handler(req, res) {
  try {
    const b = req.body || {},
      a = b.action;
    if (a === "login") {
      limit(req, "login", 8);
      check(
        req.method === "POST" &&
          req.headers["content-type"]?.startsWith("application/json") &&
          (await checkPassword(clean(b.password))),
        "Invalid password",
        401,
      );
      res.setHeader(
        "Set-Cookie",
        "fari_admin=" +
          (await issueAdmin()) +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200" +
          (process.env.VERCEL ? "; Secure" : ""),
      );
      return res.json({ ok: true });
    }
    await guard(req, res);
    if (a === "logout") {
      res.setHeader("Set-Cookie", "fari_admin=; HttpOnly; Path=/; Max-Age=0");
      return res.json({ ok: true });
    }
    if (["provider", "saveProvider", "resetProvider"].includes(a))
      return res.json(await configure(b));
    if (a === "branding") return res.json(await loadBranding());
    if (a === "saveBranding") return res.json(await saveBranding(b));
    if (a === "changePassword") {
      limit(req, "password", 6);
      await changePassword(b.current, b.next, b.confirm);
      res.setHeader(
        "Set-Cookie",
        "fari_admin=" +
          (await issueAdmin()) +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200" +
          (process.env.VERCEL ? "; Secure" : ""),
      );
      return res.json({ ok: true });
    }
    const all = await sites();
    if (a === "list") return res.json({ sites: all.map(view) });
    if (a === "installs")
      return res.json({
        rows: await Promise.all(all.map((s) => installStatus(s))),
      });
    const id = clean(b.id);
    check(
      valid(id),
      "Use a lowercase website ID with letters, numbers and hyphens.",
    );
    if (a === "save") {
      const old = all.find((s) => s.id === id);
      check(b.create ? !old : !!old, "Website ID unavailable");
      const domain = clean(b.domain)
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .replace(/\/$/, "");
      check(
        /^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/.test(domain) &&
          !all.some((s) => s.domain === domain && s.id !== id),
        "Enter a unique website domain.",
      );
      const item = {
        id,
        domain,
        name: clean(b.name, 80),
        bot: clean(b.bot, 40),
        instructions: clean(b.instructions, 4000),
        greeting: clean(b.greeting, 400),
        active: !!b.active,
        navy: clean(b.navy),
        accent: clean(b.accent),
        logo: b.logo ?? old?.logo ?? "",
        avatar: clean(b.avatar, 500),
        sheet: b.sheet === null ? "" : clean(b.sheet, 500) || old?.sheet || "",
      };
      check(
        item.name &&
          item.bot &&
          item.greeting &&
          [item.navy, item.accent].every((c) => /^#[a-f0-9]{6}$/i.test(c)),
        "Check the name, greeting and colors.",
      );
      check(
        typeof item.logo === "string" &&
          item.logo.length <= 48000 &&
          (!item.logo ||
            /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(item.logo)),
        "Upload a smaller client logo.",
      );
      check(
        !item.avatar || /^https:\/\/[^ \n]+$/.test(item.avatar),
        "Use an HTTPS avatar URL.",
      );
      check(
        !item.sheet ||
          /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(
            item.sheet,
          ),
        "Invalid Apps Script URL",
      );
      await save(
        "platform/sites.json",
        old ? all.map((s) => (s.id === id ? item : s)) : [...all, item],
      );
      return res.json({ site: view(item) });
    }
    const client = await site(id);
    if (a === "chatbot") {
      const settings = await loadSettings(client);
      if (!settings.sheet.url) settings.sheet.url = sheetUrl(client, settings);
      return res.json({ settings });
    }
    if (a === "saveChatbot") {
      const settings = await saveSettings(client, b.settings || b);
      if (settings.bot !== client.bot || settings.greeting !== client.greeting) {
        const next = all.map((row) =>
          row.id === id
            ? { ...row, bot: settings.bot, greeting: settings.greeting }
            : row,
        );
        await save("platform/sites.json", next);
      }
      return res.json({ settings });
    }
    if (a === "testSheet") {
      limit(req, "sheet", 6);
      const settings = await loadSettings(client);
      const delivery = await deliverLead(client, settings, {
        name: "FariChat Test",
        phone: "9999999999",
        email: "test@farichat.com",
        requirement: "Test connection",
        summary: "Admin test row from FariChat.",
        source: "Lead Form",
        formType: "Lead Form",
        session: "test-" + Date.now(),
        datetime: new Date().toISOString(),
        test: true,
      });
      check(delivery === "Sheets", "Could not write a test row. Check the Apps Script URL and deployment.", 400);
      return res.json({ ok: true, delivery });
    }
    if (a === "install") {
      if (b.check) limit(req, "install", 8);
      return res.json(await installStatus(client, b.check === true));
    }
    if (a === "events")
      return res.json(await events(id, clean(b.cursor, 1000) || undefined));
    const docs = await sources(id);
    if (a === "remove") {
      check(
        docs.some((d) => d.id === b.source),
        "Unknown source",
      );
      await save(
        "sites/" + id + "/sources.json",
        docs.filter((d) => d.id !== b.source),
      );
      await del("sites/" + id + "/data/" + b.source + ".json");
      forgetKnowledge(id);
      return res.json({ ok: true });
    }
    return res.json({ site: view(client), sources: docs });
  } catch (e) {
    fail(e, res);
  }
}
