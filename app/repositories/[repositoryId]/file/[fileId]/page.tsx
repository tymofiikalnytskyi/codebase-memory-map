import Link from "next/link";
import { notFound } from "next/navigation";

import { FileDetailView } from "@/components/file-detail-view";
import { getRepositoryById } from "@/lib/server/storage/in-memory-store";

export default async function FilePage({
  params
}: {
  params: Promise<{ repositoryId: string; fileId: string }>;
}) {
  const { repositoryId, fileId } = await params;
  const repository = getRepositoryById(repositoryId);

  if (!repository) {
    notFound();
  }

  const file = repository.files.find((entry) => entry.id === fileId);

  if (!file) {
    notFound();
  }

  return (
    <main className="file-page">
      <div className="workspace-topbar">
        <div className="drawer-actions">
          <Link href={`/repositories/${repositoryId}`} className="ghost-link">
            Back to overview
          </Link>
          <Link href={`/repositories/${repositoryId}/map`} className="ghost-link">
            Open map
          </Link>
        </div>
        <div className="workspace-topbar-meta">
          <span>{repository.name}</span>
          <span>{file.path}</span>
        </div>
      </div>
      <FileDetailView file={file} />
    </main>
  );
}
