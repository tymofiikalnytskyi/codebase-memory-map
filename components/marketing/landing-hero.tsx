import Link from "next/link";

export function LandingHero() {
  return (
    <section className="hero-panel">
      <div className="hero-copy">
        <div className="hero-kicker-row">
          <span className="eyebrow">Developer intelligence platform</span>
          <span className="hero-inline-note">Static analysis + AI summaries + semantic search</span>
        </div>
        <h1>Read the architecture first. Read the source second.</h1>
        <p>
          Codebase Memory Map turns a repository into an explorable system diagram with
          onboarding guidance, dependency context, and plain-English answers to questions
          like “where is auth handled?” or “how does checkout move through the app?”
        </p>
        <div className="hero-actions">
          <a href="#ingest" className="button button-primary">
            Build a map
          </a>
          <Link href="/repositories/demo-repo" className="button button-secondary">
            Enter demo workspace
          </Link>
        </div>
        <div className="hero-metric-strip">
          <div>
            <span>Use case</span>
            <strong>Repo onboarding</strong>
          </div>
          <div>
            <span>Focus</span>
            <strong>System understanding</strong>
          </div>
          <div>
            <span>Output</span>
            <strong>Map + search + summaries</strong>
          </div>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-console">
          <div className="console-toolbar">
            <span />
            <span />
            <span />
          </div>
          <div className="console-block">
            <small>analysis.start_here</small>
            <strong>Recommended reading sequence</strong>
            <p>app shell / auth boundary / primary API route / orchestration service</p>
          </div>
          <div className="console-block">
            <small>critical_path</small>
            <strong>Checkout API {"->"} Order Orchestrator {"->"} Fulfillment Worker</strong>
          </div>
          <div className="console-grid">
            <div className="signal-card">
              <span>Nodes surfaced</span>
              <strong>Folders + files + services</strong>
            </div>
            <div className="signal-card">
              <span>Search mode</span>
              <strong>Plain language</strong>
            </div>
            <div className="signal-card">
              <span>Summary tone</span>
              <strong>Simple English</strong>
            </div>
            <div className="signal-card">
              <span>Best for</span>
              <strong>First 30 minutes in repo</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
