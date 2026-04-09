import { createHash } from "crypto";

import { FileRecord, FolderRecord, RepositoryInput } from "@/lib/shared/types";
import { RemoteRepositoryFile } from "@/lib/server/github/fetch-repository";

function hashId(value: string): string {
  return createHash("sha1").update(value).digest("hex").slice(0, 12);
}

function detectLanguage(path: string): string {
  if (path.endsWith(".tsx")) return "TypeScript React";
  if (path.endsWith(".ts")) return "TypeScript";
  if (path.endsWith(".jsx")) return "JavaScript React";
  if (path.endsWith(".js")) return "JavaScript";
  if (path.endsWith(".py")) return "Python";
  if (path.endsWith(".md")) return "Markdown";
  if (path.endsWith(".json")) return "JSON";
  return "Source";
}

function extractSymbols(content: string, expression: RegExp): string[] {
  return Array.from(content.matchAll(expression)).map((match) => match[1]);
}

function extractImports(content: string): string[] {
  return Array.from(
    content.matchAll(/from\s+["']([^"']+)["']|import\(["']([^"']+)["']\)/g)
  ).map((match) => match[1] ?? match[2]);
}

function summarizePurpose(path: string, functions: string[]): string {
  const leaf = path.split("/").pop() ?? path;

  if (leaf.includes("route")) {
    return "This file handles incoming requests and coordinates business logic for an API boundary.";
  }

  if (leaf.includes("page") || leaf.includes("layout")) {
    return "This file defines a user-facing entry point that shapes the app experience and composes UI flows.";
  }

  if (path.includes("auth")) {
    return "This file contributes to authentication and access control behavior across the application.";
  }

  if (path.includes("orders") || path.includes("checkout")) {
    return "This file supports an order or checkout workflow and likely contains important domain behavior.";
  }

  if (functions.length > 0) {
    return `This file exposes ${functions.slice(0, 3).join(", ")} and supports one focused part of the system.`;
  }

  return "This file contributes a focused piece of application behavior or shared infrastructure.";
}

export function parseCodebase(
  repositoryInput: RepositoryInput,
  files: RemoteRepositoryFile[]
): { files: FileRecord[]; folders: FolderRecord[] } {
  const parsedFiles = files.map((file) => {
    const functions = extractSymbols(
      file.content,
      /(?:function|const|async function)\s+([A-Za-z0-9_]+)/g
    );
    const exports = extractSymbols(file.content, /export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/g);
    const imports = extractImports(file.content);
    const pathParts = file.path.split("/");
    const name = pathParts[pathParts.length - 1] ?? file.path;
    const folderPath = pathParts.slice(0, -1).join("/") || ".";
    const extension = name.includes(".") ? name.split(".").pop() ?? "" : "";
    const purpose = summarizePurpose(file.path, functions);

    return {
      id: `file-${hashId(`${repositoryInput.name}:${file.path}`)}`,
      path: file.path,
      name,
      extension,
      folderPath,
      language: detectLanguage(file.path),
      content: file.content.slice(0, 5000),
      imports,
      exports,
      functions,
      summary: `${name} contains ${functions.length > 0 ? functions.slice(0, 3).join(", ") : "supporting logic"} and imports ${imports.length} dependency${imports.length === 1 ? "" : "ies"}.`,
      purpose,
      relationships: imports.slice(0, 4).map(
        (dependency) => `Depends on ${dependency} to complete its main responsibility.`
      ),
      importance: Math.min(1, 0.35 + imports.length * 0.08 + functions.length * 0.05)
    } satisfies FileRecord;
  });

  const foldersByPath = new Map<string, FolderRecord>();

  for (const file of parsedFiles) {
    if (!foldersByPath.has(file.folderPath)) {
      foldersByPath.set(file.folderPath, {
        id: `folder-${hashId(`${repositoryInput.name}:${file.folderPath}`)}`,
        path: file.folderPath,
        name: file.folderPath.split("/").pop() ?? file.folderPath,
        summary: `${file.folderPath} groups related source files into a feature or infrastructure area.`,
        fileIds: []
      });
    }

    foldersByPath.get(file.folderPath)?.fileIds.push(file.id);
  }

  return {
    files: parsedFiles,
    folders: Array.from(foldersByPath.values())
  };
}
