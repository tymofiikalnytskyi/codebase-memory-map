import Link from "next/link";

import { RepositoryRecord } from "@/lib/shared/types";

export function DemoPreview({ repository }: { repository: RepositoryRecord }) {
  return (
    <section className="page-section" id="demo">
      <div className="section-heading">
        <span className="eyebrow">Demo repository</span>
        <h2>A built-in workspace that shows the product at full strength.</h2>
        <p>
          The app comes with seeded data so recruiters and reviewers can explore the
          product immediately, even before API keys or database credentials are configured.
        </p>
      </div>
      <div className="demo-panel">
        <div className="demo-copy">
          <span className="demo-label">Seeded walkthrough</span>
          <h3>{repository.name}</h3>
          <p>{repository.tagline}</p>
          <ul className="inline-stat-list">
            <li>{repository.files.length} mapped files</li>
            <li>{repository.folders.length} architectural zones</li>
            <li>{repository.graph.edges.length} graph relationships</li>
          </ul>
        </div>
        <div className="demo-actions">
          <p>
            Walk through the map, open important files, and try the semantic search without
            needing external setup.
          </p>
          <Link href={`/repositories/${repository.id}`} className="button button-primary">
            Open the workspace
          </Link>
        </div>
      </div>
    </section>
  );
}
