import {
  admin,
  site,
  allowed,
  limit,
  issue,
  clean,
  check,
  fail,
} from "../../lib/server";
import { markSeen } from "../../lib/install";
import { loadSettings, publicSettings } from "../../lib/settings";
import { loadBranding } from "../../lib/branding";
export default async function start(req, res) {
  try {
    limit(req, "start", 40);
    const s = await site(clean(req.query.id)),
      origin = req.headers.origin;
    const preview =
      (await admin(req)) && origin && new URL(origin).host === req.headers.host;
    check(
      req.method === "POST" && (preview || (s.active && allowed(s, origin))),
      "Domain not allowed",
      403,
    );
    if (!preview) markSeen(s.id, origin).catch(() => {});
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Cache-Control", "no-store");
    res.json({
      token: issue("widget:" + s.id + ":", 4),
      settings: {
        ...publicSettings(s, await loadSettings(s)),
        poweredBy: await loadBranding(),
      },
    });
  } catch (e) {
    fail(e, res);
  }
}
