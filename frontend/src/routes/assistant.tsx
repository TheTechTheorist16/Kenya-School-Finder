import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Bot, RotateCcw, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownMessage } from "@/components/Assistant/MarkdownMessage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const raw = search["q"];
    if (typeof raw !== "string") return {};
    const trimmed = raw.trim().slice(0, 4000);
    return trimmed ? { q: trimmed } : {};
  },
  head: () => ({
    meta: [
      { title: "AI School Guide — Kenya School Finder" },
      {
        name: "description",
        content:
          "Ask the Kenya School Finder AI guide about senior schools, pathways, tracks and subject combinations.",
      },
      { property: "og:title", content: "AI School Guide — Kenya School Finder" },
      {
        property: "og:description",
        content: "Ask the school guide about Kenyan schools, pathways and subject combinations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

type ChatSession = { id: string; token: string };
type ChatMessage = { role: "user" | "assistant"; text: string };

const SUGGESTIONS = [
  "How do I choose a senior school pathway?",
  "Find girls boarding schools in Nairobi",
  "What subject combinations are available in STEM?",
];

const AI_API_BASE = "/api/ai";
const AI_UNAVAILABLE_MESSAGE = "The AI Guide is temporarily unavailable. Please try again shortly.";

async function requestAssistantReply(
  message: string,
  session: ChatSession | null,
): Promise<{ text: string; session: ChatSession }> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session) headers["X-Session-Token"] = session.token;

  const body: { message: string; session_id?: string } = { message };
  if (session) body.session_id = session.id;

  let response: Response;
  try {
    response = await fetch(`${AI_API_BASE}/chat`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(180_000),
    });
  } catch (requestError) {
    console.error("[AI Guide] Chat request could not reach the same-origin API route.", {
      cause: requestError instanceof Error ? requestError.name : "unknown",
    });
    throw new Error(AI_UNAVAILABLE_MESSAGE);
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("[AI Guide] Chat request returned an error response.", { status: response.status });
    throw new Error(AI_UNAVAILABLE_MESSAGE);
  }

  if (!payload?.session_id || typeof payload.response !== "string") {
    console.error("[AI Guide] Chat response did not match the expected response shape.");
    throw new Error(AI_UNAVAILABLE_MESSAGE);
  }

  const token = session?.token ?? payload.session_token;
  if (typeof token !== "string" || !token) {
    console.error("[AI Guide] Chat response did not include a session token.");
    throw new Error("The AI Guide couldn't start this chat. Please try again.");
  }

  return { text: payload.response, session: { id: payload.session_id, token } };
}

async function deleteAssistantSession(session: ChatSession | null) {
  if (!session) return;
  try {
    const response = await fetch(`${AI_API_BASE}/conversations/${encodeURIComponent(session.id)}`, {
      method: "DELETE",
      headers: { "X-Session-Token": session.token },
    });
    if (!response.ok) {
      console.error("[AI Guide] Session delete request returned an error response.", {
        status: response.status,
      });
    }
  } catch (requestError) {
    console.error("[AI Guide] Could not clear the chat session through the same-origin API route.", {
      cause: requestError instanceof Error ? requestError.name : "unknown",
    });
    // The in-memory session will be removed when the service restarts or evicts it.
  }
}

function AssistantPage() {
  const { q: initialPrompt } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [session, setSession] = useState<ChatSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const transcriptRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const autoSentPromptRef = useRef<string | null>(null);
  const sendMessageRef = useRef<(value?: string, appendUserMessage?: boolean) => Promise<void>>(
    async () => {},
  );

  useEffect(() => {
    transcriptRef.current?.scrollTo({
      top: transcriptRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, busy]);

  async function sendMessage(value = draft, appendUserMessage = true) {
    const message = value.trim();
    if (!message || busy) return;

    if (appendUserMessage) {
      setMessages((current) => [...current, { role: "user", text: message }]);
    }
    setDraft("");
    setError("");
    setBusy(true);

    try {
      const result = await requestAssistantReply(message, session);
      setSession(result.session);
      setMessages((current) => [...current, { role: "assistant", text: result.text }]);
    } catch (requestError) {
      console.error("[AI Guide] Chat could not be completed.", {
        cause: requestError instanceof Error ? requestError.name : "unknown",
      });
      setError(AI_UNAVAILABLE_MESSAGE);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (!initialPrompt || autoSentPromptRef.current === initialPrompt) return;
    autoSentPromptRef.current = initialPrompt;
    void navigate({ search: {}, replace: true });
    void sendMessageRef.current(initialPrompt);
  }, [initialPrompt, navigate]);

  function startNewChat() {
    void deleteAssistantSession(session);
    setMessages([]);
    setDraft("");
    setSession(null);
    setError("");
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Kenya School Finder
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Ask the school guide
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Explore senior school pathways, subject combinations and schools using the information in
          the school finder database.
        </p>
      </div>

      <section className="surface-card mx-auto mt-8 flex min-h-[34rem] max-w-4xl flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
              <Bot className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold">AI school guide</h2>
              <p className="text-xs text-muted-foreground">Ask about schools, pathways or combinations</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-xl px-3 text-xs sm:px-4 sm:text-sm"
            onClick={startNewChat}
            disabled={busy || messages.length === 0}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            New chat
          </Button>
        </header>

        <div ref={transcriptRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          {messages.length === 0 ? (
            <div className="flex min-h-[23rem] flex-col items-center justify-center text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Bot className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">What would you like to find out?</h3>
              <p className="mt-1 text-sm text-muted-foreground">Choose a question or write your own.</p>
              <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={busy}
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5" aria-live="polite">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={cn(
                    "rounded-2xl px-4 py-3 sm:px-5 sm:py-4",
                    message.role === "user"
                      ? "max-w-[90%] self-end rounded-br-md bg-primary-soft text-foreground sm:max-w-[80%]"
                      : "w-full max-w-full self-start rounded-bl-md border border-border bg-card text-card-foreground",
                  )}
                >
                  <p className="mb-1 text-[11px] font-bold text-muted-foreground">
                    {message.role === "user" ? "You" : "School guide"}
                  </p>
                  {message.role === "assistant" ? (
                    <MarkdownMessage content={message.text} />
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.text}</p>
                  )}
                </div>
              ))}
              {busy && (
                <div className="max-w-[80%] self-start rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3" role="status">
                  <p className="text-[11px] font-bold text-muted-foreground">School guide</p>
                  <p className="mt-1 text-sm text-muted-foreground">Checking the available information...</p>
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mx-4 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:mx-6"
          >
            <span>{error}</span>
            {messages.some((message) => message.role === "user") && (
              <Button
                type="button"
                variant="outline"
                className="h-9 border-destructive/20 text-destructive hover:bg-destructive/10"
                disabled={busy}
                onClick={() => {
                  const previousQuestion = [...messages].reverse().find((message) => message.role === "user");
                  if (previousQuestion) void sendMessage(previousQuestion.text, false);
                }}
              >
                Try again
              </Button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="border-t border-border p-3 sm:p-5">
          <div className="flex items-end gap-2 rounded-2xl border border-input bg-background p-2 focus-within:ring-2 focus-within:ring-ring/30">
            <label htmlFor="assistant-message" className="sr-only">Your question</label>
            <Textarea
              id="assistant-message"
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about schools, pathways or subject combinations..."
              maxLength={4000}
              rows={2}
              disabled={busy}
              className="max-h-36 min-h-11 resize-y border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
            <Button type="submit" disabled={busy || !draft.trim()} className="h-10 shrink-0 rounded-xl px-3 sm:px-4">
              <Send className="size-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{busy ? "Sending" : "Send"}</span>
            </Button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Enter to send. Shift + Enter for a new line. Your chat token stays in this page session.
          </p>
        </form>
      </section>
    </div>
  );
}
