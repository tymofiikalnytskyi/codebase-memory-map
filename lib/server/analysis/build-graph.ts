import { FileRecord, FolderRecord, MapEdge, MapNode } from "@/lib/shared/types";

function folderNode(folder: FolderRecord, index: number): MapNode {
  const column = index % 4;
  return {
    id: folder.id,
    label: folder.name,
    kind: "folder",
    path: folder.path,
    summary: folder.summary,
    importance: Math.min(1, 0.4 + folder.fileIds.length * 0.08),
    group: "Folders",
    position: {
      x: 120 + column * 340,
      y: 100 + Math.floor(index / 4) * 320
    }
  };
}

function fileNode(file: FileRecord, index: number): MapNode {
  const kind = file.path.includes("route") || file.path.includes("page")
    ? "entry"
    : file.path.includes("service") || file.path.includes("lib/")
      ? "service"
      : "file";

  const column = index % 4;
  const row = Math.floor(index / 4);

  return {
    id: file.id,
    label: file.name,
    kind,
    path: file.path,
    summary: file.summary,
    importance: file.importance,
    group: file.folderPath,
    position: {
      x: 120 + column * 340,
      y: 340 + row * 250
    }
  };
}

export function buildGraph(files: FileRecord[], folders: FolderRecord[]): {
  nodes: MapNode[];
  edges: MapEdge[];
} {
  const nodes = [
    ...folders.map(folderNode),
    ...files.map(fileNode)
  ];

  const folderByPath = new Map(folders.map((folder) => [folder.path, folder.id]));
  const fileByPath = new Map(
    files.map((file) => [file.path.replace(/\.(ts|tsx|js|jsx)$/, ""), file.id])
  );

  const edges: MapEdge[] = [];

  for (const file of files) {
    const folderId = folderByPath.get(file.folderPath);

    if (folderId) {
      edges.push({
        id: `${folderId}-${file.id}`,
        source: folderId,
        target: file.id,
        label: "contains",
        type: "contains",
        strength: 0.5
      });
    }

    for (const importPath of file.imports) {
      const cleaned = importPath.replace(/^@\//, "").replace(/^\.\//, "").replace(/\.\.\//g, "");
      const targetId = fileByPath.get(cleaned) ?? fileByPath.get(`${cleaned}/index`);

      if (!targetId) {
        continue;
      }

      edges.push({
        id: `${file.id}-${targetId}-${cleaned}`,
        source: file.id,
        target: targetId,
        label: "imports",
        type: "imports",
        strength: 0.8
      });
    }
  }

  return { nodes, edges };
}
