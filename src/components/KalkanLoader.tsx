'use client';

import React, { useEffect, useState } from 'react';

interface KalkanLoaderProps {
  brandName?: string;
  brandSubtitle?: string;
}

export default function KalkanLoader({
  brandName = 'KALKAN RESTAURANT',
  brandSubtitle = 'Die Kunst der japanischen Küche',
}: KalkanLoaderProps) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (window.location.hash && window.location.hash !== '#hero') {
      setGone(true);
      return;
    }
    const dismiss = () => setGone(true);
    const timer = setTimeout(dismiss, 2250);
    window.addEventListener('wheel', dismiss, { once: true, passive: true });
    window.addEventListener('touchstart', dismiss, { once: true, passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('wheel', dismiss);
      window.removeEventListener('touchstart', dismiss);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      onClick={() => setGone(true)}
      role="status"
      aria-label="Kalkan Restaurant wird geladen"
      className="fixed inset-0 z-[300] bg-[#171310] flex items-center justify-center overflow-hidden cursor-pointer animate-kalkan-loader"
    >
      {/* Rising Crimson Sun */}
      <div
        aria-hidden="true"
        className="absolute w-[56vmin] h-[56vmin] rounded-full bg-gradient-to-b from-[#c9333d] to-[#A52A32] shadow-[0_0_120px_rgba(165,42,50,0.65)] animate-kalkan-rise"
      />

      {/* Title */}
      <div className="relative z-10 text-center px-6 animate-kalkan-fade">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-3 font-medium">
          {brandSubtitle}
        </p>
        <h1 className="font-jp font-black uppercase text-[clamp(1.5rem,6vw,3.6rem)] leading-none text-[#FFF1DC] drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)]">
          {brandName}
        </h1>
      </div>
    </div>
  );
}
