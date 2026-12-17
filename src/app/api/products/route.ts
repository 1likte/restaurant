import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json(
      { products: db.products },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: body.name || 'Neues Gericht',
      nameEn: body.nameEn || body.name,
      nameTr: body.nameTr || body.name,
      description: body.description || '',
      descriptionEn: body.descriptionEn || body.description,
      descriptionTr: body.descriptionTr || body.description,
      price: parseFloat(body.price) || 0,
      discountPrice: body.discountPrice ? parseFloat(body.discountPrice) : undefined,
      categoryId: body.categoryId || 'burgers',
      image: body.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=900&auto=format&fit=crop',
      videoUrl: body.videoUrl || '',
      tags: body.tags || [],
      allergens: body.allergens || [],
      isAvailable: body.isAvailable !== false,
      isFeatured: Boolean(body.isFeatured),
      weight: body.weight || '',
      optionGroups: body.optionGroups || [],
      extras: body.extras || [],
      sortOrder: db.products.length + 1,
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    await saveDatabaseAsync(db);

    return NextResponse.json({ product: newProduct, message: 'Produkt erfolgreich erstellt' }, { status: 201 });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

