import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json(
      { settings: db.settings },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const db = await getDatabaseAsync();

    db.settings = {
      ...db.settings,
      ...body,
      minOrderAmount: parseFloat(body.minOrderAmount) || db.settings.minOrderAmount,
      deliveryFee: parseFloat(body.deliveryFee) || db.settings.deliveryFee,
      freeDeliveryThreshold: parseFloat(body.freeDeliveryThreshold) || db.settings.freeDeliveryThreshold,
    };

    await saveDatabaseAsync(db);
    return NextResponse.json({ settings: db.settings, message: 'Einstellungen erfolgreich gespeichert' });
  } catch (error) {
    return NextResponse.json({ error: 'Update settings failed' }, { status: 500 });
  }
}

