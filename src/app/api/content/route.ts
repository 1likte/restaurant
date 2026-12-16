import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json(
      { content: db.content },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();

    db.content = {
      ...db.content,
      ...body,
    };

    await saveDatabaseAsync(db);
    return NextResponse.json({ content: db.content, message: 'Inhalte erfolgreich aktualisiert' });
  } catch (error) {
    return NextResponse.json({ error: 'Update content failed' }, { status: 500 });
  }
}

