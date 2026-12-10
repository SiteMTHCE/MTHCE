import type {Env} from './types';

export interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}

const DEFAULT_GITHUB_OWNER = 'SiteMTHCE';
const DEFAULT_GITHUB_REPO = 'MTHCE';
const DEFAULT_GITHUB_BRANCH = 'main';

export function getGitHubConfig(env: Env): GitHubConfig | null {
  const rawToken = env.GITHUB_TOKEN?.trim().replace(/^['"]|['"]$/g, '').replace(/^Bearer\s+/i, '').trim();
  const rawOwner = env.GITHUB_OWNER?.trim();
  const owner = rawOwner && !/\s/.test(rawOwner) ? rawOwner : DEFAULT_GITHUB_OWNER;
  const repo = env.GITHUB_REPO?.trim() || DEFAULT_GITHUB_REPO;
  const branch = env.GITHUB_BRANCH?.trim() || DEFAULT_GITHUB_BRANCH;
  if (!rawToken) return null;
  return {token: rawToken, owner, repo, branch};
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'MTH-Construction-Cloudflare-CMS/1.0',
    'Content-Type': 'application/json',
  };
}

export async function fetchGitHubFileContent(
  config: GitHubConfig,
  filePath: string,
): Promise<{content: string; sha: string} | null> {
  const url = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${filePath}?ref=${encodeURIComponent(config.branch)}`;
  const res = await fetch(url, {headers: githubHeaders(config.token)});
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub read failed (${res.status})`);
  }
  const data = (await res.json()) as {content?: string; sha?: string};
  if (!data.content || !data.sha) {
    throw new Error('Malformed GitHub file response');
  }
  const binary = atob(data.content.replace(/\n/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {
    content: new TextDecoder().decode(bytes),
    sha: data.sha,
  };
}

export async function commitMultipleTextFiles(
  config: GitHubConfig,
  files: Array<{path: string; content: string}>,
  commitMessage: string,
): Promise<{commitSha: string; commitUrl: string}> {
  const baseApi = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`;
  const headers = githubHeaders(config.token);

  // 1. Get branch head commit SHA
  const refRes = await fetch(`${baseApi}/git/ref/heads/${encodeURIComponent(config.branch)}`, {
    headers,
  });
  if (!refRes.ok) {
    const errText = await refRes.text();
    throw new Error(`GitHub branch lookup failed (${refRes.status}): ${errText.slice(0, 140)}`);
  }
  const refData = (await refRes.json()) as {object: {sha: string}};
  const parentCommitSha = refData.object.sha;

  // 2. Get base tree SHA
  const commitRes = await fetch(`${baseApi}/git/commits/${parentCommitSha}`, {headers});
  if (!commitRes.ok) {
    throw new Error(`GitHub commit lookup failed (${commitRes.status})`);
  }
  const commitData = (await commitRes.json()) as {tree: {sha: string}};

  // 3. Create tree with all updated files
  const treeRes = await fetch(`${baseApi}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      base_tree: commitData.tree.sha,
      tree: files.map((file) => ({
        path: file.path,
        mode: '100644',
        type: 'blob',
        content: file.content,
      })),
    }),
  });
  if (!treeRes.ok) {
    throw new Error(`GitHub tree creation failed (${treeRes.status})`);
  }
  const treeData = (await treeRes.json()) as {sha: string};

  // 4. Create commit
  const newCommitRes = await fetch(`${baseApi}/git/commits`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      tree: treeData.sha,
      parents: [parentCommitSha],
    }),
  });
  if (!newCommitRes.ok) {
    throw new Error(`GitHub commit failed (${newCommitRes.status})`);
  }
  const newCommit = (await newCommitRes.json()) as {sha: string; html_url: string};

  // 5. Fast-forward branch ref
  const updateRefRes = await fetch(
    `${baseApi}/git/refs/heads/${encodeURIComponent(config.branch)}`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify({sha: newCommit.sha, force: false}),
    },
  );
  if (!updateRefRes.ok) {
    throw new Error(
      `GitHub ref update failed (${updateRefRes.status}). Another update may have occurred concurrently—please reload and retry.`,
    );
  }

  return {
    commitSha: newCommit.sha,
    commitUrl: newCommit.html_url,
  };
}

export async function commitBinaryFileToGitHub(
  config: GitHubConfig,
  filePath: string,
  base64Content: string,
  commitMessage: string,
): Promise<{commitSha: string; commitUrl: string}> {
  const url = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${filePath}`;
  const headers = githubHeaders(config.token);

  // Check if a file with same path already exists so we pass its SHA
  let existingSha: string | undefined;
  const checkRes = await fetch(`${url}?ref=${encodeURIComponent(config.branch)}`, {headers});
  if (checkRes.ok) {
    const existing = (await checkRes.json()) as {sha?: string};
    existingSha = existing.sha;
  }

  const putRes = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: base64Content,
      branch: config.branch,
      ...(existingSha ? {sha: existingSha} : {}),
    }),
  });

  if (!putRes.ok) {
    const body = await putRes.text();
    throw new Error(`GitHub upload failed (${putRes.status}): ${body.slice(0, 140)}`);
  }

  const result = (await putRes.json()) as {
    commit: {sha: string; html_url: string};
  };

  return {
    commitSha: result.commit.sha,
    commitUrl: result.commit.html_url,
  };
}
