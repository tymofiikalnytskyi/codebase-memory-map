const features = [
  {
    index: "01",
    title: "Interactive memory map",
    detail: "Visualize folders, files, and import relationships in a graph built for fast orientation."
  },
  {
    index: "02",
    title: "AI summaries that explain intent",
    detail: "See file purpose, key functions, and system relationships in plain language."
  },
  {
    index: "03",
    title: "Natural-language codebase search",
    detail: "Ask conceptual questions and jump directly to the files most likely to answer them."
  },
  {
    index: "04",
    title: "Start Here onboarding",
    detail: "Get entry points, core systems, critical paths, and a suggested reading order for new contributors."
  }
];

export function FeatureGrid() {
  return (
    <section className="page-section" id="features">
      <div className="section-heading">
        <span className="eyebrow">What it does</span>
        <h2>A serious developer tool, not a toy visualization.</h2>
        <p>
          The MVP focuses on the first hour inside an unfamiliar codebase: what matters,
          where to start, and how the important pieces connect.
        </p>
      </div>
      <div className="feature-grid">
        {features.map((feature) => (
          <article key={feature.title} className="feature-card">
            <span className="feature-index">{feature.index}</span>
            <h3>{feature.title}</h3>
            <p>{feature.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
