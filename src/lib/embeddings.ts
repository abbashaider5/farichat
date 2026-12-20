const LOCAL_MODEL = "Xenova/jina-embeddings-v2-base-en";

type Extractor = (
  texts: string[],
  options: { pooling: "mean"; normalize: boolean },
) => Promise<{ tolist: () => number[][] }>;

let localExtractor: Promise<Extractor> | null = null;

export async function embedTexts(input: string[]) {
  return embedLocally(input);
}

async function embedLocally(input: string[]) {
  if (!localExtractor) {
    localExtractor = (async () => {
      const { pipeline, env } = await import("@huggingface/transformers");
      const { join } = await import("path");
      env.localModelPath = join(process.cwd(), "models");
      env.allowLocalModels = true;
      env.allowRemoteModels = false;
      return pipeline("feature-extraction", LOCAL_MODEL, {
        dtype: "q8",
      }) as Promise<Extractor>;
    })();
  }
  const extractor = await localExtractor;
  const output = await extractor(input, { pooling: "mean", normalize: true });
  const rows = output.tolist();
  if (!rows.length || rows[0].length !== 768) {
    throw new Error("Local embedding did not return 768 dimensions.");
  }
  return rows;
}

export function productFacts(product: {
  name: string;
  category?: string | null;
  price?: string | null;
  specs?: string | null;
  description?: string | null;
  features?: string[] | null;
  applications?: string[] | null;
}) {
  const head = `Product: ${product.name}. Category: ${product.category || "Conveyor"}. Price: ${product.price || "On Quote"}.`;
  const body = [
    product.specs ? `Specifications: ${product.specs}` : "",
    product.description ? `Description: ${product.description}` : "",
    product.features?.length ? `Features: ${product.features.join("; ")}.` : "",
    product.applications?.length
      ? `Applications: ${product.applications.join(", ")}.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const words = body.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = head;
  for (const word of words) {
    const next = current + " " + word;
    if (next.length <= 500) current = next;
    else {
      chunks.push(current);
      current = (head + " " + word).slice(0, 500);
    }
  }
  if (current.trim().length > head.length) chunks.push(current.trim());
  return chunks.length ? chunks : [head];
}
