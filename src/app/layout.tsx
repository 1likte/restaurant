import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CartProvider } from '@/lib/cart-context';
import { LangProvider } from '@/lib/lang-context';
import CartDrawer from '@/components/CartDrawer';
import CookieBanner from '@/components/CookieBanner';
import SecretAdminTrigger from '@/components/SecretAdminTrigger';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#171310',
};

export const metadata: Metadata = {
  title: 'Kalkan Restaurant — Die Kunst der japanischen Küche',
  description:
    'Kalkan Restaurant — Einzigartiges japanisches Genusserlebnis. Handgefertigtes Sushi, Signature Sashimi, Gourmet-Fusion-Kreationen und Online-Bestellung.',
  keywords: [
    'Kalkan Restaurant',
    'Japanische Küche',
    'Sushi',
    'Sashimi',
    'Omakase',
    'Fine Dining',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@500;700;900&family=Space+Grotesk:wght@400;500;600;700&family=Cinzel:wght@500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#171310] text-[#FFF1DC] min-h-screen flex flex-col font-sans selection:bg-[#C5A46D] selection:text-[#171310]">
        <LangProvider>
          <CartProvider>
            <main className="flex-1">{children}</main>
            <CartDrawer />
            <CookieBanner />
            <SecretAdminTrigger />
          </CartProvider>
        </LangProvider>
      </body>
    </html>
  );
}
