import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { NewsletterSubscriber } from '@/lib/types';

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json({ subscribers: db.newsletterSubscribers || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch subscribers' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, subscribedEmail, subscribedSms } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Bitte geben Sie Ihre E-Mail-Adresse ein.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' },
        { status: 400 }
      );
    }

    if (!subscribedEmail && !subscribedSms) {
      return NextResponse.json(
        { error: 'Bitte wählen Sie mindestens eine Benachrichtigungsart (E-Mail oder SMS) aus.' },
        { status: 400 }
      );
    }

    if (subscribedSms && !phone) {
      return NextResponse.json(
        { error: 'Für den SMS-Empfang ist eine gültige Mobilfunknummer erforderlich.' },
        { status: 400 }
      );
    }

    const db = await getDatabaseAsync();
    if (!db.newsletterSubscribers) db.newsletterSubscribers = [];

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingIndex = db.newsletterSubscribers.findIndex(
      (s) => s.email.toLowerCase() === normalizedEmail
    );

    const subscriberData: NewsletterSubscriber = {
      id: existingIndex >= 0 ? db.newsletterSubscribers[existingIndex].id : `sub-${Date.now()}`,
      name: name ? String(name).trim() : undefined,
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : undefined,
      subscribedEmail: Boolean(subscribedEmail),
      subscribedSms: Boolean(subscribedSms),
      consentTimestamp: new Date().toISOString(),
      confirmed: true, // Double-opt in simulated for desktop
    };

    if (existingIndex >= 0) {
      db.newsletterSubscribers[existingIndex] = subscriberData;
    } else {
      db.newsletterSubscribers.unshift(subscriberData);
    }

    await saveDatabaseAsync(db);

    return NextResponse.json({
      success: true,
      message: 'Erfolgreich angemeldet! Ihr 20% Willkommens-Gutscheincode lautet: KALKAN20',
      voucherCode: 'KALKAN20',
    });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    return NextResponse.json({ error: 'Fehler bei der Anmeldung' }, { status: 500 });
  }
}

