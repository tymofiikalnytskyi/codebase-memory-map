import { buildGraph } from "@/lib/server/analysis/build-graph";
import { parseCodebase } from "@/lib/server/analysis/parse-codebase";
import { buildRepositoryNarrative } from "@/lib/server/ai/summarize-repository";
import { persistRepository } from "@/lib/server/db/repositories";
import { fetchGitHubRepository, RemoteRepositoryFile } from "@/lib/server/github/fetch-repository";
import { upsertRepository } from "@/lib/server/storage/in-memory-store";
import { AnalyzeRepositoryResult, RepositoryInput, RepositoryRecord } from "@/lib/shared/types";

function createRepositoryId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

export async function analyzeRepository(
  repositoryInput: RepositoryInput,
  uploadedFiles: RemoteRepositoryFile[] = []
): Promise<AnalyzeRepositoryResult> {
  const githubFiles =
    repositoryInput.sourceType === "github" && repositoryInput.sourceUrl
      ? await fetchGitHubRepository(repositoryInput.sourceUrl)
      : [];
  const sourceFiles = githubFiles.length > 0 ? githubFiles : uploadedFiles;

  if (sourceFiles.length === 0) {
    throw new Error(
      "No analyzable source files were found. Try a JavaScript/TypeScript-heavy repository or upload a JSON file of { path, content } records."
    );
  }
  const { files, folders } = parseCodebase(repositoryInput, sourceFiles);
  const graph = buildGraph(files, folders);
  const narrative = await buildRepositoryNarrative(repositoryInput, files, folders);

  const repository: RepositoryRecord = {
    id: createRepositoryId(repositoryInput.name || "repository"),
    name: repositoryInput.name,
    sourceType: repositoryInput.sourceType,
    sourceUrl: repositoryInput.sourceUrl,
    createdAt: new Date().toISOString(),
    tagline: narrative.tagline,
    overview: narrative.overview,
    architecture: narrative.architecture,
    startHere: narrative.startHere,
    folders,
    files,
    graph
  };

  upsertRepository(repository);
  await persistRepository(repository);

  return { repository };
}
