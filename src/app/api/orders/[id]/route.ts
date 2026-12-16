import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { OrderStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabaseAsync();
    const order = db.orders.find(
      (o) => o.id === params.id || o.orderNumber.toUpperCase() === params.id.toUpperCase()
    );
    if (!order) {
      return NextResponse.json({ error: 'Bestellung nicht gefunden' }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();
    const order = db.orders.find((o) => o.id === params.id);

    if (!order) {
      return NextResponse.json({ error: 'Bestellung nicht gefunden' }, { status: 404 });
    }

    if (body.status) {
      order.status = body.status as OrderStatus;
    }
    if (body.paymentStatus) {
      order.paymentStatus = body.paymentStatus;
    }
    order.updatedAt = new Date().toISOString();

    await saveDatabaseAsync(db);
    return NextResponse.json({ order, message: 'Status aktualisiert' });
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
    const index = db.orders.findIndex((o) => o.id === params.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Bestellung nicht gefunden' }, { status: 404 });
    }

    db.orders.splice(index, 1);
    await saveDatabaseAsync(db);
    return NextResponse.json({ message: 'Bestellung gelöscht' });
  } catch (error) {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}

