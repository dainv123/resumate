/**
 * Transparent local TF-IDF vectorizer (used ONLY when user explicitly selects
 * the offline "TF-IDF cục bộ" learning mode to study vector math without an LLM).
 */

const STOP_WORDS = new Set([
  "la", "va", "cua", "co", "cho", "voi", "trong", "khi", "den", "tu", "nay",
  "nhu", "de", "duoc", "cac", "mot", "nhung", "thi", "khong", "minh", "toi",
  "ban", "da", "se", "dang", "rat", "nhieu", "hon", "vao", "ra", "o", "tai",
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "have",
  "has", "been", "not", "you", "your", "our", "but", "into", "about", "what",
  "how", "which", "when", "where", "who",
]);

/** Lowercase and strip Vietnamese diacritics so keyword & TF-IDF match smoothly. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9.+_-]+/g, " ")
    .trim();
}

export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .map((w) => w.replace(/^[._-]+|[._-]+$/g, ""))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

export interface TfIdfModel {
  vocab: string[];
  idf: number[];
  vectors: number[][];
}

function l2Normalize(vec: number[]): number[] {
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

export function buildTfIdfModel(texts: string[]): TfIdfModel {
  const tokenizedDocs = texts.map(tokenize);
  const docFreq = new Map<string, number>();

  for (const tokens of tokenizedDocs) {
    const unique = new Set(tokens);
    for (const term of unique) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  const vocab = [...docFreq.keys()].sort();
  const vocabIndex = new Map(vocab.map((term, idx) => [term, idx]));
  const totalDocs = Math.max(1, texts.length);

  // Smooth IDF: ln((N + 1) / (df + 1)) + 1
  const idf = vocab.map((term) => {
    const df = docFreq.get(term) ?? 0;
    return Math.log((totalDocs + 1) / (df + 1)) + 1;
  });

  const vectors = tokenizedDocs.map((tokens) => {
    const vec = new Array<number>(vocab.length).fill(0);
    if (tokens.length === 0) return vec;

    const counts = new Map<string, number>();
    for (const t of tokens) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }

    for (const [term, count] of counts.entries()) {
      const idx = vocabIndex.get(term);
      if (idx === undefined) continue;
      const tf = count / tokens.length;
      vec[idx] = tf * idf[idx];
    }

    return l2Normalize(vec);
  });

  return { vocab, idf, vectors };
}

export function embedQueryTfIdf(query: string, model: TfIdfModel): number[] {
  const tokens = tokenize(query);
  const vec = new Array<number>(model.vocab.length).fill(0);
  if (tokens.length === 0 || model.vocab.length === 0) return vec;

  const vocabIndex = new Map(model.vocab.map((term, idx) => [term, idx]));
  const counts = new Map<string, number>();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }

  for (const [term, count] of counts.entries()) {
    const idx = vocabIndex.get(term);
    if (idx === undefined) continue;
    const tf = count / tokens.length;
    vec[idx] = tf * model.idf[idx];
  }

  return l2Normalize(vec);
}

/** Exact term-overlap ratio for Hybrid Search (Vector + Keyword). */
export function computeKeywordScore(
  query: string,
  text: string
): { score: number; matchedTerms: string[] } {
  const queryTerms = [...new Set(tokenize(query))];
  if (queryTerms.length === 0) return { score: 0, matchedTerms: [] };

  const docTerms = new Set(tokenize(text));
  const normalizedDoc = normalizeText(text);
  const matchedTerms = queryTerms.filter(
    (term) => docTerms.has(term) || normalizedDoc.includes(term)
  );

  return {
    score: matchedTerms.length / queryTerms.length,
    matchedTerms,
  };
}
