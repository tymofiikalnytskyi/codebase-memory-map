import { NextResponse } from "next/server";

import { getRepositoryById } from "@/lib/server/storage/in-memory-store";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ repositoryId: string }> }
) {
  const { repositoryId } = await params;
  const repository = getRepositoryById(repositoryId);

  if (!repository) {
    return NextResponse.json({ error: "Repository not found." }, { status: 404 });
  }

  return NextResponse.json({ graph: repository.graph });
}
