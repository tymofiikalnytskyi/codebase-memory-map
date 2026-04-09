import { RemoteRepositoryFile } from "@/lib/server/github/fetch-repository";

export async function parseUploadedCodebase(formData: FormData): Promise<RemoteRepositoryFile[]> {
  const payload = formData.get("files");

  if (!(payload instanceof File)) {
    return [];
  }

  const text = await payload.text();

  try {
    const parsed = JSON.parse(text) as RemoteRepositoryFile[];
    return parsed.filter((file) => typeof file.path === "string" && typeof file.content === "string");
  } catch {
    return [
      {
        path: payload.name,
        content: text
      }
    ];
  }
}
