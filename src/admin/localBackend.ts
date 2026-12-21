import { DATA_FILE } from '@/lib/content';

export async function checkLocalDevServer(): Promise<boolean> {
  try {
    const res = await fetch('/__admin/status', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean; mode?: string };
    return Boolean(data.ok && data.mode === 'local-dev');
  } catch {
    return false;
  }
}

export async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    binary += String.fromCharCode(...bytes.subarray(i, i + block));
  }
  return btoa(binary);
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Gagal membaca berkas "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

async function postAdminJson<T>(endpoint: string, payload: unknown): Promise<T> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(body.error || `Gagal menyimpan ke server lokal (${res.status}).`);
  }
  return body;
}

export async function uploadLocalFile(path: string, file: File): Promise<void> {
  const base64 = await fileToBase64(file);
  await postAdminJson('/__admin/upload', { path, base64 });
}

export async function saveLocalPortfolio(text: string): Promise<{ path: string }> {
  return postAdminJson<{ path: string }>('/__admin/save', { content: text });
}

export function triggerDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function stripPublicPrefix(path: string): string {
  return path.replace(/^public\//, '');
}

export { DATA_FILE };
