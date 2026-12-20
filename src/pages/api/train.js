import {
  check,
  guard,
  site,
  save,
  sources,
  clean,
  fail,
  randomUUID,
} from "../../lib/server";
import { forgetKnowledge } from "../../lib/knowledge";
import { embedTexts } from "../../lib/embeddings";
export const config = {
  maxDuration: 60,
  api: { bodyParser: { sizeLimit: "1mb" } },
};
export default async function train(req, res) {
  try {
    await guard(req, res);
    const { id } = await site(clean(req.body.id));
    const text = clean(req.body.text, 60001),
      name = clean(req.body.name, 120);
    check(
      name && text && text.length <= 60000,
      "Give your source a name and up to 60,000 characters.",
    );
    const chunks = [];
    for (let start = 0; start < text.length; start += 680) {
      const part = text.slice(start, start + 780).trim();
      if (part) chunks.push(part);
      if (start + 780 >= text.length) break;
    }
    const rows = [];
    for (let i = 0; i < chunks.length; i += 5) {
      const group = chunks.slice(i, i + 5);
      const vs = await embedTexts(group);
      group.forEach((text, j) =>
        rows.push({
          title: name,
          text,
          vector: Buffer.from(
            Int8Array.from(vs[j], (n) =>
              Math.max(-127, Math.min(127, Math.round(n * 512))),
            ),
          ).toString("base64"),
        }),
      );
    }
    const docs = await sources(id);
    check(docs.length < 50, "Remove an old source first.");
    const doc = {
      id: randomUUID(),
      name,
      count: rows.length,
      created: new Date().toISOString(),
    };
    await save("sites/" + id + "/data/" + doc.id + ".json", rows);
    await save("sites/" + id + "/sources.json", [doc, ...docs]);
    forgetKnowledge(id);
    res.json({ doc });
  } catch (e) {
    fail(e, res);
  }
}
