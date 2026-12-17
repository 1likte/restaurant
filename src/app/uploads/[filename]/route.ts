import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { isCloudDbEnabled, redisGet } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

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

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // 2. Check Upstash Redis cloud uploads
    if (isCloudDbEnabled()) {
      const raw = await redisGet(`kalkan_img:${filename}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { contentType: string; base64: string };
        const buf = Buffer.from(parsed.base64, 'base64');
        return new NextResponse(buf, {
          status: 200,
          headers: {
            'Content-Type': parsed.contentType || 'image/webp',
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    }

    return new NextResponse('File not found', { status: 404 });
  } catch (error) {
    console.error('Error serving upload:', error);
    return new NextResponse('Server error', { status: 500 });
  }
}
