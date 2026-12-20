import { complete } from "./groq";
import { clean } from "./server";

export async function extractLead(messages) {
  const transcript = messages
    .slice(-30)
    .map((m) => (m.role === "assistant" ? "Fari: " : "Visitor: ") + m.content)
    .join("\n")
    .slice(0, 6000);
  if (!transcript.trim()) return null;
  try {
    const answer = await complete(
      'Extract visitor lead details from the chat. Return one JSON object with keys name, phone, email, requirement, summary. Use empty strings when a value was not clearly given. Do not invent contact details. Summary must be one short English sentence.',
      [{ role: "user", content: transcript }],
      true,
    );
    const data = JSON.parse(
      answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1),
    );
    const lead = {
      name: clean(data.name, 120),
      phone: clean(data.phone, 30),
      email: clean(data.email, 160),
      requirement: clean(data.requirement, 400),
      summary: clean(data.summary, 400),
    };
    if (!lead.phone && !lead.email && !lead.name) return null;
    return lead;
  } catch {
    return null;
  }
}
