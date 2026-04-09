import Link from "next/link";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="app-shell">
      <header className="site-header">
        <div className="header-rail">
          <Link href="/" className="brand-lockup">
            <span className="brand-mark">[CM]</span>
            <span>
              <strong>Codebase Memory Map</strong>
              <small>Repository intelligence for first-pass understanding.</small>
            </span>
          </Link>
          <span className="header-status">MVP / full-stack / AI-assisted</span>
        </div>
        <div className="header-rail">
          <nav className="site-nav">
            <a href="#features">System</a>
            <a href="#demo">Workspace</a>
            <a href="#ingest">Ingest</a>
          </nav>
          <Link href="/repositories/demo-repo" className="button button-secondary">
            Open demo
          </Link>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="site-footer-copy">
          <strong>Tymofii Kalnytskyi</strong>
          <span>CS &amp; AI Student @ Adelphi University</span>
        </div>
        <div className="site-footer-meta">
          <a href="https://github.com/tymofiikalnytskyi" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/tym-kalnytskyi-15792721b/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
          <span>MIT - feel free to use this as a starting point for your own projects.</span>
        </div>
      </footer>
    </main>
  );
}
