import { sources, read } from "./server";
import { embedTexts } from "./embeddings";

const cache = new Map();
const wait = 60000;

export function forgetKnowledge(id) {
  cache.delete(id);
}

async function pack(id) {
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < wait) return hit;
  const docs = await sources(id);
  const rows = (
    await Promise.all(
      docs.map((d) => read("sites/" + id + "/data/" + d.id + ".json")),
    )
  ).flat();
  const next = { at: Date.now(), docs, rows };
  cache.set(id, next);
  return next;
}

export async function searchKnowledge(id, query) {
  const { rows } = await pack(id);
  if (!rows.length) return [];
  const [v] = await embedTexts([query]);
  const words = [
    ...new Set(
      query
        .toLowerCase()
        .split(/\W+/)
        .filter((t) => t.length > 3),
    ),
  ];
  return rows
    .map((r) => {
      const vector = new Int8Array(Buffer.from(r.vector, "base64"));
      let score = 0;
      for (let i = 0; i < v.length; i++) score += (v[i] * vector[i]) / 512;
      for (const w of words) if (r.text.toLowerCase().includes(w)) score += 0.045;
      return { ...r, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
