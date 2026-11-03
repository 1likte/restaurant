import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = getDatabase();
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
    const db = getDatabase();

    db.content = {
      ...db.content,
      ...body,
    };

    saveDatabase(db);
    return NextResponse.json({ content: db.content, message: 'Inhalte erfolgreich aktualisiert' });
  } catch (error) {
    return NextResponse.json({ error: 'Update content failed' }, { status: 500 });
  }
}

