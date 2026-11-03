import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/lib/cart-context';
import { LangProvider } from '@/lib/lang-context';
import CartDrawer from '@/components/CartDrawer';
import CookieBanner from '@/components/CookieBanner';

export const metadata: Metadata = {
  title: 'KAIRO FUSION | A Fusion of Flavor • Burgers • Sushi • Fresh Salads',
  description:
    'KAIRO FUSION – Die perfekte Symbiose aus traditioneller japanischer Handwerkskunst und modernen amerikanischen Gourmet-Burgern in Berlin. Jetzt online bestellen.',
  keywords: [
    'Kairo Fusion',
    'Restaurant Berlin',
    'Sushi Berlin',
    'Gourmet Burger',
    'Lieferservice Berlin Mitte',
    'A Fusion of Flavor',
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
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,400;1,600;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Great+Vibes&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#08080a] text-[#f5f1e9] min-h-screen flex flex-col font-sans selection:bg-[#d6ad65] selection:text-black">
        <LangProvider>
          <CartProvider>
            <main className="flex-1">{children}</main>
            <CartDrawer />
            <CookieBanner />
          </CartProvider>
        </LangProvider>
      </body>
    </html>
  );
}
