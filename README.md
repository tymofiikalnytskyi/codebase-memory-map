# Codebase Memory Map

Codebase Memory Map is a full-stack web application that helps developers understand unfamiliar repositories faster. It ingests a GitHub repo URL or structured local upload, analyzes folders/files/import relationships, and presents an interactive architecture map with AI-style summaries, onboarding guidance, and natural-language search.

## Why this project exists

Reading a new codebase is slow because architecture is implicit. This product turns that architecture into something explorable:

- An interactive graph for repository structure and dependency relationships
- Plain-English summaries for folders, files, and major modules
- A generated "Start Here" guide with entry points and critical paths
- Semantic-style search for questions like "where is authentication handled?"

The goal is to feel like a serious developer tool startup product rather than a throwaway demo.

## Tech stack

- Frontend: Next.js App Router, React, TypeScript
- Backend: Next.js route handlers with modular server-side analysis services
- Database: PostgreSQL with a production-minded schema and optional `pgvector`
- AI layer: separated summarization and search modules, ready for embeddings + LLM providers
- Visualization: React Flow
- Styling: custom CSS system with a bold, modern visual language

## Product highlights

- Strong landing page designed to look polished in a portfolio review
- Repository ingestion from GitHub URLs
- Local upload path for a JSON array of `{ path, content }` objects or a single source file
- Static analysis pipeline for file/folder extraction and import relationships
- Interactive repository graph
- File-level detail pages with purpose, functions, imports, relationships, and source preview
- "Start Here" onboarding panel
- Natural-language search powered by a semantic-ready search module
- Seeded demo repository so the product is explorable immediately

## Architecture

The app is intentionally separated into focused modules:

- `app/`
  Next.js App Router pages and API route handlers
- `components/`
  Product UI, map rendering, search, onboarding, and marketing sections
- `lib/server/analysis`
  Codebase parsing and graph construction
- `lib/server/ai`
  Summary generation and semantic search logic
- `lib/server/github`
  Remote repository ingestion from the GitHub API
- `lib/server/db`
  Database client and persistence logic
- `lib/server/storage`
  In-memory storage and upload parsing for fast iteration
- `lib/shared`
  Shared repository, graph, and file contracts

This structure keeps parsing/analysis separate from AI summarization and search, making it easier to swap heuristics for real LLM and embedding providers later.

## Data flow

1. A user submits a GitHub URL or local upload.
2. The ingestion route normalizes input and hands it to the analysis pipeline.
3. The parser extracts files, folders, functions, imports, and metadata.
4. The graph builder creates nodes and edges for the interactive map.
5. The AI layer generates repository narrative, Start Here guidance, and searchable records.
6. The repository is cached in memory and optionally persisted to PostgreSQL.
7. The workspace UI renders the graph, important files, file drill-down pages, and search results.

## Getting started

### 1. Install prerequisites

- Node.js 20+
- PostgreSQL 15+ recommended

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Optional integrations:

- `DATABASE_URL`: enables persistence to PostgreSQL
- `OPENAI_API_KEY`: reserved for real summary/embedding providers
- `GITHUB_TOKEN`: improves GitHub ingestion reliability and rate limits

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Upload format for local codebases

The MVP supports:

- A single uploaded source file
- A JSON file containing an array like:

```json
[
  {
    "path": "src/auth/session.ts",
    "content": "export async function getSession() {}"
  },
  {
    "path": "src/app/page.tsx",
    "content": "export default function Page() { return null; }"
  }
]
```

This keeps the upload flow simple while preserving a realistic backend contract. A zip-based extractor can be added later without changing the rest of the architecture.

## Database

The PostgreSQL schema lives in [lib/server/db/schema.sql](/Users/tymofiikalnytskyi/Documents/Playground/codebase-memory-map/lib/server/db/schema.sql). It includes:

- `repositories`
- `folders`
- `files`
- `embeddings`

`pgvector` is included so semantic search can graduate from heuristic scoring to real embeddings.

## Demo experience

The app ships with a seeded demo repository called **Pulse Commerce**. This makes the project usable on first run and gives recruiters a strong walkthrough even without external credentials.

## Suggested future improvements

- Replace heuristic summaries with LLM-generated file and folder explanations
- Store embeddings and run vector similarity search in PostgreSQL
- Add zip upload + local directory ingestion
- Support more language-aware parsers beyond JavaScript and TypeScript
- Compute file importance using graph centrality instead of simple heuristics
- Add repository history awareness and architecture diffs
- Show critical path overlays and contributor reading journeys

## Notes

This environment did not have Node.js installed during implementation, so the codebase was built carefully but could not be fully runtime-verified here. The project structure, contracts, and setup are ready for install-and-run verification in a standard Node/Postgres environment.

## Author

**Tymofii Kalnytskyi**  
CS & AI Student @ Adelphi University  
[GitHub](https://github.com/tymofiikalnytskyi) · [LinkedIn](https://www.linkedin.com/in/tym-kalnytskyi-15792721b/)

## License

MIT - feel free to use this as a starting point for your own projects.
