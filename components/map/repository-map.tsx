"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  type Edge,
  type Node,
  type NodeMouseHandler
} from "reactflow";
import "reactflow/dist/style.css";

import { MemoryNode } from "@/components/map/memory-node";
import { RepositoryRecord } from "@/lib/shared/types";

type GraphMode = "overview" | "start-here" | "critical-path";

const edgePalette = {
  contains: "#c88d64",
  imports: "#5d79c5",
  entry: "#0d7a5f",
  "data-flow": "#db6f2f"
} as const;

function kindToClass(kind: string): string {
  switch (kind) {
    case "entry":
      return "rf-entry";
    case "service":
      return "rf-service";
    case "folder":
      return "rf-folder";
    case "feature":
      return "rf-feature";
    default:
      return "rf-file";
  }
}

function edgeTypeLabel(type: string): string {
  switch (type) {
    case "contains":
      return "Contains";
    case "imports":
      return "Imports";
    case "entry":
      return "Entry flow";
    case "data-flow":
      return "Data flow";
    default:
      return type;
  }
}

export function RepositoryMap({ repository }: { repository: RepositoryRecord }) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<GraphMode>("overview");
  const [showFolders, setShowFolders] = useState(true);
  const [showFiles, setShowFiles] = useState(true);
  const [showEntries, setShowEntries] = useState(true);
  const [showServices, setShowServices] = useState(true);
  const [importantOnly, setImportantOnly] = useState(false);
  const [collapseFolders, setCollapseFolders] = useState(false);

  const pathToNodeId = new Map(repository.graph.nodes.map((node) => [node.path, node.id]));
  const readingOrderIds = repository.startHere.suggestedReadingOrder
    .map((path) => pathToNodeId.get(path))
    .filter((value): value is string => Boolean(value));
  const guidedIds = new Set(
    mode === "start-here"
      ? readingOrderIds
      : mode === "critical-path"
        ? repository.graph.edges
            .filter((edge) => edge.type === "entry" || edge.type === "data-flow")
            .flatMap((edge) => [edge.source, edge.target])
        : []
  );

  const queryValue = query.trim().toLowerCase();
  const selectedNode = repository.graph.nodes.find((node) => node.id === selectedNodeId) ?? null;
  const connectedNodeIds = new Set<string>();

  if (selectedNodeId) {
    for (const edge of repository.graph.edges) {
      if (edge.source === selectedNodeId || edge.target === selectedNodeId) {
        connectedNodeIds.add(edge.source);
        connectedNodeIds.add(edge.target);
      }
    }
  }

  const visibleNodes = repository.graph.nodes.filter((node) => {
    if (node.kind === "folder" && !showFolders) return false;
    if (node.kind === "file" || node.kind === "feature") {
      if (!showFiles) return false;
    }
    if (node.kind === "entry" && !showEntries) return false;
    if (node.kind === "service" && !showServices) return false;
    if (importantOnly && node.importance < 0.84) return false;
    if (collapseFolders && node.kind !== "folder") return false;
    if (
      queryValue &&
      !`${node.label} ${node.path} ${node.summary} ${node.group ?? ""}`.toLowerCase().includes(queryValue)
    ) {
      return false;
    }
    return true;
  });

  const visibleNodeIds = new Set(visibleNodes.map((node) => node.id));

  const visibleEdges = repository.graph.edges.filter((edge) => {
    if (!visibleNodeIds.has(edge.source) || !visibleNodeIds.has(edge.target)) {
      return false;
    }
    if (selectedNodeId) {
      return (
        edge.source === selectedNodeId ||
        edge.target === selectedNodeId ||
        (connectedNodeIds.has(edge.source) && connectedNodeIds.has(edge.target))
      );
    }
    if (mode === "start-here") {
      return readingOrderIds.includes(edge.source) || readingOrderIds.includes(edge.target);
    }
    if (mode === "critical-path") {
      return edge.type === "entry" || edge.type === "data-flow";
    }
    return true;
  });

  const nodeMap = new Map(repository.graph.nodes.map((node) => [node.id, node]));
  const selectedFile = repository.files.find((file) => file.id === selectedNodeId) ?? null;
  const selectedFolder = repository.folders.find((folder) => folder.id === selectedNodeId) ?? null;
  const selectedConnections = visibleEdges
    .filter((edge) => selectedNodeId && (edge.source === selectedNodeId || edge.target === selectedNodeId))
    .map((edge) => {
      const otherId = edge.source === selectedNodeId ? edge.target : edge.source;
      return {
        edge,
        node: nodeMap.get(otherId)
      };
    })
    .filter(
      (item): item is {
        edge: (typeof repository.graph.edges)[number];
        node: (typeof repository.graph.nodes)[number];
      } => Boolean(item.node)
    );

  const selectedFolderFiles = selectedFolder
    ? repository.files.filter((file) => selectedFolder.fileIds.includes(file.id))
    : [];

  const nodeTypes = useMemo(() => ({ memory: MemoryNode }), []);

  const flowNodes: Node[] = visibleNodes.map((node) => {
    const isSelected = node.id === selectedNodeId;
    const isConnected = connectedNodeIds.has(node.id);
    const isGuided = guidedIds.has(node.id);
    const isMatched =
      queryValue.length > 0 &&
      `${node.label} ${node.path} ${node.summary}`.toLowerCase().includes(queryValue);
    const isDimmed =
      Boolean(selectedNodeId) &&
      !isSelected &&
      !isConnected &&
      !isGuided;

    const folderOffset = node.kind === "folder" ? 0 : 140;
    const groupIndex = Math.max(
      0,
      Array.from(new Set(visibleNodes.map((entry) => entry.group ?? "Ungrouped"))).indexOf(
        node.group ?? "Ungrouped"
      )
    );

    return {
      id: node.id,
      type: "memory",
      position: {
        x: node.position.x + (groupIndex % 3) * 16,
        y: node.position.y + folderOffset
      },
      draggable: false,
      selectable: true,
      data: {
        kind: node.kind,
        label: node.label,
        path: node.path,
        summary: node.summary,
        className: [
          "graph-node",
          kindToClass(node.kind),
          isSelected ? "is-selected" : "",
          isConnected ? "is-connected" : "",
          isGuided ? "is-guided" : "",
          isMatched ? "is-matched" : "",
          isDimmed ? "is-dimmed" : ""
        ]
          .filter(Boolean)
          .join(" ")
      }
    };
  });

  const flowEdges: Edge[] = visibleEdges.map((edge) => {
    const isSelected =
      selectedNodeId && (edge.source === selectedNodeId || edge.target === selectedNodeId);
    const isGuided =
      mode !== "overview" && guidedIds.has(edge.source) && guidedIds.has(edge.target);
    const isDimmed = Boolean(selectedNodeId) && !isSelected;

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: isSelected ? edge.label : undefined,
      animated: edge.type === "data-flow" || isGuided,
      style: {
        strokeWidth: isSelected ? 2.8 : isGuided ? 2.2 : 1.2 + edge.strength,
        stroke: edgePalette[edge.type],
        opacity: isDimmed ? 0.22 : 0.7
      },
      labelStyle: {
        fill: isSelected ? "#f0ece3" : "#8ba0c7",
        fontSize: isSelected ? 12 : 10
      }
    };
  });

  const onNodeClick: NodeMouseHandler = (_event, node) => {
    setSelectedNodeId((current) => (current === node.id ? null : node.id));
  };

  return (
    <div className="map-explorer">
      <div className="map-panel">
        <div className="map-panel-header">
          <div className="map-legend">
            <span><i className="legend-swatch legend-entry" /> Entry</span>
            <span><i className="legend-swatch legend-service" /> Service</span>
            <span><i className="legend-swatch legend-folder" /> Folder</span>
            <span><i className="legend-swatch legend-feature" /> Feature</span>
          </div>
          <p>Read-only map. Pan, zoom, filter, and click nodes to inspect the architecture.</p>
        </div>

        <div className="graph-toolbar">
          <div className="graph-toolbar-group">
            <span className="graph-toolbar-label">Mode</span>
            <button
              type="button"
              className={`graph-chip ${mode === "overview" ? "is-active" : ""}`}
              onClick={() => setMode("overview")}
            >
              Overview
            </button>
            <button
              type="button"
              className={`graph-chip ${mode === "start-here" ? "is-active" : ""}`}
              onClick={() => setMode("start-here")}
            >
              Start Here
            </button>
            <button
              type="button"
              className={`graph-chip ${mode === "critical-path" ? "is-active" : ""}`}
              onClick={() => setMode("critical-path")}
            >
              Critical Path
            </button>
          </div>

          <div className="graph-toolbar-group">
            <span className="graph-toolbar-label">Focus</span>
            <input
              className="graph-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search graph concepts"
            />
          </div>

          <div className="graph-toolbar-group">
            <span className="graph-toolbar-label">Filters</span>
            <button
              type="button"
              className={`graph-chip ${showFolders ? "is-active" : ""}`}
              onClick={() => setShowFolders((value) => !value)}
            >
              Folders
            </button>
            <button
              type="button"
              className={`graph-chip ${showFiles ? "is-active" : ""}`}
              onClick={() => setShowFiles((value) => !value)}
            >
              Files
            </button>
            <button
              type="button"
              className={`graph-chip ${showEntries ? "is-active" : ""}`}
              onClick={() => setShowEntries((value) => !value)}
            >
              Entries
            </button>
            <button
              type="button"
              className={`graph-chip ${showServices ? "is-active" : ""}`}
              onClick={() => setShowServices((value) => !value)}
            >
              Services
            </button>
            <button
              type="button"
              className={`graph-chip ${importantOnly ? "is-active" : ""}`}
              onClick={() => setImportantOnly((value) => !value)}
            >
              High importance
            </button>
            <button
              type="button"
              className={`graph-chip ${collapseFolders ? "is-active" : ""}`}
              onClick={() => setCollapseFolders((value) => !value)}
            >
              Collapse folders
            </button>
          </div>
        </div>

        <div className="map-surface">
          <ReactFlowProvider>
            <ReactFlow
              fitView
              fitViewOptions={{ padding: 0.18, maxZoom: 1.1, minZoom: 0.35 }}
              nodes={flowNodes}
              edges={flowEdges}
              nodeTypes={nodeTypes}
              minZoom={0.25}
              maxZoom={1.8}
              onNodeClick={onNodeClick}
              proOptions={{ hideAttribution: true }}
              nodesConnectable={false}
              nodesDraggable={false}
              panOnDrag
              elementsSelectable
            >
              <Controls />
              <Background gap={22} color="rgba(255, 255, 255, 0.08)" />
            </ReactFlow>
          </ReactFlowProvider>
        </div>
      </div>

      <aside className="map-drawer workspace-card">
        <span className="eyebrow">Graph details</span>
        {selectedNode ? (
          <>
            <h3>{selectedNode.label}</h3>
            <p>{selectedNode.summary}</p>
            <div className="drawer-meta">
              <span>{selectedNode.kind}</span>
              <span>{Math.round(selectedNode.importance * 100)}% importance</span>
              <span>{selectedNode.group ?? "Ungrouped"}</span>
            </div>

            <div className="drawer-section">
              <strong>Path</strong>
              <p>{selectedNode.path}</p>
            </div>

            {selectedFile ? (
              <>
                <div className="drawer-section">
                  <strong>Why it matters</strong>
                  <p>{selectedFile.purpose}</p>
                </div>
                <div className="drawer-section">
                  <strong>Key functions</strong>
                  <div className="chip-row">
                    {selectedFile.functions.length > 0 ? (
                      selectedFile.functions.map((item) => (
                        <span key={item} className="chip">
                          {item}
                        </span>
                      ))
                    ) : (
                      <span className="chip">No named functions detected</span>
                    )}
                  </div>
                </div>
              </>
            ) : null}

            {selectedFolder ? (
              <div className="drawer-section">
                <strong>Contained files</strong>
                <div className="stack-list">
                  {selectedFolderFiles.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      className="stack-list-item"
                      onClick={() => setSelectedNodeId(file.id)}
                    >
                      <strong>{file.path}</strong>
                      <span>{file.summary}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="drawer-section">
              <strong>Connected modules</strong>
              <div className="stack-list">
                {selectedConnections.length > 0 ? (
                  selectedConnections.map(({ edge, node }) => (
                    <button
                      key={edge.id}
                      type="button"
                      className="stack-list-item"
                      onClick={() => setSelectedNodeId(node.id)}
                    >
                      <strong>{node.label}</strong>
                      <span>{edgeTypeLabel(edge.type)}: {edge.label}</span>
                    </button>
                  ))
                ) : (
                  <div className="stack-list-item">
                    <strong>No direct graph connections surfaced.</strong>
                    <span>This node is currently isolated by the active filters or current graph data.</span>
                  </div>
                )}
              </div>
            </div>

            <div className="drawer-actions">
              {selectedFile ? (
                <Link href={`/repositories/${repository.id}/file/${selectedFile.id}`} className="button button-primary">
                  Open file memory
                </Link>
              ) : null}
              <button type="button" className="button button-secondary" onClick={() => setSelectedNodeId(null)}>
                Clear focus
              </button>
            </div>
          </>
        ) : (
          <>
            <h3>Explore the architecture</h3>
            <p>Select a node to inspect its role, neighboring modules, and where to go next.</p>

            <div className="drawer-section">
              <strong>Recommended ways to use the graph</strong>
              <ul className="plain-list">
                <li>
                  <span>Use `Start Here` to follow the suggested reading order for a new contributor.</span>
                </li>
                <li>
                  <span>Use `Critical Path` to focus on request-to-service execution flow.</span>
                </li>
                <li>
                  <span>Search for concepts like auth, checkout, routing, session, or worker.</span>
                </li>
              </ul>
            </div>

            <div className="drawer-section">
              <strong>Top guided files</strong>
              <div className="stack-list">
                {readingOrderIds.slice(0, 4).map((nodeId) => {
                  const node = nodeMap.get(nodeId);
                  if (!node) {
                    return null;
                  }

                  return (
                    <button
                      key={node.id}
                      type="button"
                      className="stack-list-item"
                      onClick={() => setSelectedNodeId(node.id)}
                    >
                      <strong>{node.label}</strong>
                      <span>{node.path}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
