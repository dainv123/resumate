import { NextResponse } from "next/server";
import {
  GEMINI_CHAT_MODEL,
  GEMINI_EMBEDDING_MODEL,
  isGeminiConfigured,
} from "@/lib/rag/gemini-server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    geminiConfigured: isGeminiConfigured(),
    embeddingModel: GEMINI_EMBEDDING_MODEL,
    chatModel: GEMINI_CHAT_MODEL,
  });
}
