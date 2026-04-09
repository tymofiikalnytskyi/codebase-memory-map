import { getDbPool } from "@/lib/server/db/client";
import { RepositoryRecord } from "@/lib/shared/types";

export async function persistRepository(repository: RepositoryRecord): Promise<void> {
  const pool = getDbPool();

  if (!pool) {
    return;
  }

  await pool.query(
    `
      insert into repositories (
        id,
        name,
        source_type,
        source_url,
        created_at,
        tagline,
        overview,
        architecture,
        start_here,
        graph
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      on conflict (id)
      do update set
        name = excluded.name,
        source_type = excluded.source_type,
        source_url = excluded.source_url,
        tagline = excluded.tagline,
        overview = excluded.overview,
        architecture = excluded.architecture,
        start_here = excluded.start_here,
        graph = excluded.graph
    `,
    [
      repository.id,
      repository.name,
      repository.sourceType,
      repository.sourceUrl ?? null,
      repository.createdAt,
      repository.tagline,
      repository.overview,
      repository.architecture,
      JSON.stringify(repository.startHere),
      JSON.stringify(repository.graph)
    ]
  );

  await pool.query("delete from folders where repository_id = $1", [repository.id]);
  await pool.query("delete from files where repository_id = $1", [repository.id]);

  for (const folder of repository.folders) {
    await pool.query(
      `
        insert into folders (id, repository_id, path, name, summary, file_ids)
        values ($1,$2,$3,$4,$5,$6)
      `,
      [
        folder.id,
        repository.id,
        folder.path,
        folder.name,
        folder.summary,
        JSON.stringify(folder.fileIds)
      ]
    );
  }

  for (const file of repository.files) {
    await pool.query(
      `
        insert into files (
          id,
          repository_id,
          path,
          name,
          extension,
          folder_path,
          language,
          content,
          imports,
          exports,
          functions,
          summary,
          purpose,
          relationships,
          importance
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      `,
      [
        file.id,
        repository.id,
        file.path,
        file.name,
        file.extension,
        file.folderPath,
        file.language,
        file.content,
        JSON.stringify(file.imports),
        JSON.stringify(file.exports),
        JSON.stringify(file.functions),
        file.summary,
        file.purpose,
        JSON.stringify(file.relationships),
        file.importance
      ]
    );
  }
}
