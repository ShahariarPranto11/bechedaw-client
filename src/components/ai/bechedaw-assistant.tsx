"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowUpRight,
  Loader2,
  MapPin,
  RotateCcw,
  Send,
  X,
} from "lucide-react";

import {
  askBechedawAssistant,
  type AssistantRecommendedListing,
} from "@/lib/api";
import { formatBDT } from "@/lib/format";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendations?: AssistantRecommendedListing[];
  isError?: boolean;
}

const STARTER_PROMPTS = [
  "Used iPhone or phone in Dhaka",
  "Electronics under 50,000 BDT",
  "How do I become a seller?",
  "How does payment & delivery work?",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Bechedaw Assistant. Ask me to find real pre-owned items by budget, city, or condition — or ask anything about buying, selling, payments, and reviews.",
};

export function BechedawAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const handleOpenAssistant = (event: Event) => {
      setOpen(true);
      const custom = event as CustomEvent<{ prompt?: string }>;
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };

    window.addEventListener("bechedaw:open-assistant", handleOpenAssistant);
    return () =>
      window.removeEventListener(
        "bechedaw:open-assistant",
        handleOpenAssistant,
      );
  }, []);

  // Keep auth pages distraction-free
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  async function sendPrompt(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${nextIdRef.current++}`,
      role: "user",
      content: trimmed,
    };

    const history = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const result = await askBechedawAssistant({
        message: trimmed,
        history,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${nextIdRef.current++}`,
          role: "assistant",
          content: result.reply,
          recommendations: result.recommendations,
        },
      ]);
    } catch (error) {
      const errText =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${nextIdRef.current++}`,
          role: "assistant",
          content: errText,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendPrompt(input);
  }

  function handleReset() {
    if (loading) return;
    setMessages([WELCOME_MESSAGE]);
    setInput("");
  }

  const showStarters = messages.length === 1 && !loading;

  return (
    <>
      {/* Floating Chat Panel */}
      {open && (
        <section
          role="dialog"
          aria-label="Bechedaw AI Shopping Assistant"
          className="fixed bottom-22 right-4 z-50 flex h-[min(570px,calc(100vh-7.5rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-elevated sm:right-5 sm:w-[400px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-card ring-2 ring-brand/70 shadow-sm">
                <Image
                  src="/images/ai-support-robot.jpg"
                  alt="Bechedaw AI Support"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-sm font-bold leading-tight">
                  Bechedaw Assistant
                </h2>
                <p className="text-[11px] text-white/70">
                  Live catalog · Powered by Gemini
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                title="Start new chat"
                aria-label="Start new chat"
                className="flex size-8 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
                className="flex size-8 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-surface-tinted/35 px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col gap-2",
                    isUser ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap",
                      isUser
                        ? "rounded-br-md bg-brand text-brand-foreground"
                        : msg.isError
                          ? "rounded-bl-md border border-destructive/25 bg-destructive/8 text-destructive"
                          : "rounded-bl-md border border-border bg-card text-foreground shadow-xs",
                    )}
                  >
                    {msg.isError && (
                      <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold">
                        <AlertCircle className="size-3.5" />
                        Connection issue
                      </span>
                    )}
                    <p>{msg.content}</p>
                  </div>

                  {/* Verified Live Listing Recommendations */}
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="w-full max-w-[94%] space-y-2">
                      {msg.recommendations.map((item) => (
                        <Link
                          key={item._id}
                          href={`/listings/${item._id}`}
                          onClick={() => setOpen(false)}
                          className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5 shadow-xs transition-all hover:border-brand/45 hover:shadow-surface"
                        >
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                            {item.image && (
                              <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                sizes="56px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-ink group-hover:text-brand">
                              {item.title}
                            </p>
                            <p className="mt-0.5 font-heading text-xs font-bold text-brand">
                              {formatBDT(item.price)}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span className="capitalize">{item.condition}</span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-0.5 truncate">
                                <MapPin className="size-2.5 shrink-0" />
                                {item.location}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {showStarters && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Try asking
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendPrompt(prompt)}
                      className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:border-brand/45 hover:bg-brand-soft/60 hover:text-brand"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs">
                  <Loader2 className="size-3.5 animate-spin text-brand" />
                  <span>Checking live listings…</span>
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-card px-3 py-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              disabled={loading}
              maxLength={800}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for items, prices, or help…"
              className="h-10 flex-1 rounded-full border border-input bg-surface-tinted/50 px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:bg-card"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-45"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
            </button>
          </form>
        </section>
      )}

      {/* Bottom-Right Round Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          open ? "Close Bechedaw AI Assistant" : "Open Bechedaw AI Assistant"
        }
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 right-5 z-50 flex size-15 items-center justify-center rounded-full shadow-elevated transition-all duration-200 hover:scale-105 active:scale-95",
          open
            ? "bg-ink text-white ring-4 ring-ink/15 hover:bg-ink/90"
            : "bg-card ring-3 ring-brand/70 hover:ring-brand",
        )}
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <>
            <span className="relative size-full overflow-hidden rounded-full">
              <Image
                src="/images/ai-support-robot.jpg"
                alt="Bechedaw AI Customer Support"
                fill
                sizes="60px"
                className="object-cover"
                priority
              />
            </span>
            <span className="absolute right-0 top-0 flex size-3.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex size-3.5 rounded-full border-2 border-card bg-success" />
            </span>
          </>
        )}
      </button>
    </>
  );
}
