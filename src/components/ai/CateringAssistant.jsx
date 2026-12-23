"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPost } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

const STARTER_PROMPTS = [
  "Best wedding package for 150 guests under ৳250,000?",
  "Options for 80 guests with a ৳40,000 budget?",
  "How does pay-after-completion work?",
];

export function CateringAssistant() {
  const [open, setOpen] = useState(false);
  const [statusChecked, setStatusChecked] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const nextIdRef = useRef(0);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  async function checkAiStatus() {
    try {
      const response = await apiGet("/api/ai/status");
      const isConfigured = response?.data?.configured;
      if (typeof isConfigured === "boolean") {
        setConfigured(isConfigured);
        setStatusChecked(true);
      }
    } catch {
      // Allow re-checking on subsequent opens if the status request failed transiently
      setStatusChecked(false);
    }
  }

  async function handleOpen() {
    setOpen(true);
    if (statusChecked && configured) {
      return;
    }
    await checkAiStatus();
  }

  function handleClear() {
    if (isLoading) {
      return;
    }
    setMessages([]);
  }

  async function sendMessage(rawText, options = {}) {
    const trimmed = typeof rawText === "string" ? rawText.trim() : "";
    if (!trimmed || isLoading) {
      return;
    }

    const { isRetry = false, errorMessageId = null } = options;

    const baseMessages =
      isRetry && errorMessageId
        ? messages.filter((msg) => msg.id !== errorMessageId)
        : messages;

    const history = baseMessages
      .filter(
        (msg) => !msg.isError && (msg.role === "user" || msg.role === "model")
      )
      .slice(-6)
      .map((msg) => ({ role: msg.role, text: msg.text }));

    if (isRetry && errorMessageId) {
      setMessages(baseMessages);
    } else {
      nextIdRef.current += 1;
      const userMessage = {
        id: `user-${nextIdRef.current}`,
        role: "user",
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMessage]);
      setInput("");
    }

    setIsLoading(true);

    try {
      const response = await apiPost("/api/ai/chat", {
        message: trimmed,
        history,
      });

      const result = response?.data;
      if (typeof result?.reply !== "string" || !result.reply.trim()) {
        throw new Error("The assistant returned an invalid response.");
      }

      const replyText = result.reply.trim();
      const suggestedPackages = Array.isArray(result.suggestedPackages)
        ? result.suggestedPackages.filter(
            (pkg) => pkg && typeof pkg.id === "string" && pkg.name
          )
        : [];

      setConfigured(true);
      setStatusChecked(true);

      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `model-${nextIdRef.current}`,
          role: "model",
          text: replyText,
          suggestedPackages,
        },
      ]);
    } catch (err) {
      let errorText =
        err?.message ||
        "Sorry, I could not connect to the catering assistant right now. Please try again.";
      let toastText = err?.message || "Failed to reach DineDeck AI.";

      if (err?.status === 503) {
        setConfigured(false);
        errorText =
          "The AI Catering Assistant is not configured on the server right now. You can still browse packages directly from the catalog.";
        toastText = "AI Assistant is currently unconfigured.";
      } else if (err?.status === 429) {
        errorText =
          "You have reached the temporary rate limit. Please wait a moment before sending another question.";
        toastText = "Rate limit reached. Please try again shortly.";
      } else if (err?.status === 504) {
        errorText =
          "The assistant took too long to respond. Click Retry to try again.";
        toastText = "AI request timed out.";
      }

      toast.error(toastText);
      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${nextIdRef.current}`,
          role: "model",
          text: errorText,
          isError: true,
          retryPrompt: trimmed,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open ? (
        <div
          role="dialog"
          aria-label="DineDeck AI Catering Assistant"
          className="flex h-[520px] max-h-[80vh] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-border bg-secondary/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <Sparkles className="size-4" />
              </div>
              <div>
                <h2 className="font-serif text-sm font-semibold leading-tight text-foreground">
                  DineDeck Assistant
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  Grounded in live catalog
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleClear}
                  disabled={isLoading}
                  aria-label="Clear conversation"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Trash2 className="size-3" />
                  Clear
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {!configured && (
            <div className="flex items-start justify-between gap-2 border-b border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-700" />
                <span>
                  AI assistant is not configured yet. Live responses may be unavailable.
                </span>
              </div>
              <button
                type="button"
                onClick={checkAiStatus}
                className="shrink-0 font-medium underline underline-offset-2 hover:text-amber-950"
              >
                Recheck
              </button>
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col justify-between gap-4 py-2">
                <div className="rounded-xl border border-border bg-card p-3.5 text-sm text-foreground shadow-xs">
                  <p className="font-medium">Welcome to DineDeck Concierge</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Ask about catering packages, guest budgets, menu pairings, or how our pay-after-completion booking flow works.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Try asking
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        disabled={isLoading}
                        className="rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/70 disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-2",
                      msg.role === "user" ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap",
                        msg.role === "user"
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : msg.isError
                            ? "rounded-bl-sm border border-destructive/30 bg-destructive/10 text-destructive"
                            : "rounded-bl-sm border border-border bg-secondary/80 text-secondary-foreground"
                      )}
                    >
                      <p>{msg.text}</p>
                      {msg.isError && msg.retryPrompt && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            sendMessage(msg.retryPrompt, {
                              isRetry: true,
                              errorMessageId: msg.id,
                            })
                          }
                          className="mt-2 inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-background/80 px-2 py-1 text-[11px] font-medium text-destructive transition-colors hover:bg-background disabled:opacity-50"
                        >
                          <RotateCcw className="size-3" />
                          Retry
                        </button>
                      )}
                    </div>

                    {msg.role === "model" &&
                      Array.isArray(msg.suggestedPackages) &&
                      msg.suggestedPackages.length > 0 && (
                        <div className="flex w-full max-w-[92%] flex-col gap-1.5">
                          {msg.suggestedPackages.map((pkg) => (
                            <Link
                              key={pkg.id}
                              href={`/packages/${pkg.id}`}
                              onClick={() => setOpen(false)}
                              className="group flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-2.5 text-left transition-colors hover:border-primary/50 hover:bg-secondary/40"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-xs font-semibold text-foreground group-hover:text-primary">
                                    {pkg.name}
                                  </span>
                                  {pkg.category && (
                                    <Badge
                                      variant="secondary"
                                      className="h-4 shrink-0 px-1.5 text-[10px]"
                                    >
                                      {pkg.category}
                                    </Badge>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}/person
                                  {" · "}
                                  Min {pkg.minGuests ?? 1} guests
                                </p>
                                {typeof pkg.estimatedTotal === "number" &&
                                  pkg.guestCount && (
                                    <p className="mt-0.5 text-[11px] font-medium text-primary">
                                      Exact total: ৳
                                      {Number(pkg.estimatedTotal).toLocaleString()}{" "}
                                      for {pkg.guestCount} guests
                                    </p>
                                  )}
                              </div>
                              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                            </Link>
                          ))}
                        </div>
                      )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-start">
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-secondary/80 px-3.5 py-2.5 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin text-primary" />
                      <span>Checking live catalog...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-border bg-card px-3 py-2.5"
          >
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={800}
                placeholder="Ask about menus, guests, budgets..."
                disabled={isLoading}
                aria-label="Message DineDeck Assistant"
                className="h-9 flex-1 bg-background text-xs"
              />
              <Button
                type="submit"
                size="icon"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="size-9 shrink-0"
              >
                <Send className="size-3.5" />
              </Button>
            </div>
            {input.length >= 650 && (
              <p
                className={cn(
                  "mt-1 text-right text-[11px]",
                  input.length >= 780
                    ? "font-medium text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {input.length}/800
              </p>
            )}
          </form>
        </div>
      ) : (
        <Button
          type="button"
          onClick={handleOpen}
          aria-label="Open DineDeck AI Catering Assistant"
          className="h-11 rounded-full px-4 shadow-lg"
        >
          <Sparkles className="size-4" />
          <MessageSquare className="size-4" />
          <span>Ask DineDeck AI</span>
        </Button>
      )}
    </div>
  );
}
