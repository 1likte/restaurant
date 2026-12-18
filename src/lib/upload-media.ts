'use client';

const CHUNK_SIZE = 600 * 1024; // 600 KB raw (~800 KB base64 — safely under Upstash 1 MB limit & 3x faster mobile start)
const MAX_VIDEO_SIZE = 30 * 1024 * 1024; // 30 MB max

export async function uploadMediaFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url?: string; error?: string }> {
  const isVideo =
    file.type.startsWith('video/') ||
    /\.(mp4|webm|mov|m4v)$/i.test(file.name);

  if (isVideo && file.size > MAX_VIDEO_SIZE) {
    return {
      error: 'Video 30 MB sınırını aşıyor. Lütfen 30 MB altında bir MP4 seçin veya doğrudan video URL yapıştırın.',
    };
  }

  // Small files & images: single fast POST
  if (!isVideo || file.size <= CHUNK_SIZE) {
    onProgress?.(30);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({}));
    onProgress?.(100);
    if (!res.ok || !data.url) {
      return { error: data.error || 'Yükleme başarısız oldu' };
    }
    return { url: data.url as string };
  }

  // Large videos (> 1.5 MB): chunked upload so Vercel 4.5 MB limit is never hit
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const extMatch = file.name.match(/\.(mp4|webm|mov|m4v)$/i);
  const ext = extMatch ? extMatch[0].toLowerCase() : '.mp4';
  const baseName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const finalFilename = `${uploadId}-${baseName || 'dish'}${ext}`;
  const contentType =
    ext === '.webm'
      ? 'video/webm'
      : ext === '.mov'
        ? 'video/quicktime'
        : 'video/mp4';

  let finalUrl = '';
  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(file.size, start + CHUNK_SIZE);
    const blob = file.slice(start, end);

    const fd = new FormData();
    fd.append('chunk', blob, finalFilename);
    fd.append('filename', finalFilename);
    fd.append('contentType', contentType);
    fd.append('chunkIndex', String(i));
    fd.append('totalChunks', String(totalChunks));
    fd.append('totalSize', String(file.size));
    fd.append('chunkSize', String(CHUNK_SIZE));

    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: data.error || `Parça ${i + 1}/${totalChunks} yüklenemedi` };
    }
    if (data.url) finalUrl = data.url;
    onProgress?.(Math.round(((i + 1) / totalChunks) * 100));
  }

  return finalUrl ? { url: finalUrl } : { error: 'Video yükleme tamamlanamadı' };
}
