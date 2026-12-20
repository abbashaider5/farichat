export const GREETING =
  "Hi, I am Fari from MF Conveyor. How can I help you today?";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};
