export interface RemoteRepositoryFile {
  path: string;
  content: string;
}

function extractRepoInfo(repositoryUrl: string): { owner: string; repo: string } | null {
  try {
    const url = new URL(repositoryUrl);
    const [, owner, repo] = url.pathname.split("/");

    if (!owner || !repo) {
      return null;
    }

    return {
      owner,
      repo: repo.replace(/\.git$/, "")
    };
  } catch {
    return null;
  }
}

export async function fetchGitHubRepository(repositoryUrl: string): Promise<RemoteRepositoryFile[]> {
  const repoInfo = extractRepoInfo(repositoryUrl);

  if (!repoInfo) {
    throw new Error("Please provide a valid GitHub repository URL.");
  }

  const treeResponse = await fetch(
    `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}/git/trees/HEAD?recursive=1`,
    {
      headers: process.env.GITHUB_TOKEN
        ? {
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            Accept: "application/vnd.github+json"
          }
        : {
            Accept: "application/vnd.github+json"
          },
      cache: "no-store"
    }
  );

  if (!treeResponse.ok) {
    throw new Error("Unable to fetch the repository tree from GitHub.");
  }

  const treePayload = (await treeResponse.json()) as {
    tree: Array<{ path: string; type: string }>;
  };

  const interestingFiles = treePayload.tree.filter(
    (item) =>
      item.type === "blob" &&
      /\.(ts|tsx|js|jsx|mjs|cjs|json|md|py|rb|go|java)$/.test(item.path)
  );

  const files = await Promise.all(
    interestingFiles.slice(0, 250).map(async (file) => {
      const fileResponse = await fetch(
        `https://raw.githubusercontent.com/${repoInfo.owner}/${repoInfo.repo}/HEAD/${file.path}`,
        { cache: "no-store" }
      );

      return {
        path: file.path,
        content: fileResponse.ok ? await fileResponse.text() : ""
      };
    })
  );

  return files.filter((file) => file.content.trim().length > 0);
}
