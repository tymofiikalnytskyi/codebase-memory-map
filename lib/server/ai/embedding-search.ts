import { FileRecord, SearchResult } from "@/lib/shared/types";

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "do",
  "does",
  "for",
  "handled",
  "how",
  "i",
  "in",
  "is",
  "it",
  "of",
  "the",
  "through",
  "to",
  "what",
  "where"
]);

const CONCEPT_SYNONYMS: Record<string, string[]> = {
  auth: ["auth", "authentication", "login", "session", "token", "access", "identity"],
  checkout: ["checkout", "cart", "purchase", "payment", "order", "commerce"],
  dataflow: ["data flow", "flow", "pipeline", "request", "request flow", "lifecycle"],
  routing: ["route", "routing", "page", "layout", "navigation", "entry"],
  worker: ["worker", "queue", "job", "background", "async", "fulfillment"],
  database: ["db", "database", "persist", "persistence", "storage", "save"],
  api: ["api", "endpoint", "route", "handler", "request"],
  search: ["search", "query", "semantic", "find"]
};

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function tokenize(query: string): string[] {
  return normalizeText(query)
    .split(/\s+/)
    .filter((term) => term && !STOP_WORDS.has(term));
}

function expandTerms(query: string): string[] {
  const normalizedQuery = normalizeText(query);
  const terms = new Set(tokenize(query));

  for (const aliases of Object.values(CONCEPT_SYNONYMS)) {
    if (aliases.some((alias) => normalizedQuery.includes(normalizeText(alias)))) {
      for (const alias of aliases) {
        for (const token of tokenize(alias)) {
          terms.add(token);
        }
      }
    }
  }

  return Array.from(terms);
}

function countMatches(value: string, terms: string[]): number {
  const normalizedValue = normalizeText(value);

  return terms.reduce((score, term) => score + (normalizedValue.includes(term) ? 1 : 0), 0);
}

function buildReasons(file: FileRecord, terms: string[]): string[] {
  const reasons: string[] = [];

  if (countMatches(file.path, terms) > 0) {
    reasons.push("path");
  }
  if (countMatches(file.summary, terms) > 0) {
    reasons.push("summary");
  }
  if (countMatches(file.purpose, terms) > 0) {
    reasons.push("purpose");
  }
  if (countMatches(file.functions.join(" "), terms) > 0) {
    reasons.push("key functions");
  }
  if (countMatches(file.relationships.join(" "), terms) > 0) {
    reasons.push("relationships");
  }

  return reasons;
}

function scoreFile(query: string, file: FileRecord): { score: number; reasons: string[] } {
  const terms = expandTerms(query);
  const fullText = [
    file.path,
    file.name,
    file.summary,
    file.purpose,
    file.functions.join(" "),
    file.relationships.join(" "),
    file.imports.join(" "),
    file.exports.join(" "),
    file.content
  ].join(" ");

  const pathMatches = countMatches(`${file.path} ${file.name}`, terms);
  const summaryMatches = countMatches(file.summary, terms);
  const purposeMatches = countMatches(file.purpose, terms);
  const functionMatches = countMatches(file.functions.join(" "), terms);
  const relationshipMatches = countMatches(file.relationships.join(" "), terms);
  const importMatches = countMatches(file.imports.join(" "), terms);
  const contentMatches = countMatches(fullText, terms);

  const score =
    pathMatches * 6 +
    summaryMatches * 5 +
    purposeMatches * 4 +
    functionMatches * 4 +
    relationshipMatches * 3 +
    importMatches * 2 +
    contentMatches +
    file.importance * 2.5;

  return { score, reasons: buildReasons(file, terms) };
}

export function searchRepository(query: string, files: FileRecord[]): SearchResult[] {
  const terms = expandTerms(query);

  const scoredResults = files
    .map((file) => {
      const { score, reasons } = scoreFile(query, file);
      const reasonSuffix =
        reasons.length > 0 ? `Matched in ${reasons.join(", ")}.` : "Matched on file context.";

      return {
        id: file.id,
        title: file.name,
        path: file.path,
        score,
        reason: `${reasonSuffix} Consider it because it carries ${Math.round(file.importance * 100)}% importance in this map.`,
        excerpt:
          countMatches(file.purpose, terms) > 0 || countMatches(file.summary, terms) === 0
            ? file.purpose
            : file.summary
      } satisfies SearchResult;
    })
    .sort((a, b) => b.score - a.score);

  const topScore = scoredResults[0]?.score ?? 0;
  const minimumScore = Math.max(6, topScore * 0.22);

  return scoredResults.filter((result) => result.score >= minimumScore).slice(0, 8);
}
