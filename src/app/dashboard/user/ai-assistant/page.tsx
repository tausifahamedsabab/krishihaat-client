"use client";

import { Bot, Send, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const SUGGESTIONS = [
  "Ask about seasonal mangoes",
  "Which districts do you deliver to?",
  "How should I store fresh lychees?",
] as const;

/**
 * AI assistant UI (Stitch buyer dashboard screen).
 * The Gemini-backed endpoint (`POST /api/ai/chat`, server-side only) is
 * implemented in the AI milestone; until then this screen deliberately
 * shows an unavailable state instead of simulating responses. No messages
 * are sent anywhere from this page yet.
 */
export default function AiAssistantPage() {
  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">
        AI Assistant
      </p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        KrishiHaat Assistant
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Ask about seasonal mangoes, delivery districts, or storage.
      </p>

      <Card className="mt-8">
        <CardContent className="py-6">
          <div className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="max-w-xl rounded-md rounded-tl-sm bg-sage/70 px-4 py-3 text-body-md text-on-surface">
              <p className="flex items-center gap-1.5 font-semibold text-primary-deep">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                The AI assistant isn’t available yet
              </p>
              <p className="mt-1 text-on-surface-muted">
                This assistant will be connected to KrishiHaat’s server-side AI
                in a later milestone. Nothing you type here is sent or stored
                yet — please browse harvests or check your orders meanwhile.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" aria-label="Example questions">
            {SUGGESTIONS.map((suggestion) => (
              <Button key={suggestion} type="button" variant="outline" size="sm" disabled>
                {suggestion}
              </Button>
            ))}
          </div>

          <form
            className="mt-6 flex gap-2"
            onSubmit={(event) => event.preventDefault()}
            aria-label="Ask the AI assistant (currently unavailable)"
          >
            <Input
              type="text"
              disabled
              placeholder="Ask about seasonal mangoes, delivery districts, or storage…"
              aria-label="Ask the AI assistant"
            />
            <Button type="submit" disabled aria-label="Send message">
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
          <p className="mt-2 text-label-sm text-on-surface-muted">
            Send is disabled until the server-side AI endpoint is implemented.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
