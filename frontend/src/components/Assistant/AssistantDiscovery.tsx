import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EXAMPLE_PROMPTS = [
  "Find C1 schools in Nairobi.",
  "Compare two schools.",
  "Find schools offering my preferred subject combination.",
] as const;

export function AssistantDiscovery() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function openAssistantWithPrompt(value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    void navigate({
      to: "/assistant",
      search: { q: trimmed.slice(0, 4000) },
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    openAssistantWithPrompt(prompt);
  }

  return (
    <section
      aria-labelledby="ai-discovery-heading"
      className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary-soft/80 via-card to-card p-6 shadow-[var(--shadow-soft)] sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              AI School Guide
            </span>
            <h2
              id="ai-discovery-heading"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Find your school, faster.
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              Describe what you&apos;re looking for in plain language — county, cluster, pathway, or
              subject combination — and continue in the AI school guide.
            </p>
          </div>

          <Link
            to="/assistant"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-border bg-card/80 px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary sm:text-sm"
          >
            Open AI guide
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="home-ai-prompt" className="sr-only">
            Describe the schools you want to find
          </label>
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-background/95 p-2 shadow-sm transition-shadow focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/25 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
              <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <Input
                id="home-ai-prompt"
                ref={inputRef}
                type="text"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Find C1 schools in Nairobi offering STEM subjects..."
                maxLength={4000}
                className="h-10 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0 sm:text-base"
              />
            </div>
            <Button
              type="submit"
              className="h-10 w-full shrink-0 rounded-xl px-5 font-semibold sm:w-auto"
            >
              Ask AI
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Example prompts">
          <span className="text-xs font-medium text-muted-foreground">Try:</span>
          {EXAMPLE_PROMPTS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => openAssistantWithPrompt(example)}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary sm:text-[13px]"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
