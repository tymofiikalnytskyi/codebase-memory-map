import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="file-page">
      <div className="workspace-card">
        <span className="eyebrow">Not found</span>
        <h1>This repository view does not exist.</h1>
        <p>
          The workspace may not have been ingested yet, or the route points to a file that
          is no longer in the current map.
        </p>
        <Link href="/" className="button button-primary">
          Return home
        </Link>
      </div>
    </main>
  );
}
