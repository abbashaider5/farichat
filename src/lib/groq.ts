import type { ChatMessage } from "./chat";

import { provider } from "./provider";
const AVAILABLE = "openai/gpt-oss-120b";

export async function complete(
  system: string,
  messages: ChatMessage[],
  json = false,
) {
  const { key, model: preferred, temperature } = await provider();
  if (!key) throw new Error("GROQ_API_KEY is missing.");

  const first = await call(key, preferred, system, messages, json, temperature);
  if (first.ok) return first.text;
  if (preferred !== AVAILABLE && first.status === 404) {
    const second = await call(
      key,
      AVAILABLE,
      system,
      messages,
      json,
      temperature,
    );
    if (second.ok) return second.text;
    throw new Error(second.error);
  }
  throw new Error(first.error);
}

export async function* streamComplete(
  system: string,
  messages: ChatMessage[],
) {
  const { key, model: preferred, temperature } = await provider();
  if (!key) throw new Error("GROQ_API_KEY is missing.");
  const first = await openStream(key, preferred, system, messages, temperature);
  const response =
    first.ok || preferred === AVAILABLE || first.status !== 404
      ? first
      : await openStream(key, AVAILABLE, system, messages, temperature);
  if (!response.ok || !response.body)
    throw new Error(response.error || "Groq request failed.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const text = line.trim();
      if (!text.startsWith("data:")) continue;
      const data = text.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const token = JSON.parse(data).choices?.[0]?.delta?.content;
        if (token) yield token as string;
      } catch {}
    }
  }
}

async function openStream(
  key: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  temperature: number,
) {
  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: 700,
        stream: true,
        messages: [{ role: "system", content: system }, ...messages],
      }),
    },
  );
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    return {
      ok: false as const,
      status: response.status,
      error: body?.error?.message || "Groq request failed.",
      body: null,
    };
  }
  return { ok: true as const, status: 200, error: "", body: response.body };
}

async function call(
  key: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  json: boolean,
  temperature: number,
) {
  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: json ? 0.2 : temperature,
        max_tokens: json ? 2200 : 900,
        response_format: json ? { type: "json_object" } : undefined,
        messages: [{ role: "system", content: system }, ...messages],
      }),
    },
  );
  const body = await response.json();
  if (!response.ok) {
    return {
      ok: false as const,
      status: response.status,
      error: body?.error?.message || "Groq request failed.",
      text: "",
    };
  }
  return {
    ok: true as const,
    status: 200,
    error: "",
    text: body.choices?.[0]?.message?.content?.trim() || "",
  };
}
