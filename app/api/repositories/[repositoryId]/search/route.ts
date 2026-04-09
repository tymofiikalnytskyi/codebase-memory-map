import { NextResponse } from "next/server";

import { runRepositoryQuery } from "@/lib/server/search/query-engine";
import { getRepositoryById } from "@/lib/server/storage/in-memory-store";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ repositoryId: string }> }
) {
  const { repositoryId } = await params;
  const repository = getRepositoryById(repositoryId);
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!repository) {
    return NextResponse.json({ error: "Repository not found." }, { status: 404 });
  }

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  return NextResponse.json({
    results: await runRepositoryQuery(repository, query)
  });
}
