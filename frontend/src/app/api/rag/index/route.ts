import { NextRequest, NextResponse } from "next/server";
import { chunkDocuments } from "@/lib/rag/chunker";
import {
  embedTextsWithGemini,
  RagApiError,
} from "@/lib/rag/gemini-server";
import {
  computeDocumentsFingerprint,
  getOrCreateSessionId,
  saveRagSession,
} from "@/lib/rag/server-store";
import { buildTfIdfModel } from "@/lib/rag/tfidf";
import { ragIndexRequestSchema } from "@/lib/rag/validation";
import { InMemoryVectorStore, previewVector } from "@/lib/rag/vector-store";
import type { EmbeddedChunk, RagIndexResponse } from "@/lib/rag/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu JSON không hợp lệ." },
      { status: 400 }
    );
  }

  const parsed = ragIndexRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu đầu vào không hợp lệ.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { documents, strategy, chunkSize, overlap, mode } = parsed.data;
  const sessionId = getOrCreateSessionId(parsed.data.sessionId);

  try {
    const chunkStart = performance.now();
    const rawChunks = chunkDocuments(documents, { strategy, chunkSize, overlap });
    const chunkMs = Number((performance.now() - chunkStart).toFixed(1));

    if (rawChunks.length === 0) {
      return NextResponse.json(
        { error: "Không tạo được chunk nào từ tài liệu." },
        { status: 400 }
      );
    }

    const embedStart = performance.now();
    let vectors: number[][];
    let tfidfModel = undefined;

    if (mode === "gemini") {
      vectors = await embedTextsWithGemini(
        rawChunks.map((c) => `${c.title}\n${c.text}`)
      );
    } else {
      tfidfModel = buildTfIdfModel(rawChunks.map((c) => `${c.title}\n${c.text}`));
      vectors = tfidfModel.vectors;
    }
    const embedMs = Number((performance.now() - embedStart).toFixed(1));

    const dimensions = vectors[0]?.length ?? 0;
    const embeddedChunks: EmbeddedChunk[] = rawChunks.map((chunk, i) => ({
      ...chunk,
      vectorPreview: previewVector(vectors[i] ?? []),
      embedding: vectors[i] ?? [],
    }));

    const store = new InMemoryVectorStore();
    store.upsert(embeddedChunks);

    const fingerprint = computeDocumentsFingerprint(
      mode,
      strategy,
      chunkSize,
      overlap,
      rawChunks
    );

    saveRagSession(sessionId, {
      fingerprint,
      mode,
      strategy,
      chunkSize,
      overlap,
      dimensions,
      store,
      chunks: embeddedChunks.map(({ embedding: _e, ...rest }) => {
        void _e;
        return rest;
      }),
      tfidfModel,
      updatedAt: Date.now(),
    });

    const response: RagIndexResponse = {
      sessionId,
      mode,
      dimensions,
      chunkCount: embeddedChunks.length,
      chunks: embeddedChunks.map(({ embedding: _e, ...rest }) => {
        void _e;
        return rest;
      }),
      timingMs: { chunkMs, embedMs },
    };

    return NextResponse.json(response);
  } catch (err) {
    if (err instanceof RagApiError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Lỗi server khi tạo vector chỉ mục." },
      { status: 500 }
    );
  }
}
