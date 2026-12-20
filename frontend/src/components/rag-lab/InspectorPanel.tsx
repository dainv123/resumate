"use client";

import React from "react";
import {
  CheckCircle2,
  Code2,
  GraduationCap,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RAG_INTERVIEW_FLASHCARDS } from "@/lib/rag/interview-guide";
import type { RagQueryResponse, ScoredChunk } from "@/lib/rag/types";
import { cn } from "@/lib/utils";

interface InspectorPanelProps {
  topK: number;
  minScore: number;
  hybrid: boolean;
  vectorWeight: number;
  activeResult: RagQueryResponse | null;
  highlightedChunkId: string | null;
  onTopKChange: (value: number) => void;
  onMinScoreChange: (value: number) => void;
  onHybridChange: (value: boolean) => void;
  onVectorWeightChange: (value: number) => void;
  onSelectChunk: (chunkId: string) => void;
}

function ScoreRow({
  item,
  highlighted,
  onClick,
}: {
  item: ScoredChunk;
  highlighted: boolean;
  onClick: () => void;
}) {
  const pct = Math.min(100, Math.round(item.finalScore * 100));
  const vecPct = Math.round(item.vectorScore * 100);
  const kwPct = Math.round(item.keywordScore * 100);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full space-y-1.5 rounded-md border p-2 text-left transition-colors",
        highlighted
          ? "border-primary bg-accent"
          : item.selected
          ? "border-stage-offer/40 bg-background hover:bg-muted/40"
          : "border-border bg-muted/20 opacity-80 hover:opacity-100"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {item.selected ? (
            <CheckCircle2 className="size-3.5 shrink-0 text-stage-offer" />
          ) : (
            <XCircle className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate text-[11px] font-medium">
            {item.citationNumber ? `[${item.citationNumber}] ` : ""}
            {item.chunk.title} #{item.chunk.chunkIndex}
          </span>
        </div>
        <span className="shrink-0 font-mono text-[11px] font-semibold">
          {pct}%
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            item.selected ? "bg-stage-offer" : "bg-muted-foreground/40"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-muted-foreground">
        <span>
          Vector: {vecPct}% · Keyword: {kwPct}%
        </span>
        {!item.selected && item.rejectReason ? (
          <span>
            {item.rejectReason === "below_threshold"
              ? "Dưới ngưỡng điểm"
              : "Ngoài Top K"}
          </span>
        ) : null}
      </div>

      {item.matchedTerms.length > 0 ? (
        <p className="truncate text-[10px] text-muted-foreground">
          Từ khớp: {item.matchedTerms.slice(0, 6).join(", ")}
        </p>
      ) : null}
    </button>
  );
}

export default function InspectorPanel({
  topK,
  minScore,
  hybrid,
  vectorWeight,
  activeResult,
  highlightedChunkId,
  onTopKChange,
  onMinScoreChange,
  onHybridChange,
  onVectorWeightChange,
  onSelectChunk,
}: InspectorPanelProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          3. X-Ray &amp; Ôn phỏng vấn
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col overflow-hidden pt-0">
        <Tabs defaultValue="xray" className="flex flex-1 flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="xray" className="text-xs">
              X-Ray
            </TabsTrigger>
            <TabsTrigger value="prompt" className="text-xs">
              <Code2 className="mr-1 size-3" />
              Prompt
            </TabsTrigger>
            <TabsTrigger value="interview" className="text-xs">
              <GraduationCap className="mr-1 size-3" />
              Ôn PV
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: X-RAY */}
          <TabsContent
            value="xray"
            className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1"
          >
            {/* Tuning Sliders */}
            <div className="space-y-3 rounded-md border bg-muted/30 p-3">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">Top K (lấy mấy thẻ?)</span>
                  <span className="font-mono font-semibold">{topK}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={topK}
                  onChange={(e) => onTopKChange(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">Ngưỡng điểm tối thiểu</span>
                  <span className="font-mono font-semibold">
                    {Math.round(minScore * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.8}
                  step={0.02}
                  value={minScore}
                  onChange={(e) => onMinScoreChange(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>

              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="hybrid-toggle" className="text-xs font-medium">
                  Hybrid Search (Vector + Keyword)
                </Label>
                <Switch
                  id="hybrid-toggle"
                  checked={hybrid}
                  onCheckedChange={onHybridChange}
                />
              </div>

              {hybrid ? (
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Tỷ trọng Vector (α)</span>
                    <span className="font-mono text-foreground">
                      {Math.round(vectorWeight * 100)}% vec /{" "}
                      {Math.round((1 - vectorWeight) * 100)}% kw
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={vectorWeight}
                    onChange={(e) =>
                      onVectorWeightChange(Number(e.target.value))
                    }
                    className="w-full accent-primary"
                  />
                </label>
              ) : null}
            </div>

            {activeResult ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Vector câu hỏi ({activeResult.dimensions} chiều):
                  </p>
                  <p className="truncate rounded-md border bg-muted/40 px-2 py-1 font-mono text-[10px]">
                    [{activeResult.queryVectorPreview.join(", ")}, …]
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold">
                    Thẻ được chọn ({activeResult.selected.length})
                  </p>
                  {activeResult.selected.length === 0 ? (
                    <p className="rounded-md border border-dashed p-2.5 text-xs text-muted-foreground">
                      Không có thẻ nào vượt ngưỡng điểm — AI đã từ chối bịa!
                    </p>
                  ) : (
                    activeResult.selected.map((item) => (
                      <ScoreRow
                        key={item.chunk.id}
                        item={item}
                        highlighted={highlightedChunkId === item.chunk.id}
                        onClick={() => onSelectChunk(item.chunk.id)}
                      />
                    ))
                  )}
                </div>

                <Separator />

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Thẻ bị loại gần nhất ({Math.min(5, activeResult.rejected.length)}/
                    {activeResult.rejected.length})
                  </p>
                  {activeResult.rejected.slice(0, 5).map((item) => (
                    <ScoreRow
                      key={item.chunk.id}
                      item={item}
                      highlighted={highlightedChunkId === item.chunk.id}
                      onClick={() => onSelectChunk(item.chunk.id)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                Gửi một câu hỏi ở cột giữa để soi điểm Vector, điểm Keyword và
                lý do từng thẻ được chọn hoặc bị loại.
              </p>
            )}
          </TabsContent>

          {/* TAB 2: RAW PROMPT */}
          <TabsContent
            value="prompt"
            className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1"
          >
            {activeResult ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-semibold">
                    System Instruction (luật chống bịa)
                  </p>
                  <pre className="whitespace-pre-wrap rounded-md border bg-muted/40 p-2.5 font-mono text-[11px] leading-relaxed">
                    {activeResult.systemInstruction}
                  </pre>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold">
                    Prompt thực tế ghép ngữ cảnh (Augmentation)
                  </p>
                  <pre className="whitespace-pre-wrap rounded-md border bg-muted/40 p-2.5 font-mono text-[11px] leading-relaxed">
                    {activeResult.assembledPrompt}
                  </pre>
                </div>
              </>
            ) : (
              <p className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                Sau khi hỏi, tab này sẽ hiện nguyên văn Prompt (ngữ cảnh + câu
                hỏi) được gửi sang LLM để bạn thấy rõ bước Augmentation.
              </p>
            )}
          </TabsContent>

          {/* TAB 3: INTERVIEW FLASHCARDS */}
          <TabsContent
            value="interview"
            className="mt-3 flex-1 overflow-y-auto pr-1"
          >
            <Accordion type="single" collapsible className="w-full">
              {RAG_INTERVIEW_FLASHCARDS.map((card) => (
                <AccordionItem key={card.id} value={card.id}>
                  <AccordionTrigger className="py-2.5 text-left text-xs font-medium hover:no-underline">
                    <div className="space-y-1 pr-2">
                      <Badge
                        variant="outline"
                        icon={null}
                        className="px-1.5 py-0 text-[10px]"
                      >
                        {card.stage}
                      </Badge>
                      <p className="leading-snug">{card.question}</p>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 pb-3 text-xs leading-relaxed">
                    <div className="rounded-md border bg-muted/40 p-2">
                      <span className="font-semibold">Hình dung nhanh: </span>
                      {card.analogy}
                    </div>
                    <p>
                      <span className="font-semibold">Trả lời PV: </span>
                      {card.answer}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {card.resumateLink}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
