import {
  widget,
  clean,
  check,
  fail,
  record,
  sheet,
  limit,
} from "../../lib/server";
import { validContact } from "../../lib/quote";
export default async function lead(req, res) {
  try {
    const s = await widget(req, res);
    limit(req, "lead", 6);
    const b = req.body,
      name = clean(b.name, 120),
      phone = clean(b.phone, 30),
      email = clean(b.email, 160);
    check(
      validContact(name, phone, email),
      "Please check your contact details.",
    );
    const url = sheet(s);
    let delivery = url ? "Failed" : "Dashboard";
    if (url)
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(13000),
          body: JSON.stringify({
            name,
            phone,
            email,
            source: s.bot,
            website: s.domain,
            product_name: "",
            requirement: "Quote request",
          }),
        });
        if (r.ok && (await r.json()).success === true) delivery = "Sheets";
      } catch {}
    await record(s.id, {
      type: "lead",
      name,
      phone,
      email,
      delivery,
      session: clean(b.session, 55),
    });
    res.json({ ok: true });
  } catch (e) {
    fail(e, res);
  }
}
