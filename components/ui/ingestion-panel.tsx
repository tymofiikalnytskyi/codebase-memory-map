"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { RepositoryRecord } from "@/lib/shared/types";

export function IngestionPanel({ repositories }: { repositories: RepositoryRecord[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceType, setSourceType] = useState<"github" | "upload">("github");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("Analyzing repository...");

    try {
      let response: Response;

      if (sourceType === "github") {
        response = await fetch("/api/ingest", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            sourceType,
            sourceUrl
          })
        });
      } else {
        const formData = new FormData();
        formData.append("name", name);
        formData.append("sourceType", sourceType);

        if (file) {
          formData.append("files", file);
        }

        response = await fetch("/api/ingest", {
          method: "POST",
          body: formData
        });
      }

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Ingestion failed.");
      }

      const payload = (await response.json()) as {
        repository: RepositoryRecord;
      };

      router.push(`/repositories/${payload.repository.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <div className="ingestion-layout" id="ingest">
      <form className="ingestion-card" onSubmit={handleSubmit}>
        <div className="panel-header">
          <span className="eyebrow">Repository intake</span>
          <h3>Generate a navigable memory map from a repo URL or local source dump.</h3>
        </div>
        <div className="segmented-control">
          <button
            type="button"
            className={sourceType === "github" ? "is-active" : ""}
            onClick={() => setSourceType("github")}
          >
            GitHub URL
          </button>
          <button
            type="button"
            className={sourceType === "upload" ? "is-active" : ""}
            onClick={() => setSourceType("upload")}
          >
            Local upload
          </button>
        </div>

        <label>
          Repository name
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Acme Commerce Platform"
          />
        </label>

        {sourceType === "github" ? (
          <label>
            GitHub repository URL
            <input
              required
              type="url"
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              placeholder="https://github.com/acme/platform"
            />
          </label>
        ) : (
          <label>
            Upload a JSON array of {"{ path, content }"} objects or a single source file
            <input
              type="file"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
        )}

        <button type="submit" className="button button-primary" disabled={submitting}>
          {submitting ? "Analyzing..." : "Build memory map"}
        </button>
        {status ? <p className="status-note">{status}</p> : null}
      </form>

      <aside className="ingestion-card ingestion-sidecar">
        <div className="panel-header">
          <span className="eyebrow">Recent workspaces</span>
          <h3>Jump back into a mapped repository.</h3>
        </div>
        <div className="repo-list">
          {repositories.map((repository) => (
            <button
              key={repository.id}
              type="button"
              className="repo-list-item"
              onClick={() => router.push(`/repositories/${repository.id}`)}
            >
              <strong>{repository.name}</strong>
              <span>{repository.tagline}</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
