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
    </main>
  );
}
