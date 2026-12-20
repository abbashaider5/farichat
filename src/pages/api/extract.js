import { guard, check, fail, site, clean, allowed } from "../../lib/server";
import { lookup } from "node:dns/promises";
import ipaddr from "ipaddr.js";
import https from "node:https";
import { load } from "cheerio";
export const config = {
  maxDuration: 60,
  api: { bodyParser: { sizeLimit: "4mb" } },
};
async function fetchPage(client, url, remaining = 3) {
  const u = new URL(url);
  check(
    allowed(client, u.origin) && !u.username && !u.password && remaining >= 0,
    "Use an HTTPS page on the registered domain.",
  );
  const { address } = await lookup(u.hostname, { family: 4 });
  check(ipaddr.parse(address).range() === "unicast", "Public pages only.");
  const response = await new Promise((resolve, reject) => {
    const request = https.get(
      u,
      {
        family: 4,
        lookup: (_, opts, cb) => cb(null, address, 4),
        headers: { "User-Agent": "FariAI-Training/1.0" },
        signal: AbortSignal.timeout(10000),
      },
      resolve,
    );
    request.on("error", reject);
  });
  if (response.statusCode >= 300 && response.statusCode < 400) {
    response.resume();
    return fetchPage(
      client,
      new URL(response.headers.location, u).href,
      remaining - 1,
    );
  }
  check(
    response.statusCode === 200 &&
      response.headers["content-type"]?.includes("text/html"),
    "Could not read an HTML page.",
  );
  const parts = [];
  let size = 0;
  for await (const chunk of response) {
    size += chunk.length;
    check(size < 2500000, "Page too large");
    parts.push(chunk);
  }
  const $ = load(Buffer.concat(parts).toString());
  $("script,style,nav,footer,header,noscript,svg").remove();
  return ($("main").length ? $("main") : $("body")).text().replace(/\s+/g, " ");
}
export default async function extract(req, res) {
  try {
    await guard(req, res);
    const b = req.body,
      s = await site(clean(b.id));
    let text = "";
    if (b.url) text = await fetchPage(s, b.url);
    else {
      const buffer = Buffer.from(clean(b.data, 4000000), "base64");
      check(buffer.length <= 2800000, "File must be under 2.8 MB");
      const ext = clean(b.name).split(".").pop().toLowerCase();
      if (ext === "docx") {
        const m = await import("mammoth");
        text = (await m.extractRawText({ buffer })).value;
      } else if (ext === "xlsx") {
        const { default: Excel } = await import("exceljs");
        const book = new Excel.Workbook();
        await book.xlsx.load(buffer);
        book.eachSheet((sh) =>
          sh.eachRow((row) => {
            if (text.length < 60001)
              text +=
                row.values
                  .slice(1)
                  .map((v) => v?.result ?? v?.text ?? v)
                  .join(" | ") + "\n";
          }),
        );
      } else if (ext === "pdf") {
        const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
        const doc = await pdf.getDocument({
          data: new Uint8Array(buffer),
          isEvalSupported: false,
          useSystemFonts: true,
        }).promise;
        for (let i = 1; i <= doc.numPages && text.length < 60001; i++) {
          const page = await doc.getPage(i);
          text +=
            (await page.getTextContent()).items
              .map((item) => item.str)
              .join(" ") + "\n";
        }
        await doc.destroy();
      } else if (["txt", "csv", "md"].includes(ext)) text = buffer.toString();
    }
    check(text.trim(), "No readable text. Use a text-based document.");
    res.json({
      text: text.trim().slice(0, 60000),
      truncated: text.length > 60000,
    });
  } catch (e) {
    fail(e, res);
  }
}
