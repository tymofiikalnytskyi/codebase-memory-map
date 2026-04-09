import Link from "next/link";
import { notFound } from "next/navigation";

import { RepositoryWorkspace } from "@/components/repository-workspace";
import { getRepositoryById } from "@/lib/server/storage/in-memory-store";

export default async function RepositoryPage({
  params
}: {
  params: Promise<{ repositoryId: string }>;
}) {
  const { repositoryId } = await params;
  const repository = getRepositoryById(repositoryId);

  if (!repository) {
    notFound();
  }

  return (
    <main className="workspace-page">
      <div className="workspace-topbar">
        <Link href="/" className="ghost-link">
          Back to landing
        </Link>
        <div className="workspace-topbar-meta">
          <span>{repository.name}</span>
          <span>{repository.sourceType}</span>
        </div>
      </div>
      <RepositoryWorkspace repository={repository} />
    </main>
  );
}
