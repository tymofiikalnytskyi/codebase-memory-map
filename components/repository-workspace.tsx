import Link from "next/link";

import { SearchPanel } from "@/components/ui/search-panel";
import { StartHereCard } from "@/components/ui/start-here-card";
import { RepositoryRecord } from "@/lib/shared/types";

export function RepositoryWorkspace({ repository }: { repository: RepositoryRecord }) {
  const topFiles = [...repository.files].sort((a, b) => b.importance - a.importance).slice(0, 4);
  const primaryFile = topFiles[0] ?? repository.files[0];

  return (
    <div className="workspace-shell">
      <section className="workspace-overview-hero workspace-card">
        <div className="workspace-overview-copy">
          <span className="eyebrow">Overview</span>
          <h1>{repository.name}</h1>
          <p>{repository.overview}</p>
          <div className="drawer-actions">
            <Link href={`/repositories/${repository.id}/map`} className="button button-primary">
              Open architecture map
            </Link>
            <Link href={`/repositories/${repository.id}/file/${primaryFile?.id}`} className="button button-secondary">
              Open key file
            </Link>
          </div>
        </div>
        <div className="workspace-metrics">
          <div>
            <span>Mapped files</span>
            <strong>{repository.files.length}</strong>
          </div>
          <div>
            <span>Folders</span>
            <strong>{repository.folders.length}</strong>
          </div>
          <div>
            <span>Relationships</span>
            <strong>{repository.graph.edges.length}</strong>
          </div>
        </div>
      </section>

      <section className="workspace-overview-grid">
        <StartHereCard repository={repository} />

        <div className="workspace-card workspace-card-compact workspace-architecture-card">
          <span className="eyebrow">Architecture</span>
          <h3>Each page now has one clear job.</h3>
          <p>{repository.architecture}</p>
          <div className="workspace-architecture-points">
            <div>
              <strong>Overview page</strong>
              <span>Use this page to orient yourself, choose a starting point, and identify important modules.</span>
            </div>
            <div>
              <strong>Map page</strong>
              <span>Use the dedicated map for structure, relationships, and guided exploration.</span>
            </div>
            <div>
              <strong>File page</strong>
              <span>Use file memory when you want purpose, functions, imports, and source context.</span>
            </div>
          </div>
          <div className="drawer-actions">
            <Link href={`/repositories/${repository.id}/map`} className="button button-primary">
              Launch map
            </Link>
          </div>
        </div>
      </section>

      <section className="workspace-search-section">
        <SearchPanel repositoryId={repository.id} />
      </section>

      <section className="workspace-files-section">
        <div className="section-heading workspace-section-heading">
          <span className="eyebrow">Important files</span>
          <h2>Read these first</h2>
          <p>
            These files are the highest-signal places to understand routing, request flow,
            and core business logic.
          </p>
        </div>
        <div className="workspace-file-grid">
          {topFiles.map((file) => (
            <Link
              key={file.id}
              href={`/repositories/${repository.id}/file/${file.id}`}
              className="workspace-file-card"
            >
              <span className="workspace-file-meta">
                {file.language} · {Math.round(file.importance * 100)}% importance
              </span>
              <strong>{file.path}</strong>
              <p>{file.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
