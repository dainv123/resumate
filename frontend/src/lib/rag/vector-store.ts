import { computeKeywordScore } from "./tfidf";
import type { EmbeddedChunk, ScoredChunk } from "./types";

export interface SearchOptions {
  queryEmbedding: number[];
  queryText: string;
  topK: number;
  minScore: number;
  hybrid: boolean;
  /** Weight for vector similarity (0..1). Remainder goes to keyword score when hybrid=true. */
  vectorWeight: number;
}

export interface SearchResult {
  selected: ScoredChunk[];
  rejected: ScoredChunk[];
}

/**
 * Clean abstraction so switching from RAM -> PostgreSQL pgvector later
 * only requires implementing this interface with:
 *   SELECT *, 1 - (embedding <=> $1::vector) AS score FROM rag_chunks ORDER BY embedding <=> $1::vector LIMIT $2
 */
export interface VectorStore {
  upsert(items: EmbeddedChunk[]): void;
  clear(): void;
  count(): number;
  search(options: SearchOptions): SearchResult;
}

/**
 * Cosine similarity = (A · B) / (||A|| * ||B||).
 * Range: [-1, 1], typically [0, 1] for text embeddings (1 = rất giống nghĩa).
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  return dot / denom;
}

export class InMemoryVectorStore implements VectorStore {
  private items: EmbeddedChunk[] = [];

  upsert(items: EmbeddedChunk[]): void {
    this.items = [...items];
  }

  clear(): void {
    this.items = [];
  }

  count(): number {
    return this.items.length;
  }

  search(options: SearchOptions): SearchResult {
    const { queryEmbedding, queryText, topK, minScore, hybrid, vectorWeight } =
      options;
    const clampedWeight = Math.max(0, Math.min(1, vectorWeight));
    const safeTopK = Math.max(1, Math.min(20, Math.round(topK)));

    const scoredAll: ScoredChunk[] = this.items.map((item) => {
      const rawVectorScore = Math.max(
        0,
        cosineSimilarity(queryEmbedding, item.embedding)
      );
      const { score: keywordScore, matchedTerms } = computeKeywordScore(
        queryText,
        `${item.title} ${item.text}`
      );
      const finalScore = hybrid
        ? clampedWeight * rawVectorScore + (1 - clampedWeight) * keywordScore
        : rawVectorScore;

      const { embedding: _embedding, ...chunkMeta } = item;
      void _embedding;

      return {
        chunk: chunkMeta,
        vectorScore: Number(rawVectorScore.toFixed(4)),
        keywordScore: Number(keywordScore.toFixed(4)),
        finalScore: Number(finalScore.toFixed(4)),
        matchedTerms,
        selected: false,
      };
    });

    scoredAll.sort((a, b) => b.finalScore - a.finalScore);

    const selected: ScoredChunk[] = [];
    const rejected: ScoredChunk[] = [];

    for (const item of scoredAll) {
      if (item.finalScore < minScore) {
        rejected.push({
          ...item,
          selected: false,
          rejectReason: "below_threshold",
        });
      } else if (selected.length < safeTopK) {
        selected.push({
          ...item,
          selected: true,
          citationNumber: selected.length + 1,
        });
      } else {
        rejected.push({
          ...item,
          selected: false,
          rejectReason: "outside_top_k",
        });
      }
    }

    return { selected, rejected };
  }
}

export function previewVector(vec: number[], dims = 6): number[] {
  return vec.slice(0, dims).map((n) => Number(n.toFixed(3)));
}
