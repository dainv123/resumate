"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Calculator, BookOpenCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { SAMPLE_RAG_DOCUMENTS } from "@/lib/rag/sample-data";
import { chunkDocuments } from "@/lib/rag/chunker";
import type {
  ChunkStrategy,
  RagChatMessage,
  RagChunk,
  RagDocument,
  RagEngineMode,
  RagIndexResponse,
  RagQueryResponse,
} from "@/lib/rag/types";
import KnowledgePanel from "./KnowledgePanel";
import ChatPanel from "./ChatPanel";
import InspectorPanel from "./InspectorPanel";

interface RagStatus {
  geminiConfigured: boolean;
  embeddingModel: string;
  chatModel: string;
}

export default function RagLabPage() {
  const [documents, setDocuments] = useState<RagDocument[]>(SAMPLE_RAG_DOCUMENTS);
  const [strategy, setStrategy] = useState<ChunkStrategy>("section");
  const [chunkSize, setChunkSize] = useState(65);
  const [overlap, setOverlap] = useState(15);

  const [mode, setMode] = useState<RagEngineMode>("tfidf");
  const [status, setStatus] = useState<RagStatus | null>(null);

  const [topK, setTopK] = useState(3);
  const [minScore, setMinScore] = useState(0.18);
  const [hybrid, setHybrid] = useState(true);
  const [vectorWeight, setVectorWeight] = useState(0.7);

  const [chunks, setChunks] = useState<RagChunk[]>(() =>
    chunkDocuments(SAMPLE_RAG_DOCUMENTS, {
      strategy: "section",
      chunkSize: 65,
      overlap: 15,
    })
  );
  const [dimensions, setDimensions] = useState(0);
  const [isIndexing, setIsIndexing] = useState(false);
  const [isQuerying, setIsQuerying] = useState(false);

  const [messages, setMessages] = useState<RagChatMessage[]>([]);
  const [activeResultMessageId, setActiveResultMessageId] = useState<
    string | null
  >(null);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | null>(
    null
  );

  const sessionIdRef = useRef<string | undefined>(undefined);
  const lastQuestionRef = useRef<string | null>(null);

  // Check server-side Gemini availability once on mount
  useEffect(() => {
    let cancelled = false;
    void fetch("/api/rag/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RagStatus | null) => {
        if (cancelled || !data) return;
        setStatus(data);
        if (data.geminiConfigured) {
          setMode("gemini");
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-index chunks whenever documents / chunking settings / mode change
  const runIndex = useCallback(async () => {
    setIsIndexing(true);
    try {
      const res = await fetch("/api/rag/index", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          documents,
          strategy,
          chunkSize,
          overlap,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Still update local preview chunks so the left panel stays interactive
        setChunks(chunkDocuments(documents, { strategy, chunkSize, overlap }));
        setDimensions(0);
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "error",
            text: data?.error || "Không thể tạo vector chỉ mục.",
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }

      const indexRes = data as RagIndexResponse;
      sessionIdRef.current = indexRes.sessionId;
      setChunks(indexRes.chunks);
      setDimensions(indexRes.dimensions);
    } catch {
      setChunks(chunkDocuments(documents, { strategy, chunkSize, overlap }));
    } finally {
      setIsIndexing(false);
    }
  }, [documents, strategy, chunkSize, overlap, mode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runIndex();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [runIndex]);

  const handleSend = useCallback(
    async (question: string) => {
      lastQuestionRef.current = question;
      const userMsgId = `u-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: "user",
          text: question,
          createdAt: new Date().toISOString(),
        },
      ]);
      setIsQuerying(true);

      try {
        const res = await fetch("/api/rag/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: sessionIdRef.current,
            documents,
            strategy,
            chunkSize,
            overlap,
            mode,
            query: question,
            topK,
            minScore,
            hybrid,
            vectorWeight,
          }),
        });
        const data = await res.json();

        if (!res.ok) {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "error",
              text: data?.error || "Không thể xử lý câu hỏi RAG.",
              createdAt: new Date().toISOString(),
            },
          ]);
          return;
        }

        const result = data as RagQueryResponse;
        sessionIdRef.current = result.sessionId;
        setDimensions(result.dimensions);

        const assistantMsgId = `a-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: "assistant",
            text: result.answer,
            createdAt: new Date().toISOString(),
            result,
          },
        ]);
        setActiveResultMessageId(assistantMsgId);
        if (result.selected[0]) {
          setHighlightedChunkId(result.selected[0].chunk.id);
        } else {
          setHighlightedChunkId(null);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "error",
            text: "Lỗi mạng khi gọi API RAG.",
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsQuerying(false);
      }
    },
    [
      documents,
      strategy,
      chunkSize,
      overlap,
      mode,
      topK,
      minScore,
      hybrid,
      vectorWeight,
    ]
  );

  const activeResult = useMemo(() => {
    const found = messages.find(
      (m) => m.id === activeResultMessageId && m.result
    );
    return found?.result ?? null;
  }, [messages, activeResultMessageId]);

  const citedChunkNumbers = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of activeResult?.selected ?? []) {
      if (item.citationNumber) {
        map.set(item.chunk.id, item.citationNumber);
      }
    }
    return map;
  }, [activeResult]);

  const handleAddDocument = (doc: Omit<RagDocument, "id">) => {
    const id = `custom-${Date.now()}`;
    setDocuments((prev) => [...prev, { ...doc, id, isCustom: true }]);
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <BookOpenCheck className="size-5 text-foreground" />
            <h1 className="text-lg font-semibold tracking-tight">
              RAG Lab — Vừa làm vừa học phỏng vấn
            </h1>
            <Badge variant="outline" icon={null} className="text-[11px]">
              In-Memory VectorStore
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            <strong>Hình dung nhanh:</strong> AI thường = thí sinh thi đóng sách.{" "}
            <strong>RAG</strong> = thủ thư tìm đúng thẻ kiến thức liên quan kẹp
            vào câu hỏi trước khi AI trả lời.
          </p>
        </div>

        {/* Explicit Engine Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={mode === "tfidf" ? "default" : "outline"}
            onClick={() => setMode("tfidf")}
          >
            <Calculator className="size-3.5" />
            TF-IDF cục bộ
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "gemini" ? "default" : "outline"}
            onClick={() => setMode("gemini")}
          >
            <Sparkles className="size-3.5" />
            Gemini AI thật
          </Button>
        </div>
      </div>

      {mode === "gemini" && status && !status.geminiConfigured ? (
        <div className="rounded-md border border-stage-interview/60 bg-stage-interview/15 px-3 py-2 text-xs text-foreground">
          Server chưa gắn <code>GEMINI_API_KEY</code>. Khi bạn gửi câu hỏi ở chế
          độ <strong>Gemini AI thật</strong>, API sẽ báo lỗi cấu hình. Bạn có
          thể chuyển sang <strong>TF-IDF cục bộ</strong> để tiếp tục thực hành
          Chunking, Cosine Similarity, Hybrid Search và Prompt ngay.
        </div>
      ) : null}

      {/* 3-Column Interactive Workspace */}
      <div className="grid grid-cols-1 gap-4 xl:h-[calc(100vh-14.5rem)] xl:grid-cols-[310px_1fr_330px]">
        <div className="min-h-[420px] xl:min-h-0">
          <KnowledgePanel
            documents={documents}
            chunks={chunks}
            strategy={strategy}
            chunkSize={chunkSize}
            overlap={overlap}
            dimensions={dimensions}
            isIndexing={isIndexing}
            highlightedChunkId={highlightedChunkId}
            citedChunkNumbers={citedChunkNumbers}
            onStrategyChange={setStrategy}
            onChunkSizeChange={setChunkSize}
            onOverlapChange={setOverlap}
            onAddDocument={handleAddDocument}
            onDeleteDocument={handleDeleteDocument}
            onSelectChunk={setHighlightedChunkId}
          />
        </div>

        <div className="min-h-[460px] xl:min-h-0">
          <ChatPanel
            messages={messages}
            isQuerying={isQuerying}
            mode={mode}
            latestTiming={activeResult?.timing ?? null}
            onSend={handleSend}
            onClickCitation={(chunkId) => setHighlightedChunkId(chunkId)}
            onSelectResult={setActiveResultMessageId}
            activeResultMessageId={activeResultMessageId}
          />
        </div>

        <div className="min-h-[420px] xl:min-h-0">
          <InspectorPanel
            topK={topK}
            minScore={minScore}
            hybrid={hybrid}
            vectorWeight={vectorWeight}
            activeResult={activeResult}
            highlightedChunkId={highlightedChunkId}
            onTopKChange={setTopK}
            onMinScoreChange={setMinScore}
            onHybridChange={setHybrid}
            onVectorWeightChange={setVectorWeight}
            onSelectChunk={setHighlightedChunkId}
          />
        </div>
      </div>
    </div>
  );
}
