import { createWriteStream } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const ROOT = join(process.cwd(), "models", "Xenova", "jina-embeddings-v2-base-en");
const BASE = "https://huggingface.co/Xenova/jina-embeddings-v2-base-en/resolve/main";
const FILES = [
  ["config.json", 0],
  ["tokenizer.json", 0],
  ["tokenizer_config.json", 0],
  ["special_tokens_map.json", 0],
  ["onnx/model_quantized.onnx", 138050625],
];

for (const [rel, expected] of FILES) {
  const dest = join(ROOT, rel);
  try {
    const info = await stat(dest);
    if (expected ? info.size === expected : info.size > 0) continue;
  } catch {
    // Download when the file is missing.
  }
  await mkdir(dirname(dest), { recursive: true });
  const response = await fetch(`${BASE}/${rel}`, {
    headers: { "User-Agent": "mfconveyor-build" },
  });
  if (!response.ok || !response.body) {
    throw new Error(`Could not download the embedding model (${rel}, ${response.status}).`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(dest));
  if (expected) {
    const info = await stat(dest);
    if (info.size !== expected) {
      throw new Error(`Embedding model file ${rel} is the wrong size.`);
    }
  }
}

console.log("Local embedding model is ready.");
