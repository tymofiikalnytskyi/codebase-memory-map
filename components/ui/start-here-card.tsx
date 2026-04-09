import { RepositoryRecord } from "@/lib/shared/types";

export function StartHereCard({ repository }: { repository: RepositoryRecord }) {
  return (
    <div className="workspace-card">
      <span className="eyebrow">Start Here</span>
      <h3>Get oriented before opening the map or file details.</h3>
      <p>{repository.startHere.summary}</p>
      <div className="start-here-grid">
        <div className="workspace-subsection">
          <strong>Entry points</strong>
          <ul className="plain-list">
            {repository.startHere.entryPoints.map((entry) => (
              <li key={entry.title}>
                <span>{entry.title}</span>
                <small>{entry.detail}</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="workspace-subsection">
          <strong>What to follow</strong>
          <ul className="plain-list">
            {repository.startHere.criticalPaths.map((path) => (
              <li key={path}>
                <span>{path}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
