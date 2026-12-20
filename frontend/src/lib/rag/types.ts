export type RagSourceType = "cv" | "project" | "jd" | "interview" | "custom";

export type ChunkStrategy = "section" | "fixed";

export type RagEngineMode = "gemini" | "tfidf";

export interface RagDocument {
  id: string;
  sourceType: RagSourceType;
  title: string;
  content: string;
  isCustom?: boolean;
}

export interface RagChunk {
  id: string;
  documentId: string;
  sourceType: RagSourceType;
  title: string;
  chunkIndex: number;
  text: string;
  wordCount: number;
  /** Words carried over from the previous chunk when using fixed + overlap. */
  overlapPrefix?: string;
  /** First few dimensions shown in the X-Ray card preview. */
  vectorPreview?: number[];
}

export interface EmbeddedChunk extends RagChunk {
  embedding: number[];
}

export interface ScoredChunk {
  chunk: RagChunk;
  vectorScore: number;
  keywordScore: number;
  finalScore: number;
  matchedTerms: string[];
  selected: boolean;
  rejectReason?: "below_threshold" | "outside_top_k";
  citationNumber?: number;
}

export interface RagPipelineTiming {
  chunkMs: number;
  embedMs: number;
  retrieveMs: number;
  generateMs: number;
  totalMs: number;
}

export interface RagIndexResponse {
  sessionId: string;
  mode: RagEngineMode;
  dimensions: number;
  chunkCount: number;
  chunks: RagChunk[];
  timingMs: {
    chunkMs: number;
    embedMs: number;
  };
}

export interface RagQueryResponse {
  sessionId: string;
  mode: RagEngineMode;
  answer: string;
  grounded: boolean;
  modelLabel: string;
  dimensions: number;
  queryVectorPreview: number[];
  selected: ScoredChunk[];
  rejected: ScoredChunk[];
  systemInstruction: string;
  assembledPrompt: string;
  timing: RagPipelineTiming;
  chunkCount: number;
}

export interface RagChatMessage {
  id: string;
  role: "user" | "assistant" | "error";
  text: string;
  createdAt: string;
  result?: RagQueryResponse;
}

export interface InterviewFlashcard {
  id: string;
  stage: string;
  question: string;
  analogy: string;
  answer: string;
  resumateLink: string;
}
