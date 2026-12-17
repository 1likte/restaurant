import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import { isCloudDbEnabled, redisSet } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file selected' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const inputBuffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const ext = path.extname(file.name).toLowerCase();
    const isVideo =
      file.type.startsWith('video/') ||
      ['.mp4', '.webm', '.mov', '.m4v'].includes(ext);

    const baseName = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);

    // Handle Video Upload (MP4 / WebM)
    if (isVideo) {
      const videoExt = ['.mp4', '.webm', '.mov', '.m4v'].includes(ext) ? ext : '.mp4';
      const contentType =
        videoExt === '.webm'
          ? 'video/webm'
          : videoExt === '.mov'
            ? 'video/quicktime'
            : 'video/mp4';
      const filename = `${timestamp}-${baseName || 'dish'}${videoExt}`;

      if (isCloudDbEnabled() || process.env.VERCEL) {
        // Guard against Upstash Redis / Vercel payload size limits (~3MB max for base64 in Redis)
        if (inputBuffer.length > 3.2 * 1024 * 1024) {
          return NextResponse.json(
            {
              error:
                'Video is larger than 3 MB for direct cloud upload. Please compress the clip under 3 MB or paste a direct MP4 video URL instead.',
            },
            { status: 413 }
          );
        }
        const payload = JSON.stringify({
          contentType,
          base64: inputBuffer.toString('base64'),
        });
        const ok = await redisSet(`kalkan_img:${filename}`, payload);
        if (!ok) {
          return NextResponse.json(
            {
              error:
                'Cloud video storage failed (file may exceed Upstash limit). Try a shorter clip under 1 MB or paste an MP4 URL.',
            },
            { status: 500 }
          );
        }
        return NextResponse.json({
          url: `/uploads/${filename}`,
          filename,
          type: 'video',
          message: 'Video uploaded successfully',
        });
      }

      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadsDir, filename), inputBuffer);
      return NextResponse.json({
        url: `/uploads/${filename}`,
        filename,
        type: 'video',
        message: 'Video uploaded successfully',
      });
    }

    // Handle Image Upload: optimize via sharp to WebP on Vercel / Upstash Redis
    if (isCloudDbEnabled() || process.env.VERCEL) {
      const optimized = await sharp(inputBuffer)
        .rotate()
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();

      const filename = `${timestamp}-${baseName || 'dish'}.webp`;
      const payload = JSON.stringify({
        contentType: 'image/webp',
        base64: optimized.toString('base64'),
      });
      const ok = await redisSet(`kalkan_img:${filename}`, payload);
      if (!ok) {
        return NextResponse.json(
          { error: 'Cloud image storage failed (check Upstash Redis connection)' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        url: `/uploads/${filename}`,
        filename,
        type: 'image',
        message: 'Image uploaded successfully',
      });
    }

    // Local development: save directly to public/uploads
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${timestamp}-${cleanName}`;
    const filePath = path.join(uploadsDir, filename);

    fs.writeFileSync(filePath, inputBuffer);

    return NextResponse.json({
      url: `/uploads/${filename}`,
      filename,
      type: 'image',
      message: 'Image uploaded successfully',
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
