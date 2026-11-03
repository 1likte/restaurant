'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  ChevronDown,
  Menu as MenuIcon,
  X,
  MapPin,
  Clock,
} from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useSiteData, DEFAULT_LOGO } from '@/lib/use-site-data';

interface NavbarProps {
  onSearchClick?: () => void;
  onOrderNowClick?: () => void;
  onOffersClick?: () => void;
}

export default function Navbar({
  onSearchClick,
  onOrderNowClick,
  onOffersClick,
}: NavbarProps) {
  const pathname = usePathname();
  const { totalItemsCount, subtotal, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuDropdownOpen, setMenuDropdownOpen] = useState(false);
  const { content, settings } = useSiteData();
  const addressShort = settings?.address ? `${settings.address}, ${settings.city || ''}`.replace(/,\s*$/, '') : 'Friedrichstraße 142, Berlin';
  const hoursShort = settings?.openingHours || '11:30 - 23:00 Uhr';

  const isAdmin = pathname.startsWith('/admin');

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 h-20 bg-[#070709]/80 backdrop-blur-md border-b border-[#d6ad65]/20 select-none transition-all shadow-xl">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
          
          {/* 1. LEFT: ORIGINAL KAIRO FUSION LOGO (Transparent Crest Emblem, Seamless, No Box) */}
          <Link href="/" className="flex items-center py-1 group shrink-0" aria-label="KAIRO FUSION">
            <img
              src={content?.headerLogo || content?.logoImage || DEFAULT_LOGO}
              alt="KAIRO FUSION"
              className="h-12 sm:h-14 w-auto object-contain filter drop-shadow-[0_2px_12px_rgba(214,173,101,0.35)] transition-transform duration-200 group-hover:scale-105"
            />
          </Link>

          {/* 2. CENTER: ORIGINAL SLEEK NAVIGATION */}
          {!isAdmin && (
            <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-wider">
              {/* Active Home Pill */}
              <Link
                href="/"
                className="px-4 py-1.5 rounded-full border border-[#d6ad65]/80 bg-[#d6ad65]/15 text-white font-semibold text-xs shadow-[0_0_15px_rgba(214,173,101,0.25)] transition-all hover:bg-[#d6ad65]/25"
              >
                Home
              </Link>

              {/* Menu Dropdown */}
              <div
                className="relative group py-2"
                onMouseEnter={() => setMenuDropdownOpen(true)}
                onMouseLeave={() => setMenuDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={onOrderNowClick}
                  className="text-gray-200 hover:text-[#d6ad65] transition-colors flex items-center gap-1.5 focus:outline-none"
                >
                  <span>Menu</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${menuDropdownOpen ? 'rotate-180 text-[#d6ad65]' : 'opacity-70'}`} />
                </button>

                {menuDropdownOpen && (
                  <div className="absolute top-full left-0 pt-2 w-52 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="bg-[#121218]/95 border border-white/10 rounded-2xl shadow-2xl p-2 text-xs divide-y divide-white/5 backdrop-blur-xl">
                      <a
                        href="#section-burgers"
                        onClick={() => setMenuDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-gray-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <span className="text-base">🍔</span>
                        <span className="font-semibold">Burgers</span>
                      </a>
                      <a
                        href="#section-sushi"
                        onClick={() => setMenuDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-gray-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <span className="text-base">🍣</span>
                        <span className="font-semibold">Sushi</span>
                      </a>
                      <a
                        href="#section-salads"
                        onClick={() => setMenuDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-gray-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <span className="text-base">🥗</span>
                        <span className="font-semibold">Salate</span>
                      </a>
                      <a
                        href="#section-drinks"
                        onClick={() => setMenuDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-gray-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <span className="text-base">🍹</span>
                        <span className="font-semibold">Drinks</span>
                      </a>
                      <a
                        href="#section-desserts"
                        onClick={() => setMenuDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-gray-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <span className="text-base">🍰</span>
                        <span className="font-semibold">Desserts</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/contact" className="text-gray-200 hover:text-[#d6ad65] transition-colors">
                Über uns
              </Link>
              <a href="#gallery" className="text-gray-200 hover:text-[#d6ad65] transition-colors">
                Galerie
              </a>
              {onOffersClick ? (
                <button
                  type="button"
                  onClick={onOffersClick}
                  className="text-gray-200 hover:text-[#d6ad65] transition-colors"
                >
                  Deals
                </button>
              ) : (
                <Link href="/contact" className="text-gray-200 hover:text-[#d6ad65] transition-colors">
                  Deals
                </Link>
              )}
              <Link href="/contact" className="text-gray-200 hover:text-[#d6ad65] transition-colors">
                Kontakt
              </Link>
            </nav>
          )}

          {/* 3. RIGHT: ADDRESS, HOURS, CART & BESTELLEN BUTTON (Exact Original Header) */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0 text-xs">
            {/* Address */}
            <div className="hidden xl:flex items-center gap-1.5 text-gray-300">
              <MapPin className="w-3.5 h-3.5 text-[#d6ad65]" />
              <span className="text-[11px] text-gray-300">{addressShort}</span>
            </div>

            {/* Hours */}
            <div className="hidden 2xl:flex items-center gap-1.5 text-gray-300">
              <Clock className="w-3.5 h-3.5 text-[#d6ad65]" />
              <span className="text-[11px] text-gray-300">{hoursShort}</span>
            </div>

            {/* Shopping Cart Pill */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-white hover:text-[#d6ad65] transition-colors flex items-center"
              aria-label="Warenkorb"
            >
              <ShoppingBag className="w-5 h-5 text-[#d6ad65]" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#b51f32] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {totalItemsCount}
                </span>
              )}
            </button>

            {/* Bestellen Button (Original Golden Pill) */}
            <button
              type="button"
              onClick={onOrderNowClick}
              className="px-5 py-2 rounded-full border border-[#d6ad65] hover:bg-[#d6ad65]/20 text-white font-semibold text-xs tracking-wide transition-all shadow-[0_0_15px_rgba(214,173,101,0.2)] hover:scale-105 active:scale-95 flex items-center gap-1.5"
            >
              <span>Bestellen</span>
              <span className="text-[#d6ad65]">→</span>
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full bg-[#14141d] border border-white/10 text-gray-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE MENU */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/95 backdrop-blur-2xl lg:hidden pt-24 px-6 pb-12 flex flex-col justify-between animate-in fade-in duration-200">
          <nav className="space-y-2 text-base font-semibold">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 px-4 rounded-2xl bg-[#d6ad65]/20 text-[#d6ad65]"
            >
              🍱 Home & Speisekarte
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 px-4 rounded-2xl text-gray-200 hover:bg-white/5"
            >
              📍 Kontakt & VIP Club
            </Link>
            <Link
              href="/datenschutz"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 px-4 rounded-2xl text-gray-200 hover:bg-white/5"
            >
              🛡️ Datenschutzerklärung
            </Link>
            <Link
              href="/impressum"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 px-4 rounded-2xl text-gray-200 hover:bg-white/5"
            >
              ⚖️ Impressum
            </Link>
          </nav>

          <div className="pt-6 border-t border-white/10 space-y-2 text-xs text-gray-400">
            <p className="text-white font-bold">KAIRO FUSION Berlin Mitte</p>
            <p>📍 Friedrichstraße 142, 10117 Berlin</p>
            <p>📞 Hotline: +49 30 9876 5432</p>
            <p>⏰ Täglich: 11:30 - 23:00 Uhr</p>
          </div>
        </div>
      )}
    </>
  );
}
