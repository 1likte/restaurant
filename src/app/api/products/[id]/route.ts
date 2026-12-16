import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabaseAsync();
    const product = db.products.find((p) => p.id === params.id);
    if (!product) {
      return NextResponse.json({ error: 'Produkt nicht gefunden' }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();
    const index = db.products.findIndex((p) => p.id === params.id);

    if (index === -1) {
      return NextResponse.json({ error: 'Produkt nicht gefunden' }, { status: 404 });
    }

    db.products[index] = {
      ...db.products[index],
      ...body,
      price: body.price !== undefined ? parseFloat(body.price) : db.products[index].price,
      discountPrice: body.discountPrice ? parseFloat(body.discountPrice) : undefined,
    };

    await saveDatabaseAsync(db);
    return NextResponse.json({ product: db.products[index], message: 'Produkt aktualisiert' });
  } catch (error) {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabaseAsync();
    const index = db.products.findIndex((p) => p.id === params.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Produkt nicht gefunden' }, { status: 404 });
    }

    db.products.splice(index, 1);
    await saveDatabaseAsync(db);
    return NextResponse.json({ message: 'Produkt gelöscht' });
  } catch (error) {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}

