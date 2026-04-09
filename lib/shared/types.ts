export type RepositorySourceType = "github" | "upload" | "demo";

export type MapNodeKind = "folder" | "file" | "entry" | "service" | "feature";

export interface RepositoryInput {
  name: string;
  sourceType: RepositorySourceType;
  sourceUrl?: string;
  uploadLabel?: string;
}

export interface FileRecord {
  id: string;
  path: string;
  name: string;
  extension: string;
  folderPath: string;
  language: string;
  content: string;
  imports: string[];
  exports: string[];
  functions: string[];
  summary: string;
  purpose: string;
  relationships: string[];
  importance: number;
}

export interface FolderRecord {
  id: string;
  path: string;
  name: string;
  summary: string;
  fileIds: string[];
}

export interface MapNode {
  id: string;
  label: string;
  kind: MapNodeKind;
  path: string;
  summary: string;
  importance: number;
  group?: string;
  position: {
    x: number;
    y: number;
  };
}

export interface MapEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  type: "contains" | "imports" | "entry" | "data-flow";
  strength: number;
}

export interface StartHereSection {
  title: string;
  detail: string;
}

export interface StartHereGuide {
  headline: string;
  summary: string;
  entryPoints: StartHereSection[];
  coreSystems: StartHereSection[];
  suggestedReadingOrder: string[];
  criticalPaths: string[];
}

export interface SearchResult {
  id: string;
  title: string;
  path: string;
  score: number;
  reason: string;
  excerpt: string;
}

export interface RepositoryRecord {
  id: string;
  name: string;
  sourceType: RepositorySourceType;
  sourceUrl?: string;
  createdAt: string;
  tagline: string;
  overview: string;
  architecture: string;
  files: FileRecord[];
  folders: FolderRecord[];
  graph: {
    nodes: MapNode[];
    edges: MapEdge[];
  };
  startHere: StartHereGuide;
}

export interface AnalyzeRepositoryResult {
  repository: RepositoryRecord;
}
