import { z } from "zod";

export const ragSourceTypeSchema = z.enum([
  "cv",
  "project",
  "jd",
  "interview",
  "custom",
]);

export const ragDocumentSchema = z.object({
  id: z.string().trim().min(1).max(120),
  sourceType: ragSourceTypeSchema,
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().min(1).max(8000),
  isCustom: z.boolean().optional(),
});

export const chunkStrategySchema = z.enum(["section", "fixed"]);
export const ragEngineModeSchema = z.enum(["gemini", "tfidf"]);

export const ragIndexRequestSchema = z.object({
  sessionId: z.string().trim().max(100).optional(),
  documents: z.array(ragDocumentSchema).min(1).max(30),
  strategy: chunkStrategySchema.default("section"),
  chunkSize: z.number().finite().min(20).max(400).default(65),
  overlap: z.number().finite().min(0).max(200).default(15),
  mode: ragEngineModeSchema.default("tfidf"),
});

export const ragQueryRequestSchema = z.object({
  sessionId: z.string().trim().max(100).optional(),
  documents: z.array(ragDocumentSchema).min(1).max(30),
  strategy: chunkStrategySchema.default("section"),
  chunkSize: z.number().finite().min(20).max(400).default(65),
  overlap: z.number().finite().min(0).max(200).default(15),
  mode: ragEngineModeSchema.default("tfidf"),
  query: z.string().trim().min(1).max(1000),
  topK: z.number().finite().min(1).max(10).default(3),
  minScore: z.number().finite().min(0).max(0.95).default(0.18),
  hybrid: z.boolean().default(true),
  vectorWeight: z.number().finite().min(0).max(1).default(0.7),
});
