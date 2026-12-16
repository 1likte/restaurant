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
      return NextResponse.json({ error: 'Keine Datei ausgewählt' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const inputBuffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const baseName = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);

    // On Vercel / Upstash Redis: optimize via sharp to WebP and store permanently in Redis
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
        message: 'Bild erfolgreich hochgeladen',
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
      message: 'Bild erfolgreich hochgeladen',
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: 'Fehler beim Hochladen' }, { status: 500 });
  }
}
