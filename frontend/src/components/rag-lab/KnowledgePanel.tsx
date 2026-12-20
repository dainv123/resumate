"use client";

import React, { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Layers, Scissors } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { SOURCE_TYPE_META } from "@/lib/rag/sample-data";
import type {
  ChunkStrategy,
  RagChunk,
  RagDocument,
  RagSourceType,
} from "@/lib/rag/types";
import { cn } from "@/lib/utils";

interface KnowledgePanelProps {
  documents: RagDocument[];
  chunks: RagChunk[];
  strategy: ChunkStrategy;
  chunkSize: number;
  overlap: number;
  dimensions: number;
  isIndexing: boolean;
  highlightedChunkId: string | null;
  citedChunkNumbers: Map<string, number>;
  onStrategyChange: (strategy: ChunkStrategy) => void;
  onChunkSizeChange: (size: number) => void;
  onOverlapChange: (overlap: number) => void;
  onAddDocument: (doc: Omit<RagDocument, "id">) => void;
  onDeleteDocument: (docId: string) => void;
  onSelectChunk: (chunkId: string) => void;
}

const FILTER_OPTIONS: Array<{ value: RagSourceType | "all"; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "cv", label: "CV" },
  { value: "project", label: "Dự án" },
  { value: "jd", label: "JD" },
  { value: "interview", label: "PV" },
  { value: "custom", label: "Tự thêm" },
];

export default function KnowledgePanel({
  documents,
  chunks,
  strategy,
  chunkSize,
  overlap,
  dimensions,
  isIndexing,
  highlightedChunkId,
  citedChunkNumbers,
  onStrategyChange,
  onChunkSizeChange,
  onOverlapChange,
  onAddDocument,
  onDeleteDocument,
  onSelectChunk,
}: KnowledgePanelProps) {
  const [filter, setFilter] = useState<RagSourceType | "all">("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newType, setNewType] = useState<RagSourceType>("custom");
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    if (!highlightedChunkId) return;
    const node = cardRefs.current.get(highlightedChunkId);
    if (node) {
      node.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [highlightedChunkId]);

  const filteredChunks =
    filter === "all" ? chunks : chunks.filter((c) => c.sourceType === filter);
  const customDocs = documents.filter((d) => d.isCustom);

  const handleSubmitDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddDocument({
      sourceType: newType,
      title: newTitle.trim(),
      content: newContent.trim(),
      isCustom: true,
    });
    setNewTitle("");
    setNewContent("");
    setShowAddForm(false);
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="space-y-1.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Layers className="size-4 text-muted-foreground" />
            1. Kho thẻ kiến thức
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <Plus className="size-3.5" />
            Thêm
          </Button>
        </div>
        <CardDescription className="text-xs">
          Tài liệu được cắt thành <strong>{chunks.length} thẻ</strong>
          {dimensions > 0 ? ` · Vector ${dimensions} chiều` : ""}
          {isIndexing ? " · Đang tạo vector…" : ""}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 overflow-hidden pt-0">
        {showAddForm ? (
          <form
            onSubmit={handleSubmitDoc}
            className="space-y-2 rounded-md border bg-muted/40 p-3"
          >
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <Label htmlFor="rag-doc-type" className="text-[11px]">
                  Loại
                </Label>
                <select
                  id="rag-doc-type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as RagSourceType)}
                  className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="custom">Tự thêm</option>
                  <option value="cv">CV</option>
                  <option value="project">Dự án</option>
                  <option value="jd">JD</option>
                  <option value="interview">PV</option>
                </select>
              </div>
              <div className="col-span-2">
                <Label htmlFor="rag-doc-title" className="text-[11px]">
                  Tiêu đề
                </Label>
                <input
                  id="rag-doc-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Vd: Dự án E-commerce"
                  className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                  maxLength={160}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="rag-doc-content" className="text-[11px]">
                Nội dung (xuống dòng trống để tách mục)
              </Label>
              <textarea
                id="rag-doc-content"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Dán mô tả dự án, kinh nghiệm hoặc JD để test RAG…"
                rows={3}
                className="mt-1 w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                maxLength={8000}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddForm(false)}
              >
                Huỷ
              </Button>
              <Button type="submit" size="sm">
                Lưu &amp; cắt thẻ
              </Button>
            </div>
          </form>
        ) : null}

        {/* Chunking Strategy Switcher */}
        <div className="space-y-2 rounded-md border bg-muted/30 p-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <Scissors className="size-3.5 text-muted-foreground" />
            Cách cắt thẻ (Chunking)
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={strategy === "section" ? "default" : "outline"}
              className="h-7 text-[11px]"
              onClick={() => onStrategyChange("section")}
            >
              Theo mục (Section)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={strategy === "fixed" ? "default" : "outline"}
              className="h-7 text-[11px]"
              onClick={() => onStrategyChange("fixed")}
            >
              Theo số từ + lặp
            </Button>
          </div>

          {strategy === "fixed" ? (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Độ dài</span>
                  <span className="font-medium text-foreground">
                    {chunkSize} từ
                  </span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={140}
                  step={5}
                  value={chunkSize}
                  onChange={(e) => onChunkSizeChange(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Overlap</span>
                  <span className="font-medium text-foreground">
                    {overlap} từ
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, Math.min(40, chunkSize - 10))}
                  step={5}
                  value={Math.min(overlap, Math.max(0, chunkSize - 10))}
                  onChange={(e) => onOverlapChange(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>
            </div>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Mỗi đoạn văn cách dòng trống thành 1 thẻ riêng để giữ trọn ý.
            </p>
          )}
        </div>

        {/* Source filter */}
        <div className="flex flex-wrap gap-1">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={cn(
                "rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                filter === opt.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {customDocs.length > 0 ? (
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-muted-foreground">
              Tài liệu bạn vừa thêm:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {customDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px]"
                >
                  <span className="max-w-[140px] truncate">{doc.title}</span>
                  <button
                    type="button"
                    aria-label={`Xoá ${doc.title}`}
                    onClick={() => onDeleteDocument(doc.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <Separator />

        {/* Scrollable Chunk Cards */}
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {filteredChunks.map((chunk) => {
            const meta = SOURCE_TYPE_META[chunk.sourceType];
            const isHighlighted = highlightedChunkId === chunk.id;
            const citationNum = citedChunkNumbers.get(chunk.id);
            const hasOverlap =
              Boolean(chunk.overlapPrefix) &&
              chunk.text.startsWith(chunk.overlapPrefix!);
            const remainder = hasOverlap
              ? chunk.text.slice(chunk.overlapPrefix!.length)
              : chunk.text;

            return (
              <div
                key={chunk.id}
                ref={(el) => {
                  if (el) cardRefs.current.set(chunk.id, el);
                  else cardRefs.current.delete(chunk.id);
                }}
                onClick={() => onSelectChunk(chunk.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectChunk(chunk.id);
                  }
                }}
                className={cn(
                  "cursor-pointer rounded-md border p-2.5 text-left transition-all",
                  isHighlighted
                    ? "border-primary bg-accent ring-2 ring-primary/30"
                    : citationNum
                    ? "border-stage-screening/60 bg-accent/40 hover:bg-accent/70"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {citationNum ? (
                      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-sm bg-primary text-[10px] font-semibold text-primary-foreground">
                        {citationNum}
                      </span>
                    ) : null}
                    <Badge
                      variant={meta.badgeVariant}
                      icon={null}
                      className="px-1.5 py-0 text-[10px]"
                    >
                      {meta.shortLabel}
                    </Badge>
                    <span className="truncate text-[11px] font-medium">
                      {chunk.title}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    #{chunk.chunkIndex} · {chunk.wordCount}t
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {hasOverlap ? (
                    <>
                      <mark
                        title="Phần chữ lặp (overlap) từ thẻ trước"
                        className="rounded-sm bg-stage-interview/25 px-0.5 text-foreground"
                      >
                        {chunk.overlapPrefix}
                      </mark>
                      {remainder}
                    </>
                  ) : (
                    chunk.text
                  )}
                </p>

                {chunk.vectorPreview && chunk.vectorPreview.length > 0 ? (
                  <p className="mt-1.5 truncate font-mono text-[10px] text-muted-foreground/80">
                    vec: [{chunk.vectorPreview.join(", ")}, …]
                  </p>
                ) : null}
              </div>
            );
          })}
          {filteredChunks.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Không có thẻ nào ở bộ lọc này.
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
