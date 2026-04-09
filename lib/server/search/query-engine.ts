import { searchRepository } from "@/lib/server/ai/embedding-search";
import { RepositoryRecord, SearchResult } from "@/lib/shared/types";

export async function runRepositoryQuery(
  repository: RepositoryRecord,
  query: string
): Promise<SearchResult[]> {
  return searchRepository(query, repository.files);
}
