import crypto from "node:crypto";
import type { TfIdfModel } from "./tfidf";
import { InMemoryVectorStore } from "./vector-store";
import type { ChunkStrategy, RagChunk, RagEngineMode } from "./types";

export interface RagSessionEntry {
  fingerprint: string;
  mode: RagEngineMode;
  strategy: ChunkStrategy;
  chunkSize: number;
  overlap: number;
  dimensions: number;
  store: InMemoryVectorStore;
  chunks: RagChunk[];
  tfidfModel?: TfIdfModel;
  updatedAt: number;
}

const MAX_SESSIONS = 40;
const sessions = new Map<string, RagSessionEntry>();

export function computeDocumentsFingerprint(
  mode: RagEngineMode,
  strategy: ChunkStrategy,
  chunkSize: number,
  overlap: number,
  chunks: RagChunk[]
): string {
  const hash = crypto.createHash("sha256");
  hash.update(`${mode}|${strategy}|${chunkSize}|${overlap}|`);
  for (const c of chunks) {
    hash.update(`${c.id}:${c.title}:${c.text}|`);
  }
  return hash.digest("hex");
}

export function getOrCreateSessionId(provided?: string): string {
  if (provided && /^[a-zA-Z0-9_-]{8,80}$/.test(provided)) {
    return provided;
  }
  return crypto.randomUUID();
}

export function getRagSession(sessionId: string): RagSessionEntry | undefined {
  return sessions.get(sessionId);
}

export function saveRagSession(sessionId: string, entry: RagSessionEntry): void {
  if (sessions.has(sessionId)) {
    sessions.delete(sessionId);
  } else if (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (oldestKey) sessions.delete(oldestKey);
  }
  sessions.set(sessionId, { ...entry, updatedAt: Date.now() });
}
