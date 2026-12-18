import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { isCloudDbEnabled, redisGet } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const MAX_STREAM_WINDOW = 2 * 1024 * 1024; // 2 MB per HTTP 206 response (safely under Vercel 4.5 MB response limit)

/**
 * Serves a Buffer with full HTTP 206 Partial Content byte-range support.
 */
function serveBufferWithRange(req: Request, buf: Buffer, contentType: string): NextResponse {
  const total = buf.length;
  const rangeHeader = req.headers.get('range');

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (match) {
      let start = match[1] ? parseInt(match[1], 10) : 0;
      let end = match[2] ? parseInt(match[2], 10) : Math.min(total - 1, start + MAX_STREAM_WINDOW - 1);

      if (Number.isNaN(start)) start = 0;
      if (Number.isNaN(end) || end >= total) end = total - 1;
      if (end - start + 1 > MAX_STREAM_WINDOW) {
        end = start + MAX_STREAM_WINDOW - 1;
      }

      if (start >= total || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${total}` },
        });
      }

      const chunk = buf.subarray(start, end + 1);
      return new NextResponse(new Uint8Array(chunk), {
        status: 206,
        headers: {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunk.length),
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }
  }

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(total),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

/**
 * Streams a chunked video stored across Upstash Redis keys with true HTTP 206 Range support.
 * Only fetches the 1-2 chunks needed for the requested byte range!
 */
async function serveChunkedRedisVideo(
  req: Request,
  filename: string,
  meta: { contentType: string; totalSize: number; chunkSize: number; totalChunks: number }
): Promise<NextResponse> {
  const total = meta.totalSize;
  const rangeHeader = req.headers.get('range');

  let start = 0;
  let end = Math.min(total - 1, MAX_STREAM_WINDOW - 1);
  let isRange = false;

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (match) {
      isRange = true;
      start = match[1] ? parseInt(match[1], 10) : 0;
      end = match[2]
        ? parseInt(match[2], 10)
        : Math.min(total - 1, start + MAX_STREAM_WINDOW - 1);

      if (Number.isNaN(start)) start = 0;
      if (Number.isNaN(end) || end >= total) end = total - 1;
      if (end - start + 1 > MAX_STREAM_WINDOW) {
        end = start + MAX_STREAM_WINDOW - 1;
      }

      if (start >= total || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${total}` },
        });
      }
    }
  } else if (total > MAX_STREAM_WINDOW) {
    // Even without a Range header, serve first 2 MB as 206 so browsers switch to Range streaming cleanly
    isRange = true;
  }

  const cs = Math.max(1, meta.chunkSize);
  const firstChunk = Math.floor(start / cs);
  const lastChunk = Math.min(meta.totalChunks - 1, Math.floor(end / cs));

  const chunkIndices: number[] = [];
  for (let i = firstChunk; i <= lastChunk; i++) chunkIndices.push(i);

  const rawChunks = await Promise.all(
    chunkIndices.map((i) => redisGet(`kalkan_vid_chunk:${filename}:${i}`))
  );

  if (rawChunks.some((c) => !c)) {
    return new NextResponse('Video chunk missing', { status: 404 });
  }

  const combined = Buffer.concat(
    rawChunks.map((b64) => Buffer.from(b64 as string, 'base64'))
  );
  const offsetStart = start - firstChunk * cs;
  const sliceLen = end - start + 1;
  const out = combined.subarray(offsetStart, offsetStart + sliceLen);

  if (isRange) {
    return new NextResponse(new Uint8Array(out), {
      status: 206,
      headers: {
        'Content-Type': meta.contentType || 'video/mp4',
        'Content-Range': `bytes ${start}-${start + out.length - 1}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(out.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  return new NextResponse(new Uint8Array(out), {
    status: 200,
    headers: {
      'Content-Type': meta.contentType || 'video/mp4',
      'Accept-Ranges': 'bytes',
      'Content-Length': String(out.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

export async function GET(
  req: Request,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = decodeURIComponent(params.filename);

    // 1. Check local / bundled public/uploads first
    const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
    if (fs.existsSync(filePath)) {
      const fileBuffer = fs.readFileSync(filePath);
      const ext = path.extname(filename).toLowerCase();

      let contentType = 'image/jpeg';
      if (ext === '.png') contentType = 'image/png';
      else if (ext === '.webp') contentType = 'image/webp';
      else if (ext === '.gif') contentType = 'image/gif';
      else if (ext === '.svg') contentType = 'image/svg+xml';
      else if (ext === '.mp4' || ext === '.m4v') contentType = 'video/mp4';
      else if (ext === '.webm') contentType = 'video/webm';
      else if (ext === '.mov') contentType = 'video/quicktime';

      return serveBufferWithRange(req, fileBuffer, contentType);
    }

    // 2. Check Upstash Redis chunked videos
    if (isCloudDbEnabled()) {
      const vidMetaRaw = await redisGet(`kalkan_vid_meta:${filename}`);
      if (vidMetaRaw) {
        const meta = JSON.parse(vidMetaRaw) as {
          contentType: string;
          totalSize: number;
          chunkSize: number;
          totalChunks: number;
        };
        return await serveChunkedRedisVideo(req, filename, meta);
      }

      // 3. Check Upstash Redis single-key images / legacy uploads
      const raw = await redisGet(`kalkan_img:${filename}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { contentType: string; base64: string };
        const buf = Buffer.from(parsed.base64, 'base64');
        return serveBufferWithRange(req, buf, parsed.contentType || 'image/webp');
      }
    }

    return new NextResponse('File not found', { status: 404 });
  } catch (error) {
    console.error('Error serving upload:', error);
    return new NextResponse('Server error', { status: 500 });
  }
}
