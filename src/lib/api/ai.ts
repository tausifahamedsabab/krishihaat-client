import { ApiRequestError, requestJson } from "@/lib/api/http";

export interface AiChatMessage {
  role: "user" | "assistant";
  text: string;
}

export class AiApiError extends ApiRequestError {
  constructor(message: string, status = 0, code?: string, retryAfterSeconds?: number) {
    super(message, { status, code, retryAfterSeconds });
    this.name = "AiApiError";
  }
}

export async function askAssistant(
  token: string,
  message: string,
  history: AiChatMessage[],
): Promise<string> {
  try {
    const payload = await requestJson<{ data?: { reply?: string } }>("/api/ai/chat", {
      method: "POST",
      token,
      body: JSON.stringify({ message, history }),
    });
    const reply = payload?.data?.reply;
    if (typeof reply !== "string" || !reply.trim()) {
      throw new AiApiError("The AI assistant could not answer right now.", 500);
    }
    return reply;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw new AiApiError(error.message, error.status, error.code, error.retryAfterSeconds);
    }
    throw error;
  }
}
