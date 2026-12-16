import { NextResponse } from 'next/server';
import { getDatabaseAsync, saveDatabaseAsync } from '@/lib/db';
import { ContactMessage } from '@/lib/types';

export async function GET() {
  try {
    const db = await getDatabaseAsync();
    return NextResponse.json({ messages: db.contactMessages || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message, consent } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, E-Mail und Nachricht sind Pflichtfelder.' },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        { error: 'Bitte stimmen Sie der Datenschutzerklärung zu.' },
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

    const db = await getDatabaseAsync();
    if (!db.contactMessages) db.contactMessages = [];

    const newMessage: ContactMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : undefined,
      subject: subject ? String(subject).trim() : 'Allgemeine Anfrage',
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    db.contactMessages.unshift(newMessage);
    await saveDatabaseAsync(db);

    return NextResponse.json({
      success: true,
      message: 'Vielen Dank für Ihre Nachricht! Unser Kalkan Restaurant Team wird sich in Kürze bei Ihnen melden.',
      id: newMessage.id,
    });
  } catch (error) {
    console.error('Contact submit error:', error);
    return NextResponse.json({ error: 'Interner Serverfehler beim Senden' }, { status: 500 });
  }
}

