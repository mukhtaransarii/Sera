import { groqStream } from "@/server/ai/groq"

const LLM = "groq"  // swap this to change provider globally

export const streamAI = async (
  message: string,
  history: { role: string; content: string }[],
  systemPrompt: string,
  model: string,
  apiKey: string
): Promise<Response> => {
  switch (LLM) {
    case "groq":   return groqStream(message, history, systemPrompt, model, apiKey)
    // case "gemini": return geminiStream(message, history, systemPrompt, model, apiKey)
    // case "openai": return openaiStream(message, history, systemPrompt, model, apiKey)
    default:       return groqStream(message, history, systemPrompt, model, apiKey)
  }
}
