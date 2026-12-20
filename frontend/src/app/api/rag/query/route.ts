import { NextRequest, NextResponse } from "next/server";
import { chunkDocuments } from "@/lib/rag/chunker";
import {
  embedTextsWithGemini,
  GEMINI_CHAT_MODEL,
  generateGroundedAnswerWithGemini,
  RagApiError,
} from "@/lib/rag/gemini-server";
import {
  computeDocumentsFingerprint,
  getOrCreateSessionId,
  getRagSession,
  saveRagSession,
  type RagSessionEntry,
} from "@/lib/rag/server-store";
import { buildTfIdfModel, embedQueryTfIdf } from "@/lib/rag/tfidf";
import { ragQueryRequestSchema } from "@/lib/rag/validation";
import { InMemoryVectorStore, previewVector } from "@/lib/rag/vector-store";
import type {
  EmbeddedChunk,
  RagQueryResponse,
  ScoredChunk,
} from "@/lib/rag/types";

export const dynamic = "force-dynamic";

const SYSTEM_INSTRUCTION = [
  "Bạn là trợ lý hỏi đáp RAG của Resumate.",
  "Quy tắc chống bịa (bắt buộc):",
  "1. Chỉ trả lời dựa trên thông tin có trong các đoạn [Nguồn #] được cung cấp bên dưới.",
  "2. Không tự suy diễn, không bịa kỹ năng, kinh nghiệm hay số liệu ngoài nguồn.",
  "3. Gắn trích dẫn [1], [2]... ngay sau mỗi ý lấy từ nguồn tương ứng.",
  "4. Nếu các nguồn không đủ thông tin để trả lời, hãy nói rõ: 'Không tìm thấy thông tin phù hợp trong dữ liệu hiện có.'",
  "5. Trả lời bằng tiếng Việt ngắn gọn, rõ ràng, dễ hiểu.",
].join("\n");

function buildAssembledPrompt(query: string, selected: ScoredChunk[]): string {
  if (selected.length === 0) {
    return [
      "NGỮ CẢNH ĐƯỢC TRUY XUẤT:",
      "(Không có đoạn nào đạt ngưỡng điểm tối thiểu.)",
      "",
      `CÂU HỎI CỦA NGƯỜI DÙNG: ${query}`,
    ].join("\n");
  }

  const contextLines = selected.map(
    (item) =>
      `[${item.citationNumber}] (${item.chunk.sourceType.toUpperCase()}) ${item.chunk.title}\n${item.chunk.text}`
  );

  return [
    "NGỮ CẢNH ĐƯỢC TRUY XUẤT:",
    contextLines.join("\n\n---\n\n"),
    "",
    `CÂU HỎI CỦA NGƯỜI DÙNG: ${query}`,
  ].join("\n");
}

function buildExtractiveTfIdfSummary(
  selected: ScoredChunk[],
  minScore: number
): string {
  if (selected.length === 0) {
    return `Không tìm thấy thông tin phù hợp trong dữ liệu hiện có (chưa có thẻ nào đạt ngưỡng điểm ≥ ${Math.round(
      minScore * 100
    )}%). Đây chính là lớp bảo vệ chống bịa (anti-hallucination) của RAG!`;
  }

  const lines = selected.map(
    (item) =>
      `• [${item.citationNumber}] ${item.chunk.title} (${Math.round(
        item.finalScore * 100
      )}%): ${item.chunk.text}`
  );

  return [
    "Các thẻ kiến thức liên quan nhất được trích xuất bằng toán TF-IDF cục bộ (không gọi LLM):",
    "",
    ...lines,
    "",
    "Bấm vào số [1], [2]... để làm nổi bật thẻ nguồn ở cột bên trái, hoặc xem tab 'Prompt gốc' để thấy dữ liệu sẽ được gửi cho LLM.",
  ].join("\n");
}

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

  const parsed = ragQueryRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu đầu vào không hợp lệ.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const {
    documents,
    strategy,
    chunkSize,
    overlap,
    mode,
    query,
    topK,
    minScore,
    hybrid,
    vectorWeight,
  } = parsed.data;

  const totalStart = performance.now();
  const sessionId = getOrCreateSessionId(parsed.data.sessionId);

  try {
    const chunkStart = performance.now();
    const rawChunks = chunkDocuments(documents, { strategy, chunkSize, overlap });
    const chunkMs = Number((performance.now() - chunkStart).toFixed(1));

    const fingerprint = computeDocumentsFingerprint(
      mode,
      strategy,
      chunkSize,
      overlap,
      rawChunks
    );

    let session: RagSessionEntry | undefined = getRagSession(sessionId);
    let embedMs = 0;

    if (!session || session.fingerprint !== fingerprint) {
      const embedStart = performance.now();
      let vectors: number[][];
      let tfidfModel = undefined;

      if (mode === "gemini") {
        vectors = await embedTextsWithGemini(
          rawChunks.map((c) => `${c.title}\n${c.text}`)
        );
      } else {
        tfidfModel = buildTfIdfModel(
          rawChunks.map((c) => `${c.title}\n${c.text}`)
        );
        vectors = tfidfModel.vectors;
      }

      const embeddedChunks: EmbeddedChunk[] = rawChunks.map((chunk, i) => ({
        ...chunk,
        vectorPreview: previewVector(vectors[i] ?? []),
        embedding: vectors[i] ?? [],
      }));

      const store = new InMemoryVectorStore();
      store.upsert(embeddedChunks);

      session = {
        fingerprint,
        mode,
        strategy,
        chunkSize,
        overlap,
        dimensions: vectors[0]?.length ?? 0,
        store,
        chunks: embeddedChunks.map(({ embedding: _e, ...rest }) => {
          void _e;
          return rest;
        }),
        tfidfModel,
        updatedAt: Date.now(),
      };
      saveRagSession(sessionId, session);
      embedMs += Number((performance.now() - embedStart).toFixed(1));
    }

    // Embed the user's question
    const queryEmbedStart = performance.now();
    const queryEmbedding =
      mode === "gemini"
        ? (await embedTextsWithGemini([query]))[0] ?? []
        : embedQueryTfIdf(query, session.tfidfModel!);
    embedMs = Number(
      (embedMs + (performance.now() - queryEmbedStart)).toFixed(1)
    );

    // Retrieve & rank
    const retrieveStart = performance.now();
    const { selected, rejected } = session.store.search({
      queryEmbedding,
      queryText: query,
      topK,
      minScore,
      hybrid,
      vectorWeight,
    });
    const retrieveMs = Number((performance.now() - retrieveStart).toFixed(1));

    // Augment
    const assembledPrompt = buildAssembledPrompt(query, selected);

    // Generate
    const generateStart = performance.now();
    let answer: string;
    let modelLabel: string;

    if (mode === "gemini") {
      modelLabel = GEMINI_CHAT_MODEL;
      if (selected.length === 0) {
        answer =
          "Không tìm thấy thông tin phù hợp trong dữ liệu hiện có (không có đoạn nào vượt ngưỡng điểm tối thiểu).";
      } else {
        answer = await generateGroundedAnswerWithGemini(
          SYSTEM_INSTRUCTION,
          assembledPrompt
        );
      }
    } else {
      modelLabel = "TF-IDF cục bộ (không gọi LLM)";
      answer = buildExtractiveTfIdfSummary(selected, minScore);
    }

    const generateMs = Number((performance.now() - generateStart).toFixed(1));
    const totalMs = Number((performance.now() - totalStart).toFixed(1));

    const response: RagQueryResponse = {
      sessionId,
      mode,
      answer,
      grounded: selected.length > 0,
      modelLabel,
      dimensions: session.dimensions,
      queryVectorPreview: previewVector(queryEmbedding),
      selected,
      rejected,
      systemInstruction: SYSTEM_INSTRUCTION,
      assembledPrompt,
      timing: {
        chunkMs,
        embedMs,
        retrieveMs,
        generateMs,
        totalMs,
      },
      chunkCount: session.chunks.length,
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
      { error: "Lỗi server khi xử lý truy vấn RAG." },
      { status: 500 }
    );
  }
}
