import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { Category } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json(
      { categories: db.categories },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();

    const newCategory: Category = {
      id: body.id || `cat-${Date.now()}`,
      name: body.name || 'Neue Kategorie',
      nameEn: body.nameEn || body.name,
      nameTr: body.nameTr || body.name,
      slug: body.slug || (body.name || '').toLowerCase().replace(/\s+/g, '-'),
      image: body.image || '',
      sortOrder: db.categories.length + 1,
      isActive: body.isActive !== false,
    };

    db.categories.push(newCategory);
    await saveDatabaseAsync(db);

    return NextResponse.json({ category: newCategory, message: 'Kategorie erstellt' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Create category failed' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();
    const index = db.categories.findIndex((c) => c.id === body.id);

    if (index === -1) {
      return NextResponse.json({ error: 'Kategorie nicht gefunden' }, { status: 404 });
    }

    db.categories[index] = { ...db.categories[index], ...body };
    await saveDatabaseAsync(db);

    return NextResponse.json({ category: db.categories[index], message: 'Kategorie aktualisiert' });
  } catch (error) {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const db = await getDatabaseAsync();

    const index = db.categories.findIndex((c) => c.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Kategorie nicht gefunden' }, { status: 404 });
    }

    db.categories.splice(index, 1);
    await saveDatabaseAsync(db);

    return NextResponse.json({ message: 'Kategorie gelöscht' });
  } catch (error) {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}

