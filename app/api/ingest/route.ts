import { NextResponse } from "next/server";
import { z } from "zod";

import { analyzeRepository } from "@/lib/server/analysis/analyze-repository";
import { parseUploadedCodebase } from "@/lib/server/storage/upload-parser";

const ingestSchema = z.object({
  name: z.string().min(2),
  sourceType: z.enum(["github", "upload", "demo"]),
  sourceUrl: z.string().url().optional()
});

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("application/json")) {
      const payload = ingestSchema.parse(await request.json());
      const result = await analyzeRepository(payload);

      return NextResponse.json(result, { status: 201 });
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const payload = ingestSchema.parse({
        name: formData.get("name"),
        sourceType: formData.get("sourceType"),
        sourceUrl: formData.get("sourceUrl") || undefined
      });
      const uploadedFiles = await parseUploadedCodebase(formData);
      const result = await analyzeRepository(payload, uploadedFiles);

      return NextResponse.json(result, { status: 201 });
    }

    return NextResponse.json(
      { error: "Unsupported content type. Use JSON or multipart form data." },
      { status: 415 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Repository ingestion failed."
      },
      { status: 400 }
    );
  }
}
