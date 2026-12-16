import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json(
      { orders: db.orders },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `KF-${randomSuffix}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customer: {
        name: body.customer?.name || 'Gast',
        email: body.customer?.email || '',
        phone: body.customer?.phone || '',
        street: body.customer?.street || '',
        houseNumber: body.customer?.houseNumber || '',
        zipCode: body.customer?.zipCode || '',
        city: body.customer?.city || 'Berlin',
        notes: body.customer?.notes || '',
      },
      deliveryType: body.deliveryType || 'delivery',
      paymentMethod: body.paymentMethod || 'cash',
      paymentStatus: body.paymentMethod === 'stripe' ? 'paid' : 'pending',
      items: body.items || [],
      subtotal: parseFloat(body.subtotal) || 0,
      deliveryFee: parseFloat(body.deliveryFee) || 0,
      discount: parseFloat(body.discount) || 0,
      couponCode: body.couponCode || undefined,
      total: parseFloat(body.total) || 0,
      status: 'Neue Bestellung',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // If coupon used, increment coupon usage
    if (newOrder.couponCode) {
      const c = db.coupons.find((cp) => cp.code === newOrder.couponCode);
      if (c) c.usageCount = (c.usageCount || 0) + 1;
    }

    db.orders.unshift(newOrder);
    await saveDatabaseAsync(db);

    return NextResponse.json(
      { order: newOrder, message: 'Bestellung erfolgreich aufgegeben' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Order creation failed:', error);
    return NextResponse.json({ error: 'Fehler beim Aufgeben der Bestellung' }, { status: 500 });
  }
}

