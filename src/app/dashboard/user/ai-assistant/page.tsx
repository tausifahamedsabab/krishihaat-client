"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Bot, Send, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { RetryCountdown } from "@/components/ui/retry-countdown";
import { useAuth } from "@/components/providers/auth-provider";
import { AiApiError, askAssistant, type AiChatMessage } from "@/lib/api/ai";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Ask about seasonal mangoes",
  "Which districts do you deliver to?",
  "How should I store fresh lychees?",
] as const;

const MAX_HISTORY_ITEMS = 10;

export default function AiAssistantPage() {
  const { token, refreshToken } = useAuth();
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      role: "assistant",
      text: "Assalamu alaikum! I can help with seasonal harvests, delivery districts and storage tips. Ask me anything about open batches.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | undefined>(undefined);
  const [countdownActive, setCountdownActive] = useState(false);

  useEffect(() => {
    setCountdownActive(typeof retryAfterSeconds === "number" && retryAfterSeconds > 0);
  }, [retryAfterSeconds]);

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || sending || countdownActive) return;

    const accessToken = token ?? (await refreshToken());
    if (!accessToken) {
      setError("Please sign in again to use the assistant.");
      return;
    }

    const history = messages.slice(-MAX_HISTORY_ITEMS);
    setMessages((current) => [...current, { role: "user", text: message }]);
    setDraft("");
    setSending(true);
    setError(null);
    setRetryAfterSeconds(undefined);

    try {
      const reply = await askAssistant(accessToken, message, history);
      setMessages((current) => [...current, { role: "assistant", text: reply }]);
    } catch (sendError) {
      if (sendError instanceof AiApiError && sendError.status === 401) {
        const freshToken = await refreshToken();
        if (freshToken) {
          try {
            const reply = await askAssistant(freshToken, message, history);
            setMessages((current) => [...current, { role: "assistant", text: reply }]);
            return;
          } catch (retryError) {
            if (retryError instanceof AiApiError) {
              setError(retryError.message);
              setRetryAfterSeconds(retryError.retryAfterSeconds);
            } else {
              setError("The assistant could not answer right now.");
            }
            return;
          }
        }
      }
      if (sendError instanceof AiApiError) {
        setError(sendError.message);
        setRetryAfterSeconds(sendError.retryAfterSeconds);
      } else {
        setError("The assistant could not answer right now.");
      }
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">
        AI Assistant
      </p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        KrishiHaat Assistant
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Ask about seasonal mangoes, delivery districts, or storage. Answers use
        live harvest data — and will say so when something isn’t available.
      </p>

      <Card className="mt-8">
        <CardContent className="py-6">
          <div className="space-y-4" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={cn("flex gap-3", message.role === "user" && "flex-row-reverse")}
              >
                {message.role === "assistant" ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                  </span>
                ) : null}
                <div
                  className={cn(
                    "max-w-xl rounded-md px-4 py-3 text-body-md",
                    message.role === "assistant"
                      ? "rounded-tl-sm bg-sage/70 text-on-surface"
                      : "rounded-tr-sm bg-primary text-white",
                  )}
                >
                  <p className="whitespace-pre-line">{message.text}</p>
                </div>
              </div>
            ))}
            {sending ? (
              <p className="flex items-center gap-2 text-label-md text-on-surface-muted" role="status">
                <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
                Assistant is thinking…
              </p>
            ) : null}
          </div>

          {error ? (
            <div className="mt-5 space-y-3">
              <FormAlert variant="error" title="Assistant unavailable" description={error} />
              {typeof retryAfterSeconds === "number" && retryAfterSeconds > 0 ? (
                <div className="flex items-center gap-3">
                  <RetryCountdown seconds={retryAfterSeconds} onElapsed={() => setCountdownActive(false)} />
                  <p className="text-body-sm text-on-surface-muted">You can send another message when the timer ends.</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2" aria-label="Example questions">
            {SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                variant="outline"
                size="sm"
                disabled={sending || countdownActive}
                onClick={() => void sendMessage(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex gap-2" aria-label="Ask the AI assistant">
            <Input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={1000}
              placeholder="Ask about seasonal mangoes, delivery districts, or storage…"
              aria-label="Ask the AI assistant"
              disabled={sending}
            />
            <Button type="submit" loading={sending} disabled={!draft.trim() || countdownActive}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
