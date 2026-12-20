import { GoogleGenAI } from "@google/genai";

export const GEMINI_EMBEDDING_MODEL = "gemini-embedding-2";
export const GEMINI_CHAT_MODEL = "gemini-helium";

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey = "";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new RagApiError(
      "GEMINI_API_KEY chưa được cấu hình ở server. Vui lòng thiết lập khóa trong Settings > Secrets, hoặc chuyển sang chế độ 'TF-IDF cục bộ' để học thuật toán.",
      400,
      "MISSING_API_KEY"
    );
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export class RagApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = "RAG_ERROR") {
    super(message);
    this.name = "RagApiError";
    this.status = status;
    this.code = code;
  }
}

export function mapGeminiError(err: unknown): RagApiError {
  if (err instanceof RagApiError) return err;

  const maybeStatus = (err as { status?: number })?.status;
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (
    maybeStatus === 403 ||
    rawMessage.includes("PERMISSION_DENIED") ||
    rawMessage.includes("API_KEY_INVALID")
  ) {
    return new RagApiError(
      "Khóa Gemini API không hợp lệ hoặc thiếu quyền. Hãy kiểm tra lại trong Settings > Secrets.",
      403,
      "API_KEY_INVALID"
    );
  }

  if (maybeStatus === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return new RagApiError(
      "Đã chạm giới hạn tốc độ / quota Gemini API (429). Vui lòng đợi một lát rồi thử lại hoặc chọn key trả phí trong Settings > Secrets.",
      429,
      "RATE_LIMITED"
    );
  }

  if (maybeStatus === 404 || rawMessage.includes("NOT_FOUND")) {
    return new RagApiError(
      `Không tìm thấy model Gemini (${rawMessage}). Vui lòng kiểm tra cấu hình model ở server.`,
      404,
      "MODEL_NOT_FOUND"
    );
  }

  return new RagApiError(
    `Lỗi khi gọi Gemini API: ${rawMessage}`,
    typeof maybeStatus === "number" && maybeStatus >= 400 ? maybeStatus : 500,
    "UPSTREAM_ERROR"
  );
}

/** Generate embeddings via @google/genai `ai.models.embedContent`. */
export async function embedTextsWithGemini(
  texts: string[]
): Promise<number[][]> {
  if (texts.length === 0) return [];
  const ai = getGeminiClient();

  try {
    const result = await ai.models.embedContent({
      model: GEMINI_EMBEDDING_MODEL,
      contents: texts,
    });

    const embeddings = result.embeddings ?? [];
    if (embeddings.length !== texts.length) {
      throw new RagApiError(
        `Số lượng embedding trả về không khớp (${embeddings.length}/${texts.length}).`,
        502,
        "EMBEDDING_MISMATCH"
      );
    }

    return embeddings.map((item) => {
      const values = item.values;
      if (!values || values.length === 0) {
        throw new RagApiError(
          "Gemini API trả về vector rỗng.",
          502,
          "EMPTY_EMBEDDING"
        );
      }
      return values;
    });
  } catch (err) {
    throw mapGeminiError(err);
  }
}

/** Generate grounded RAG answer via @google/genai `ai.interactions.create`. */
export async function generateGroundedAnswerWithGemini(
  systemInstruction: string,
  assembledPrompt: string
): Promise<string> {
  const ai = getGeminiClient();

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_CHAT_MODEL,
      input: assembledPrompt,
      system_instruction: systemInstruction,
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      throw new RagApiError(
        "Gemini không trả về nội dung văn bản cho câu hỏi này.",
        502,
        "EMPTY_RESPONSE"
      );
    }
    return text;
  } catch (err) {
    throw mapGeminiError(err);
  }
}
