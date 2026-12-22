export interface AiChatMessage {
  role: "user" | "assistant";
  text: string;
}

export class AiApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AiApiError";
    this.status = status;
  }
}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

export async function askAssistant(
  token: string,
  message: string,
  history: AiChatMessage[],
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/ai/chat`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message, history }),
    });
  } catch {
    throw new AiApiError(0, "Could not reach the AI assistant. Please try again later.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: { reply?: string } }
    | null;

  if (!response.ok || !payload?.success || !payload.data?.reply) {
    throw new AiApiError(
      response.status,
      payload?.message ?? "The AI assistant could not answer right now.",
    );
  }

  return payload.data.reply;
}
