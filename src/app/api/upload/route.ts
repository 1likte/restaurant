import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import { isCloudDbEnabled, redisSet } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    // 1. CHUNKED VIDEO UPLOAD HANDLER (bypasses Vercel 4.5 MB single-request limit)
    const chunkBlob = formData.get('chunk') as File | null;
    if (chunkBlob) {
      const filename = String(formData.get('filename') || '').replace(/[^a-zA-Z0-9._-]/g, '_');
      const contentType = String(formData.get('contentType') || 'video/mp4');
      const chunkIndex = parseInt(String(formData.get('chunkIndex') || '0'), 10);
      const totalChunks = parseInt(String(formData.get('totalChunks') || '1'), 10);
      const totalSize = parseInt(String(formData.get('totalSize') || '0'), 10);
      const chunkSize = parseInt(String(formData.get('chunkSize') || '0'), 10);

      if (!filename || Number.isNaN(chunkIndex) || totalChunks < 1) {
        return NextResponse.json({ error: 'Invalid chunk parameters' }, { status: 400 });
      }

      const chunkBuf = Buffer.from(await chunkBlob.arrayBuffer());

      if (isCloudDbEnabled() || process.env.VERCEL) {
        const ok = await redisSet(
          `kalkan_vid_chunk:${filename}:${chunkIndex}`,
          chunkBuf.toString('base64')
        );
        if (!ok) {
          return NextResponse.json(
            { error: 'Cloud chunk storage failed (Upstash Redis error)' },
            { status: 500 }
          );
        }

        if (chunkIndex === totalChunks - 1) {
          const metaOk = await redisSet(
            `kalkan_vid_meta:${filename}`,
            JSON.stringify({ contentType, totalSize, chunkSize, totalChunks })
          );
          if (!metaOk) {
            return NextResponse.json(
              { error: 'Failed to finalize video metadata' },
              { status: 500 }
            );
          }
          return NextResponse.json({
            url: `/uploads/${filename}`,
            filename,
            type: 'video',
            done: true,
          });
        }

        return NextResponse.json({ ok: true, chunkIndex, totalChunks });
      }

      // Local filesystem chunk append
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const targetPath = path.join(uploadsDir, filename);
      if (chunkIndex === 0) {
        fs.writeFileSync(targetPath, chunkBuf);
      } else {
        fs.appendFileSync(targetPath, chunkBuf);
      }

      if (chunkIndex === totalChunks - 1) {
        return NextResponse.json({
          url: `/uploads/${filename}`,
          filename,
          type: 'video',
          done: true,
        });
      }
      return NextResponse.json({ ok: true, chunkIndex, totalChunks });
    }

    // 2. STANDARD SINGLE-FILE UPLOAD (Images & Small Videos <= 1.5 MB)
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
        const ok1 = await redisSet(
          `kalkan_vid_chunk:${filename}:0`,
          inputBuffer.toString('base64')
        );
        const ok2 = await redisSet(
          `kalkan_vid_meta:${filename}`,
          JSON.stringify({
            contentType,
            totalSize: inputBuffer.length,
            chunkSize: inputBuffer.length,
            totalChunks: 1,
          })
        );
        if (!ok1 || !ok2) {
          return NextResponse.json(
            { error: 'Cloud video storage failed (check Upstash Redis connection)' },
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
