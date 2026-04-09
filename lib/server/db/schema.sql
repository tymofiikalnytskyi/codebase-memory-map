create extension if not exists vector;

create table if not exists repositories (
  id text primary key,
  name text not null,
  source_type text not null,
  source_url text,
  created_at timestamptz not null default now(),
  tagline text not null,
  overview text not null,
  architecture text not null,
  start_here jsonb not null,
  graph jsonb not null
);

create table if not exists folders (
  id text primary key,
  repository_id text not null references repositories(id) on delete cascade,
  path text not null,
  name text not null,
  summary text not null,
  file_ids jsonb not null
);

create table if not exists files (
  id text primary key,
  repository_id text not null references repositories(id) on delete cascade,
  path text not null,
  name text not null,
  extension text not null,
  folder_path text not null,
  language text not null,
  content text not null,
  imports jsonb not null,
  exports jsonb not null,
  functions jsonb not null,
  summary text not null,
  purpose text not null,
  relationships jsonb not null,
  importance numeric not null
);

create table if not exists embeddings (
  id text primary key,
  repository_id text not null references repositories(id) on delete cascade,
  record_type text not null,
  record_id text not null,
  path text not null,
  content text not null,
  embedding vector(1536)
);

create index if not exists embeddings_repository_id_idx on embeddings(repository_id);
