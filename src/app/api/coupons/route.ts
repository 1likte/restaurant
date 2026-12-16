import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { Coupon } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json(
      { coupons: db.coupons },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch coupons' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();

    // If request contains code and subtotal -> validate coupon for cart
    if (body.subtotal !== undefined && body.code) {
      const code = String(body.code).trim().toUpperCase();
      const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.isActive);

      if (!coupon) {
        return NextResponse.json({ error: 'Gutscheincode nicht gefunden oder inaktiv' }, { status: 400 });
      }

      if (new Date(coupon.validUntil).getTime() < Date.now()) {
        return NextResponse.json({ error: 'Gutscheincode ist abgelaufen' }, { status: 400 });
      }

      if (body.subtotal < coupon.minOrder) {
        return NextResponse.json(
          { error: `Mindestbestellwert für diesen Gutschein ist €${coupon.minOrder.toFixed(2)}` },
          { status: 400 }
        );
      }

      return NextResponse.json({ coupon, message: 'Gutschein erfolgreich angewendet!' });
    }

    // Else: create or update coupon (Admin)
    const newCoupon: Coupon = {
      code: String(body.code).trim().toUpperCase(),
      type: body.type === 'fixed' ? 'fixed' : 'percent',
      value: parseFloat(body.value) || 0,
      minOrder: parseFloat(body.minOrder) || 0,
      validUntil: body.validUntil || '2027-12-31',
      isActive: body.isActive !== false,
      usageCount: body.usageCount || 0,
    };

    const existingIdx = db.coupons.findIndex((c) => c.code === newCoupon.code);
    if (existingIdx > -1) {
      db.coupons[existingIdx] = newCoupon;
    } else {
      db.coupons.push(newCoupon);
    }

    await saveDatabaseAsync(db);
    return NextResponse.json({ coupon: newCoupon, message: 'Gutschein gespeichert' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Fehler beim Gutschein-Vorgang' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const db = await getDatabaseAsync();

    const idx = db.coupons.findIndex((c) => c.code === code);
    if (idx === -1) {
      return NextResponse.json({ error: 'Gutschein nicht gefunden' }, { status: 404 });
    }

    db.coupons.splice(idx, 1);
    await saveDatabaseAsync(db);
    return NextResponse.json({ message: 'Gutschein gelöscht' });
  } catch (error) {
    return NextResponse.json({ error: 'Delete coupon failed' }, { status: 500 });
  }
}

