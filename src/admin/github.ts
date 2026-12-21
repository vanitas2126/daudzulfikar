import { DATA_FILE } from '@/lib/content';

export type GitHubTarget = {
  owner: string;
  repo: string;
  branch: string;
  token: string;
};

type GitHubFile = {
  path: string;
  sha: string;
  content: string;
  encoding: string;
};

type GitHubResult = {
  content?: { sha?: string; path?: string } | null;
  commit?: { html_url?: string };
};

function headers(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function apiPath(target: GitHubTarget, path = ''): string {
  const root = `https://api.github.com/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repo)}`;
  return path ? `${root}/contents/${path.split('/').map(encodeURIComponent).join('/')}` : root;
}

async function parseError(response: Response): Promise<string> {
  let message = `GitHub API (${response.status})`;
  try {
    const body = await response.json();
    if (typeof body.message === 'string') message = body.message;
    if (Array.isArray(body.errors) && body.errors[0]?.message) {
      message += `: ${body.errors[0].message}`;
    }
  } catch {
    // Keep the HTTP status when GitHub returns a non-JSON response.
  }
  return message;
}

async function request<T>(url: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { ...headers(token), ...init.headers },
  });
  if (!response.ok) throw new Error(await parseError(response));
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function connectGitHub(target: GitHubTarget): Promise<{ repo: string }> {
  const repository = await request<{ full_name: string }>(apiPath(target), target.token);
  return { repo: repository.full_name };
}

export async function getRepoFile(target: GitHubTarget, path: string): Promise<GitHubFile | null> {
  const url = new URL(apiPath(target, path));
  url.searchParams.set('ref', target.branch);
  const response = await fetch(url, { headers: headers(target.token) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(await parseError(response));
  const data = await response.json();
  if (Array.isArray(data) || data.type !== 'file') return null;
  return data as GitHubFile;
}

function decodeBase64(content: string): string {
  const binary = atob(content.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    binary += String.fromCharCode(...bytes.subarray(i, i + block));
  }
  return btoa(binary);
}

async function fileBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    binary += String.fromCharCode(...bytes.subarray(i, i + block));
  }
  return btoa(binary);
}

export async function readPortfolioFile(target: GitHubTarget): Promise<unknown | null> {
  const file = await getRepoFile(target, DATA_FILE);
  if (!file?.content || file.encoding !== 'base64') return null;
  try {
    return JSON.parse(decodeBase64(file.content));
  } catch {
    throw new Error('Isi public/data/portfolio.json tidak valid. Perbaiki JSON sebelum melanjutkan.');
  }
}

async function putContents(
  target: GitHubTarget,
  path: string,
  base64: string,
  message: string,
): Promise<GitHubResult> {
  const existing = await getRepoFile(target, path);
  const response = await request<GitHubResult>(apiPath(target, path), target.token, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      content: base64,
      branch: target.branch,
      ...(existing?.sha ? { sha: existing.sha } : {}),
    }),
  });
  return response;
}

export async function savePortfolioFile(
  target: GitHubTarget,
  text: string,
): Promise<GitHubResult> {
  return putContents(
    target,
    DATA_FILE,
    encodeBase64(text),
    'Update portfolio content from admin panel',
  );
}

export async function uploadRepoFile(
  target: GitHubTarget,
  path: string,
  file: File,
  message: string,
): Promise<GitHubResult> {
  return putContents(target, path, await fileBase64(file), message);
}

export function fileExtension(file: File): string {
  const fromName = file.name.match(/\.([a-zA-Z0-9]{1,8})$/)?.[1]?.toLowerCase();
  if (fromName) return fromName;
  const mime = file.type.toLowerCase();
  if (mime.includes('jpeg')) return 'jpg';
  if (mime.includes('svg')) return 'svg';
  if (mime.includes('mp4')) return 'mp4';
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('pdf')) return 'pdf';
  return mime.split('/')[1]?.replace('x-', '') || 'bin';
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'file';
}

export function decodeRepoFile(file: GitHubFile): string {
  return decodeBase64(file.content);
}