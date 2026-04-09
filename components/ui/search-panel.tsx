"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { SearchResult } from "@/lib/shared/types";

const EXAMPLE_QUERIES = [
  "where is authentication handled?",
  "how does checkout work?",
  "what runs in the background?"
];

export function SearchPanel({ repositoryId }: { repositoryId: string }) {
  const [query, setQuery] = useState("where is authentication handled?");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  async function runSearch(nextQuery = query) {
    const trimmedQuery = nextQuery.trim();

    if (!trimmedQuery) {
      setError("Enter a question to search the repository.");
      setResults([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/repositories/${repositoryId}/search?q=${encodeURIComponent(trimmedQuery)}`
      );

      if (!response.ok) {
        throw new Error("Search failed. Please try again.");
      }

      const payload = (await response.json()) as { results: SearchResult[] };

      setResults(payload.results);
    } catch (searchError) {
      setResults([]);
      setError(
        searchError instanceof Error ? searchError.message : "Search failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch();
  }

  return (
    <div className="workspace-card">
      <span className="eyebrow">Search</span>
      <h3>Ask an architecture question.</h3>
      <p className="workspace-supporting-copy">
        Use this when you know the concept you care about, but not the file path yet.
      </p>
      <div className="chip-row">
        {EXAMPLE_QUERIES.map((exampleQuery) => (
          <button
            key={exampleQuery}
            type="button"
            className="ghost-chip"
            onClick={() => {
              setQuery(exampleQuery);
              void runSearch(exampleQuery);
            }}
          >
            {exampleQuery}
          </button>
        ))}
      </div>
      <form className="search-box" onSubmit={handleSubmit}>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ask about auth, checkout, routing, workers, or data flow"
        />
        <button
          type="submit"
          className="button button-secondary"
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>
      {error ? <p className="status-note">{error}</p> : null}
      <div className="stack-list">
        {!hasSearched && !error ? (
          <div className="stack-list-item">
            <strong>Search for concepts like auth, checkout, routing, session, or worker.</strong>
            <span>We will surface the most relevant files and explain why they matter.</span>
          </div>
        ) : null}
        {hasSearched && !loading && !error && results.length === 0 ? (
          <div className="stack-list-item">
            <strong>No strong matches found.</strong>
            <span>Try a broader question like “how does checkout work?” or “where is auth handled?”</span>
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
            <small>{result.reason}</small>
          </Link>
        ))}
      </div>
    </div>
  );
}
