"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  MessageSquareText,
  Send,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QUICK_TEST_QUESTIONS } from "@/lib/rag/sample-data";
import type {
  RagChatMessage,
  RagEngineMode,
  RagPipelineTiming,
  ScoredChunk,
} from "@/lib/rag/types";
import { cn } from "@/lib/utils";

interface ChatPanelProps {
  messages: RagChatMessage[];
  isQuerying: boolean;
  mode: RagEngineMode;
  latestTiming: RagPipelineTiming | null;
  onSend: (question: string) => void;
  onClickCitation: (chunkId: string) => void;
  onSelectResult: (messageId: string) => void;
  activeResultMessageId: string | null;
}

/**
 * Render plain text safely with clickable [1], [2] citation buttons
 * (no raw HTML injection).
 */
function CitedText({
  text,
  selected,
  onClickCitation,
}: {
  text: string;
  selected?: ScoredChunk[];
  onClickCitation: (chunkId: string) => void;
}) {
  const citationMap = new Map<number, string>();
  for (const item of selected ?? []) {
    if (item.citationNumber) {
      citationMap.set(item.citationNumber, item.chunk.id);
    }
  }

  const parts = text.split(/(\[\d+\])/g);

  return (
    <div className="whitespace-pre-wrap text-sm leading-relaxed">
      {parts.map((part, idx) => {
        const match = /^\[(\d+)\]$/.exec(part);
        if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
        const num = Number(match[1]);
        const targetId = citationMap.get(num);
        if (!targetId) return <React.Fragment key={idx}>{part}</React.Fragment>;

        return (
          <button
            key={idx}
            type="button"
            title={`Bấm để xem thẻ nguồn [${num}]`}
            onClick={(e) => {
              e.stopPropagation();
              onClickCitation(targetId);
            }}
            className="mx-0.5 inline-flex items-center rounded-sm bg-primary px-1.5 py-0 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-85"
          >
            [{num}]
          </button>
        );
      })}
    </div>
  );
}

export default function ChatPanel({
  messages,
  isQuerying,
  mode,
  latestTiming,
  onSend,
  onClickCitation,
  onSelectResult,
  activeResultMessageId,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isQuerying]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isQuerying) return;
    setInput("");
    onSend(trimmed);
  };

  const steps = [
    { key: "chunk", label: "① Cắt thẻ", ms: latestTiming?.chunkMs },
    { key: "embed", label: "② Embed", ms: latestTiming?.embedMs },
    { key: "retrieve", label: "③ Tìm kiếm", ms: latestTiming?.retrieveMs },
    { key: "generate", label: "④ Trả lời", ms: latestTiming?.generateMs },
  ];

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="space-y-2 pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <MessageSquareText className="size-4 text-muted-foreground" />
            2. Hỏi đáp trên dữ liệu (RAG Chat)
          </CardTitle>
          <Badge
            variant={mode === "gemini" ? "info" : "outline"}
            icon={null}
            className="text-[10px]"
          >
            {mode === "gemini" ? "Gemini AI" : "TF-IDF cục bộ"}
          </Badge>
        </div>

        {/* Live pipeline progress bar */}
        <div className="flex flex-wrap items-center gap-1 rounded-md border bg-muted/30 px-2.5 py-1.5 text-[11px]">
          {steps.map((step, i) => (
            <React.Fragment key={step.key}>
              <div className="flex items-center gap-1">
                <span className="font-medium text-foreground">{step.label}</span>
                {step.ms !== undefined ? (
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {step.ms}ms
                  </span>
                ) : null}
              </div>
              {i < steps.length - 1 ? (
                <ArrowRight className="size-3 text-muted-foreground/60" />
              ) : null}
            </React.Fragment>
          ))}
        </div>
        <CardDescription className="text-xs">
          Bấm vào số trích dẫn <strong>[1]</strong>, <strong>[2]</strong> để soi đúng
          thẻ dữ liệu gốc ở cột trái.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 overflow-hidden pt-0">
        {/* Quick test questions */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_TEST_QUESTIONS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isQuerying}
              onClick={() => onSend(item.question)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50",
                item.isTrap
                  ? "border-destructive/40 bg-background text-destructive hover:bg-destructive/10"
                  : "border-border bg-background text-foreground hover:bg-accent"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto rounded-md border bg-muted/20 p-3">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 text-center">
              <Bot className="size-8 text-muted-foreground/60" />
              <p className="max-w-sm text-sm font-medium">
                Bấm thử một câu hỏi gợi ý bên trên để xem RAG hoạt động từng bước.
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Thử đặc biệt nút <strong>&ldquo;Câu bẫy (chống bịa)&rdquo;</strong> để
                thấy vì sao RAG từ chối trả lời khi không tìm thấy thẻ phù hợp.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end gap-2">
                    <div className="max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                      {msg.text}
                    </div>
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full border bg-background">
                      <User className="size-3.5" />
                    </div>
                  </div>
                );
              }

              if (msg.role === "error") {
                return (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{msg.text}</span>
                  </div>
                );
              }

              const isSelectedTurn = activeResultMessageId === msg.id;
              return (
                <div key={msg.id} className="flex items-start gap-2">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full border bg-background">
                    <Bot className="size-3.5" />
                  </div>
                  <div
                    onClick={() => onSelectResult(msg.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectResult(msg.id);
                      }
                    }}
                    className={cn(
                      "max-w-[88%] cursor-pointer space-y-2 rounded-lg border bg-background p-3 transition-colors",
                      isSelectedTurn
                        ? "border-primary ring-1 ring-primary/20"
                        : "border-border hover:border-muted-foreground/40"
                    )}
                  >
                    <CitedText
                      text={msg.text}
                      selected={msg.result?.selected}
                      onClickCitation={onClickCitation}
                    />
                    {msg.result ? (
                      <div className="flex flex-wrap items-center gap-2 border-t pt-2 text-[11px] text-muted-foreground">
                        <span>{msg.result.modelLabel}</span>
                        <span>·</span>
                        <span>
                          {msg.result.selected.length}/{msg.result.chunkCount} thẻ
                          khớp
                        </span>
                        <span>·</span>
                        <span>{msg.result.timing.totalMs}ms</span>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
          {isQuerying ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              Đang tìm thẻ liên quan và tạo câu trả lời…
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi về CV, Project, JD hoặc gõ câu hỏi tự do…"
            className="h-9 flex-1 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            disabled={isQuerying}
            maxLength={1000}
          />
          <Button type="submit" disabled={!input.trim() || isQuerying}>
            <Send className="size-4" />
            Hỏi
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
