"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Info,
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/controls";
import { cn } from "@/lib/utils";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  aiGenerated: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: ChatMsg[];
  updatedAt: string;
}

const SUGGESTED_QUESTIONS = [
  "How much progress have I made?",
  "What should I learn today?",
  "What are my strongest skills?",
  "Which topics should I revise?",
  "Am I ready for a Full Stack Developer role?",
  "How much of my roadmap is completed?",
];

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic text-slate-400">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-xs text-indigo-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderSafeMarkdown(content: string): React.ReactNode {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: React.ReactNode[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc space-y-1 pl-5 text-slate-200">
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(`empty-${idx}`);
      return;
    }
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      listItems.push(<li key={`li-${idx}`}>{renderInlineFormatting(trimmed.slice(2))}</li>);
      return;
    }
    flushList(`p-${idx}`);
    elements.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInlineFormatting(trimmed)}
      </p>
    );
  });

  flushList("end");
  return elements;
}

export default function AssistantPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadChats() {
    const res = await fetch("/api/chat");
    const json = await res.json();
    setGeminiConfigured(Boolean(json.geminiConfigured));
    const list: Conversation[] = json.conversations || [];
    setConversations(list);
    setActiveId((prev) => (prev && list.some((c) => c.id === prev) ? prev : list[0]?.id ?? null));
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/chat")
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setGeminiConfigured(Boolean(json.geminiConfigured));
        const list: Conversation[] = json.conversations || [];
        setConversations(list);
        setActiveId((prev) => (prev && list.some((c) => c.id === prev) ? prev : list[0]?.id ?? null));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeConvo = conversations.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConvo?.messages.length, sending]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeId || undefined,
          message: trimmed,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await loadChats();
        setActiveId(data.conversationId);
      }
    } finally {
      setSending(false);
    }
  }

  async function clearConversation(id: string) {
    await fetch(`/api/chat/${id}`, { method: "DELETE" });
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? null);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            SkillBridge AI Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Grounded strictly in your real assessment scores, weak areas, roadmap tasks, and career gap data.
          </p>
        </div>
        <Badge variant={geminiConfigured ? "success" : "warning"}>
          {geminiConfigured ? "Gemini Connected" : "Database Fact Mode"}
        </Badge>
      </div>

      {!geminiConfigured && (
        <div className="flex items-start gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-xs text-indigo-200">
          <Info className="h-4 w-4 shrink-0 text-indigo-400 mt-0.5" />
          <span>
            <strong>GEMINI_API_KEY is not set:</strong> Replies show verified facts queried directly
            from your SkillBridge SQLite database instead of fabricated AI text. Configure{" "}
            <code className="text-indigo-100">GEMINI_API_KEY</code> in <code className="text-indigo-100">.env</code>{" "}
            for full conversational mentoring.
          </span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12 min-h-[600px]">
        {/* Conversation History */}
        <Card className="lg:col-span-3 flex flex-col p-3 gap-2">
          <Button
            size="sm"
            variant="secondary"
            className="w-full justify-start"
            onClick={() => setActiveId(null)}
          >
            <MessageSquarePlus className="h-4 w-4" /> New Conversation
          </Button>
          <div className="flex-1 overflow-y-auto space-y-1 mt-1 max-h-[480px]">
            {conversations.length === 0 ? (
              <p className="text-xs text-slate-500 px-2 py-4 text-center">No history yet.</p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={cn(
                    "group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer transition-colors",
                    activeId === c.id
                      ? "bg-indigo-600/20 text-indigo-100 border border-indigo-500/30"
                      : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                  )}
                >
                  <span className="truncate">{c.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearConversation(c.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 rounded p-1 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                    aria-label="Clear conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Active Chat Panel */}
        <Card className="lg:col-span-9 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[500px]">
            {!activeConvo || activeConvo.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30 mb-4">
                  <Bot className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  Ask about your real learning progress
                </h2>
                <p className="mt-1 max-w-md text-xs text-slate-400 mb-6">
                  Every answer pulls your live SQLite assessment records, roadmap tasks, and career
                  gap analyses — never invented numbers.
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-xl">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-slate-700/80 bg-[#0a1020] px-3.5 py-1.5 text-xs text-slate-300 hover:border-indigo-500/60 hover:text-white transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConvo.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex gap-3",
                    m.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {m.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-300 ring-1 ring-indigo-500/30">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      m.role === "user"
                        ? "bg-indigo-600 text-white whitespace-pre-wrap"
                        : "border border-slate-800 bg-[#0a1020] text-slate-200 space-y-1.5"
                    )}
                  >
                    {m.role === "assistant" ? renderSafeMarkdown(m.content) : m.content}
                    {m.role === "assistant" && (
                      <div className="mt-2 pt-1.5 border-t border-slate-800/70 flex items-center gap-2 text-[10px] text-slate-500">
                        <span>{m.aiGenerated ? "Gemini AI" : "Verified DB Snapshot"}</span>
                      </div>
                    )}
                  </div>
                  {m.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))
            )}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                Retrieving your real SkillBridge records...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-[#0a1020] p-3"
          >
            <Input
              placeholder="Ask about your progress, weak topics, roadmap, or career readiness..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              className="flex-1"
            />
            <Button type="submit" disabled={sending || !input.trim()}>
              <Send className="h-4 w-4" /> Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
