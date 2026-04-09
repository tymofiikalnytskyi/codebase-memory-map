import { FileRecord } from "@/lib/shared/types";

export function FileDetailView({
  file
}: {
  file: FileRecord;
}) {
  return (
    <div className="file-detail-layout">
      <section className="workspace-card file-detail-hero">
        <span className="eyebrow">File memory</span>
        <h1>{file.path}</h1>
        <p>{file.purpose}</p>
        <div className="inline-stat-list">
          <span>{file.language}</span>
          <span>{file.functions.length} functions</span>
          <span>{file.imports.length} imports</span>
          <span>Importance {Math.round(file.importance * 100)}%</span>
        </div>
      </section>

      <section className="file-detail-grid">
        <article className="workspace-card">
          <span className="eyebrow">Purpose</span>
          <h2>What this file is responsible for</h2>
          <p>{file.summary}</p>
          <p>{file.purpose}</p>
        </article>

        <article className="workspace-card">
          <span className="eyebrow">Key functions</span>
          <div className="chip-row">
            {file.functions.length > 0 ? (
              file.functions.map((fn) => <span key={fn} className="chip">{fn}</span>)
            ) : (
              <span className="chip">No named functions detected</span>
            )}
          </div>
        </article>

        <article className="workspace-card">
          <span className="eyebrow">Relationships</span>
          <ul className="plain-list">
            {file.relationships.map((relationship) => (
              <li key={relationship}>
                <span>{relationship}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="workspace-card">
          <span className="eyebrow">Imports</span>
          <div className="chip-row">
            {file.imports.map((entry) => (
              <span key={entry} className="chip">
                {entry}
              </span>
            ))}
          </div>
        </article>

        <article className="workspace-card file-code-card">
          <span className="eyebrow">Source preview</span>
          <pre>
            <code>{file.content}</code>
          </pre>
        </article>
      </section>
    </div>
  );
}
