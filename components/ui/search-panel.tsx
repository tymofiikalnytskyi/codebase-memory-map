"use client";

import Link from "next/link";
import { useState } from "react";

import { SearchResult } from "@/lib/shared/types";

export function SearchPanel({ repositoryId }: { repositoryId: string }) {
  const [query, setQuery] = useState("where is authentication handled?");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  async function runSearch() {
    setLoading(true);

    const response = await fetch(
      `/api/repositories/${repositoryId}/search?q=${encodeURIComponent(query)}`
    );
    const payload = (await response.json()) as { results: SearchResult[] };

    setResults(payload.results);
    setLoading(false);
  }

  return (
    <div className="workspace-card">
      <span className="eyebrow">Search</span>
      <h3>Ask an architecture question.</h3>
      <p className="workspace-supporting-copy">
        Use this when you know the concept you care about, but not the file path yet.
      </p>
      <div className="search-box">
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
        <button type="button" className="button button-secondary" onClick={runSearch}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>
      <div className="stack-list">
        {results.length === 0 ? (
          <div className="stack-list-item">
            <strong>No results yet.</strong>
            <span>Try “where is authentication handled?” or “how does checkout work?”</span>
          </div>
        ) : null}
        {results.map((result) => (
          <Link
            key={result.id}
            href={`/repositories/${repositoryId}/file/${result.id}`}
            className="stack-list-item"
          >
            <strong>{result.path}</strong>
            <span>{result.excerpt}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
