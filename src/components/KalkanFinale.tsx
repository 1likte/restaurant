'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Phone, Clock } from 'lucide-react';
import { SIGNATURE_DISHES, SignatureDish } from '@/lib/kalkan-plates';
import KalkanPlateVisual from '@/components/KalkanPlateVisual';
import { RestaurantSettings } from '@/lib/types';

interface KalkanFinaleProps {
  dishes?: SignatureDish[];
  brandName?: string;
  finaleTitle?: string;
  footerNote?: string;
  settings: RestaurantSettings | null;
  onReserveClick: () => void;
}

export default function KalkanFinale({
  dishes: dishesProp,
  brandName = 'KALKAN RESTAURANT',
  finaleTitle = 'SECHS SIGNATUREN. EIN AUSSERGEWÖHNLICHES ERLEBNIS.',
  footerNote,
  settings,
  onReserveClick,
}: KalkanFinaleProps) {
  const dishes = (dishesProp && dishesProp.length >= 2 ? dishesProp : SIGNATURE_DISHES).slice(0, 8);
  const displayFinaleTitle =
    finaleTitle === 'SIX SIGNATURES. ONE EXTRAORDINARY EXPERIENCE.'
      ? 'SECHS SIGNATUREN. EIN AUSSERGEWÖHNLICHES ERLEBNIS.'
      : finaleTitle;
  const displayFooterNote =
    footerNote && !footerNote.includes('The Art of Japanese Cuisine')
      ? footerNote
      : `© ${new Date().getFullYear()} ${brandName} — Die Kunst der japanischen Küche`;

  return (
    <section
      id="end"
      className="pt-24 pb-20 px-[5vw] text-center overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 35%, #3a0f12, #171310 70%)',
      }}
    >
      <p className="text-[11px] uppercase tracking-[0.35em] text-[#C5A46D] mb-3">
        Omakase · Frisch auf Bestellung gefertigt
      </p>
      <h2 className="font-jp font-black text-[clamp(1.8rem,5.5vw,3.8rem)] leading-tight text-[#FFF1DC] max-w-4xl mx-auto">
        {displayFinaleTitle}
      </h2>

      {/* Spinning Lazy-Susan Table */}
      <div
        className="relative w-[min(86vw,540px)] aspect-square my-14 mx-auto rounded-full border border-[#C5A46D]/40 shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #2b1c15 0%, #160f0c 58%, #0b0806 100%)',
        }}
      >
        {/* Subtle decorative inner gold ring */}
        <div className="pointer-events-none absolute inset-[14%] rounded-full border border-[#C5A46D]/15" />

        {/* Orbital Ring */}
        <div className="absolute inset-0 animate-kalkan-spin">
          {dishes.map((dish, i) => {
            const t = (i / dishes.length) * Math.PI * 2;
            const left = 50 + Math.sin(t) * 35.5;
            const top = 50 - Math.cos(t) * 35.5;
            return (
              <div
                key={dish.id}
                style={{
                  left: `${left.toFixed(3)}%`,
                  top: `${top.toFixed(3)}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute w-[25%] aspect-square"
              >
                <div className="w-full h-full animate-kalkan-spin-rev">
                  <KalkanPlateVisual dish={dish} uid={`fin${i}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Reserve Button */}
        <button
          type="button"
          onClick={onReserveClick}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#171310]/95 hover:bg-[#A52A32] border border-[#C5A46D]/80 text-[#FFF1DC] flex flex-col items-center justify-center gap-0.5 sm:gap-1 shadow-[0_0_45px_rgba(0,0,0,0.85)] transition-all hover:scale-105 active:scale-95"
        >
          <Calendar className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#C5A46D]" />
          <span className="font-jp font-bold text-[10px] sm:text-xs tracking-widest uppercase">
            Reservieren
          </span>
          <span className="text-[8px] sm:text-[10px] text-[#FFF1DC]/65">Tisch buchen</span>
        </button>
      </div>

      {/* Monumental Brand Display */}
      <div
        className="font-jp font-black text-[clamp(2.4rem,9.5vw,8.5rem)] leading-[0.95] text-[#A52A32] mt-8 break-words select-none"
        style={{ WebkitTextStroke: '1.5px #C5A46D' }}
      >
        {brandName}
      </div>

      {/* Info & Footer Links */}
      <footer className="mt-10 pt-8 border-t border-[#C5A46D]/20 max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#FFF1DC]/75 mb-6">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" />
            {settings?.address
              ? `${settings.address}, ${settings.city || ''}`
              : 'Hauptstraße 192, Schwörstadt'}
          </span>
          <span className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#C5A46D]" />
            {settings?.phone || '+49 15204481954'}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#C5A46D]" />
            {settings?.openingHours || 'Täglich 11:30 – 23:00 Uhr'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#C5A46D]/80 tracking-wider uppercase mb-5">
          <Link href="/contact" className="hover:text-[#FFF1DC] transition-colors">
            Kontakt
          </Link>
          <Link href="/impressum" className="hover:text-[#FFF1DC] transition-colors">
            Impressum
          </Link>
          <Link href="/datenschutz" className="hover:text-[#FFF1DC] transition-colors">
            Datenschutz
          </Link>
          <Link href="/agb" className="hover:text-[#FFF1DC] transition-colors">
            AGB
          </Link>
        </div>

        <p className="text-xs text-[#C5A46D]/60 tracking-[0.14em]">
          {displayFooterNote}
        </p>
      </footer>
    </section>
  );
}
