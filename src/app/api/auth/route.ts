import { NextResponse } from 'next/server';

const ADMIN_USER = process.env.ADMIN_USER || 'chefyunuskalkan';
const ADMIN_PASS = process.env.ADMIN_PASS || 'Syncscribes1250.';
const AUTH_SECRET = 'kairo-fusion-secure-secret-token-2026';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (username === ADMIN_USER && password === ADMIN_PASS) {
      const response = NextResponse.json({
        success: true,
        user: { username: ADMIN_USER, role: 'admin' },
        token: AUTH_SECRET,
      });

      // Set cookie for session persistence
      response.cookies.set('kairo_admin_auth', AUTH_SECRET, {
        httpOnly: false, // Accessible by client if needed or true for security
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      return response;
    }

    return NextResponse.json({ error: 'Ungültiger Benutzername oder Passwort' }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ error: 'Auth failed' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Erfolgreich abgemeldet' });
  response.cookies.delete('kairo_admin_auth');
  return response;
}

