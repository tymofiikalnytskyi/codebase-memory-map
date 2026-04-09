import { FileRecord, SearchResult } from "@/lib/shared/types";

function scoreTermMatch(query: string, file: FileRecord): number {
  const haystack = `${file.path} ${file.summary} ${file.purpose} ${file.functions.join(" ")} ${file.relationships.join(" ")}`.toLowerCase();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  return terms.reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0);
}

export function searchRepository(query: string, files: FileRecord[]): SearchResult[] {
  return files
    .map((file) => {
      const score = scoreTermMatch(query, file) + file.importance;

      return {
        id: file.id,
        title: file.name,
        path: file.path,
        score,
        reason: `Matched on file purpose, summary, and ${file.imports.length} import relationship${file.imports.length === 1 ? "" : "s"}.`,
        excerpt: file.purpose
      } satisfies SearchResult;
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}
