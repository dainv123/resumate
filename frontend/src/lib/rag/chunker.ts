import type { ChunkStrategy, RagChunk, RagDocument } from "./types";

export interface ChunkOptions {
  strategy: ChunkStrategy;
  /** Number of words per chunk in `fixed` strategy. */
  chunkSize: number;
  /** Number of overlapping words repeated from the previous chunk. */
  overlap: number;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Chia tài liệu thành các mẩu nhỏ (chunks) để Retrieval tìm chính xác.
 *
 * - `section`: cắt theo từng đoạn (\n\n) — giữ trọn ý, rất hợp với CV / Project / STAR story.
 * - `fixed`: cắt theo số từ cố định + chồng lấn (overlap) — tránh đứt mạch câu giữa 2 thẻ liền nhau.
 */
export function chunkDocuments(
  documents: RagDocument[],
  options: ChunkOptions
): RagChunk[] {
  const strategy = options.strategy;
  const chunkSize = Math.max(20, Math.min(400, Math.round(options.chunkSize)));
  const safeOverlap = Math.max(
    0,
    Math.min(chunkSize - 5, Math.round(options.overlap))
  );

  const chunks: RagChunk[] = [];

  for (const doc of documents) {
    const cleanContent = doc.content.trim();
    if (!cleanContent) continue;

    if (strategy === "section") {
      const paragraphs = cleanContent
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      paragraphs.forEach((paragraph, idx) => {
        chunks.push({
          id: `${doc.id}::s${idx}`,
          documentId: doc.id,
          sourceType: doc.sourceType,
          title: doc.title,
          chunkIndex: idx + 1,
          text: paragraph,
          wordCount: countWords(paragraph),
        });
      });
      continue;
    }

    // Strategy: fixed-size word window + overlap
    const words = cleanContent.split(/\s+/);
    const step = Math.max(1, chunkSize - safeOverlap);
    let start = 0;
    let chunkIdx = 0;

    while (start < words.length) {
      const end = Math.min(words.length, start + chunkSize);
      const slice = words.slice(start, end);
      const overlapPrefix =
        chunkIdx > 0 && safeOverlap > 0
          ? words.slice(start, Math.min(end, start + safeOverlap)).join(" ")
          : undefined;

      chunks.push({
        id: `${doc.id}::f${chunkIdx}`,
        documentId: doc.id,
        sourceType: doc.sourceType,
        title: doc.title,
        chunkIndex: chunkIdx + 1,
        text: slice.join(" "),
        wordCount: slice.length,
        overlapPrefix,
      });

      if (end >= words.length) break;
      start += step;
      chunkIdx += 1;
    }
  }

  return chunks;
}
