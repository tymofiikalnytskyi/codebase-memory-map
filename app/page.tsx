import { AppShell } from "@/components/app-shell";
import { LandingHero } from "@/components/marketing/landing-hero";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { DemoPreview } from "@/components/marketing/demo-preview";
import { IngestionPanel } from "@/components/ui/ingestion-panel";
import { listRepositories } from "@/lib/server/storage/in-memory-store";

export default function HomePage() {
  const repositories = listRepositories();

  return (
    <AppShell>
      <LandingHero />
      <section className="page-section page-section-tight">
        <div className="section-heading">
          <span className="eyebrow">Ingest</span>
          <h2>Drop in a repository and get an architecture-level read in minutes.</h2>
          <p>
            Start with a GitHub URL or a structured local upload, then explore a visual
            memory map built from files, folders, and dependency relationships.
          </p>
        </div>
        <IngestionPanel repositories={repositories} />
      </section>
      <FeatureGrid />
      <DemoPreview repository={repositories[0]} />
    </AppShell>
  );
}
