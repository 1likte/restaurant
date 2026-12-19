'use client';

import { motion } from 'framer-motion';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  Search,
  Sparkles,
  Calendar,
  Instagram,
  Facebook,
  Linkedin,
  Send,
  MessageCircle,
} from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useSiteData } from '@/lib/use-site-data';

interface NavbarProps {
  onSearchClick?: () => void;
  onOrderNowClick?: () => void;
  onOffersClick?: () => void;
  onReserveClick?: () => void;
}

export default function Navbar({
  onSearchClick,
  onOrderNowClick,
  onReserveClick,
}: NavbarProps) {
  const pathname = usePathname();
  const { totalItemsCount, subtotal, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { content, settings } = useSiteData();

  const isAdmin = pathname.startsWith('/admin');
  const brandName = content?.brandName || settings?.restaurantName || 'KALKAN RESTAURANT';
  const brandSubtitle =
    content?.brandSubtitle && content.brandSubtitle !== 'The Art of Japanese Cuisine'
      ? content.brandSubtitle
      : 'Die Kunst der japanischen Küche';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Laufband', href: '/#hero' },
    { label: 'Reise', href: '/#tour' },
    { label: 'Handwerk', href: '/#asm' },
    { label: 'Signaturen', href: '/#menu' },
    { label: 'Speisekarte', href: '/#full' },
    { label: 'Eigene Rolle', href: '/#build' },
  ];

  const normalizeWhatsApp = (raw?: string) => {
    const v = (raw || '').trim();
    if (!v) return '';
    if (v.startsWith('http://') || v.startsWith('https://')) return v;
    const digits = v.replace(/[^\d]/g, '');
    return digits ? `https://wa.me/${digits}` : '';
  };

  const normalizeTelegram = (raw?: string) => {
    const v = (raw || '').trim();
    if (!v) return '';
    if (v.startsWith('http://') || v.startsWith('https://')) return v;
    return `https://t.me/${v.replace(/^@/, '')}`;
  };

  const socialItems = [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: normalizeWhatsApp(content?.whatsappUrl),
      icon: MessageCircle,
    },
    {
      id: 'telegram',
      label: 'Telegram',
      href: normalizeTelegram(content?.telegramUrl),
      icon: Send,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: (content?.instagramUrl || '').trim(),
      icon: Instagram,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: (content?.linkedinUrl || '').trim(),
      icon: Linkedin,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: (content?.facebookUrl || '').trim(),
      icon: Facebook,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 w-full max-w-[100vw] overflow-hidden z-[70] h-16 sm:h-20 select-none transition-all duration-500 ${
          scrolled
            ? 'bg-[#171310]/85 backdrop-blur-xl border-b border-[#C5A46D]/25 shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
            : 'bg-gradient-to-b from-[#171310]/80 to-transparent border-b border-transparent'
        }`}
      >
        <div className="w-full px-3 sm:px-6 lg:px-10 h-full flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Wordmark (clean, fits 320px+ screens without pushing right buttons off) */}
          <Link
            href="/"
            className="flex items-center group min-w-0 flex-1 lg:flex-initial"
            aria-label={brandName}
          >
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-jp font-black text-[12px] sm:text-base tracking-[0.1em] sm:tracking-[0.22em] text-[#FFF1DC] group-hover:text-[#C5A46D] transition-colors truncate">
                {brandName}
              </span>
              <span className="text-[9px] tracking-[0.28em] uppercase text-[#C5A46D]/80 mt-0.5 hidden sm:block truncate">
                {brandSubtitle}
              </span>
            </div>
          </Link>

          {/* Center Nav */}
          {!isAdmin && (
            <nav className="hidden lg:flex items-center gap-1 bg-[#171310]/60 backdrop-blur-md border border-[#C5A46D]/20 rounded-full px-2 py-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider text-[#FFF1DC]/80 hover:text-[#FFF1DC] hover:bg-[#C5A46D]/15 transition-all"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/contact"
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider transition-all ${
                  pathname === '/contact'
                    ? 'bg-[#C5A46D]/25 text-[#FFF1DC] border border-[#C5A46D]/50'
                    : 'text-[#FFF1DC]/80 hover:text-[#FFF1DC] hover:bg-[#C5A46D]/15'
                }`}
              >
                Kontakt
              </Link>
            </nav>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Desktop Social Media Links (Admin-configured) */}
            {!isAdmin && socialItems.length > 0 && (
              <div className="hidden xl:flex items-center gap-1 pr-1 border-r border-[#C5A46D]/20">
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#C5A46D] border border-[#C5A46D]/25 text-[#FFF1DC]/80 hover:text-[#171310] flex items-center justify-center transition-all"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </a>
                  );
                })}
              </div>
            )}

            {onSearchClick && (
              <button
                type="button"
                onClick={onSearchClick}
                aria-label="Speisekarte durchsuchen"
                className="w-9 h-9 sm:w-auto sm:h-auto sm:p-2 rounded-full border border-[#C5A46D]/25 bg-[#171310]/60 text-[#FFF1DC]/80 hover:text-[#C5A46D] hover:border-[#C5A46D]/60 flex items-center justify-center transition-all shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {onReserveClick && (
              <button
                type="button"
                onClick={onReserveClick}
                className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C5A46D]/40 bg-[#171310]/60 hover:bg-[#C5A46D]/15 text-[#FFF1DC] text-xs font-semibold tracking-wider transition-all shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>Reservieren</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              type="button"
              id="cart-button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-9 sm:h-auto sm:py-2 rounded-full bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D]/60 text-[#FFF1DC] text-xs font-semibold tracking-wider shadow-[0_6px_24px_rgba(165,42,50,0.45)] transition-all active:scale-95 shrink-0"
              aria-label="Warenkorb öffnen"
            >
              <ShoppingBag className="w-4 h-4 text-[#FFF1DC]" />
              <span className="hidden sm:inline">
                {totalItemsCount > 0 ? `€${subtotal.toFixed(2)}` : 'Bestellen'}
              </span>
              {totalItemsCount > 0 && (
                <motion.span
                  key={totalItemsCount}
                  initial={{ scale: 1.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                  className="bg-[#FFF1DC] text-[#171310] text-[10px] font-black min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center"
                >
                  {totalItemsCount}
                </motion.span>
              )}
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-full bg-[#171310]/85 border border-[#C5A46D]/45 text-[#FFF1DC] flex items-center justify-center shrink-0"
              aria-label="Menü umschalten"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-[#171310]/98 backdrop-blur-2xl lg:hidden pt-20 px-6 pb-8 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            {/* Top Social Media Icons Bar */}
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#C5A46D]/20">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A46D]">
                Folge uns
              </span>
              <div className="flex items-center gap-2 flex-wrap justify-end">
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="w-9 h-9 rounded-full bg-white/5 hover:bg-[#C5A46D] border border-[#C5A46D]/35 text-[#FFF1DC] hover:text-[#171310] flex items-center justify-center transition-all"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Direct Reserve a Table Button */}
            {onReserveClick ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onReserveClick();
                }}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D]/70 text-[#FFF1DC] font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(165,42,50,0.4)] transition-all active:scale-95"
              >
                <Calendar className="w-4 h-4 text-[#C5A46D]" />
                <span>Tisch reservieren</span>
              </button>
            ) : (
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D]/70 text-[#FFF1DC] font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(165,42,50,0.4)] transition-all"
              >
                <Calendar className="w-4 h-4 text-[#C5A46D]" />
                <span>Tisch reservieren</span>
              </Link>
            )}

            <nav className="space-y-1 text-base font-medium">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 px-4 rounded-2xl text-[#FFF1DC] hover:bg-[#C5A46D]/15 hover:text-[#C5A46D] transition-colors font-jp tracking-wider"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-4 rounded-2xl text-[#FFF1DC]/80 hover:bg-[#C5A46D]/15 transition-colors"
              >
                Kontakt &amp; Standort
              </Link>
            </nav>
          </div>

          <div className="pt-5 mt-6 border-t border-[#C5A46D]/20 space-y-1 text-xs text-[#FFF1DC]/60">
            <p className="text-[#FFF1DC] font-jp font-bold tracking-widest">{brandName}</p>
            <p>{settings?.address ? `${settings.address}, ${settings.city || ''}` : 'Hauptstraße 192, Schwörstadt'}</p>
            <p>{settings?.phone || '+49 15204481954'}</p>
          </div>
        </div>
      )}
    </>
  );
}
