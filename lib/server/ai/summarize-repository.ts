import { generateSummary } from "@/lib/server/ai/provider";
import { FileRecord, FolderRecord, RepositoryInput, StartHereGuide } from "@/lib/shared/types";

export async function buildRepositoryNarrative(
  repositoryInput: RepositoryInput,
  files: FileRecord[],
  folders: FolderRecord[]
): Promise<{
  tagline: string;
  overview: string;
  architecture: string;
  startHere: StartHereGuide;
}> {
  const fileCount = files.length;
  const folderCount = folders.length;
  const topFiles = [...files].sort((a, b) => b.importance - a.importance).slice(0, 5);
  const entryPoints = topFiles.filter((file) =>
    /page|layout|route|index|main|server|app/i.test(file.path)
  );
  const fallbackOverview = `${repositoryInput.name} appears to organize its logic around ${folders
    .slice(0, 4)
    .map((folder) => folder.name)
    .join(", ")}. The analysis prioritizes entry points, frequently connected modules, and files that anchor important system behavior.`;
  const fallbackArchitecture = `The repository separates UI, domain logic, and supporting infrastructure into distinct modules. The most influential files are ${topFiles
    .map((file) => file.path)
    .slice(0, 3)
    .join(", ")}, which suggests a layered flow from request entry points into reusable services.`;
  const [overview, architecture] = await Promise.all([
    generateSummary({
      prompt: `Summarize the repository ${repositoryInput.name} for a new engineer.`,
      fallback: fallbackOverview
    }),
    generateSummary({
      prompt: `Explain the architecture of ${repositoryInput.name} from the analyzed file structure.`,
      fallback: fallbackArchitecture
    })
  ]);

  return {
    tagline: `${repositoryInput.name} is mapped into ${folderCount} folders and ${fileCount} files with highlighted architectural relationships.`,
    overview,
    architecture,
    startHere: {
      headline: "Begin with the highest-importance entry points, then follow imports into domain modules.",
      summary:
        "This generated onboarding guide surfaces the files most likely to explain how the application boots, handles requests, and organizes shared logic.",
      entryPoints: (entryPoints.length > 0 ? entryPoints : topFiles.slice(0, 3)).map((file) => ({
        title: file.path,
        detail: file.purpose
      })),
      coreSystems: topFiles.slice(0, 3).map((file) => ({
        title: file.path,
        detail: file.summary
      })),
      suggestedReadingOrder: topFiles.map((file) => file.path),
      criticalPaths: [
        "Follow imports from entry points to identify the main orchestration path.",
        "Look at high-importance shared modules to understand system-wide rules.",
        "Use semantic search to jump straight to concepts like auth, state, routing, or data flow."
      ]
    }
  };
}
