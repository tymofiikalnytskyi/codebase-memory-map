import Link from "next/link";
import { notFound } from "next/navigation";

import { RepositoryMap } from "@/components/map/repository-map";
import { getRepositoryById } from "@/lib/server/storage/in-memory-store";

export default async function RepositoryMapPage({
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
    <main className="map-page">
      <div className="map-page-topbar">
        <div>
          <span className="eyebrow">Architecture map</span>
          <h1>{repository.name}</h1>
          <p>
            Use this page for structural exploration. Use the overview to get oriented and
            file pages when you want implementation detail.
          </p>
        </div>
        <div className="drawer-actions">
          <Link href={`/repositories/${repository.id}`} className="button button-secondary">
            Back to overview
          </Link>
        </div>
      </div>
      <section className="map-page-stage">
        <RepositoryMap repository={repository} />
      </section>
    </main>
  );
}
