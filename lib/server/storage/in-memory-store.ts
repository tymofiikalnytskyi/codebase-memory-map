import { demoRepository } from "@/lib/shared/demo-repository";
import { RepositoryRecord } from "@/lib/shared/types";

const repositoryStore = new Map<string, RepositoryRecord>([[demoRepository.id, demoRepository]]);

export function listRepositories(): RepositoryRecord[] {
  return Array.from(repositoryStore.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function getRepositoryById(repositoryId: string): RepositoryRecord | undefined {
  return repositoryStore.get(repositoryId);
}

export function upsertRepository(repository: RepositoryRecord): RepositoryRecord {
  repositoryStore.set(repository.id, repository);
  return repository;
}
