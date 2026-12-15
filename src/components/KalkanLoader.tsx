'use client';

import React, { useEffect, useState } from 'react';

interface KalkanLoaderProps {
  brandName?: string;
  brandSubtitle?: string;
}

export default function KalkanLoader({
  brandName = 'KALKAN RESTAURANT',
  brandSubtitle = 'The Art of Japanese Cuisine',
}: KalkanLoaderProps) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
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
      aria-label="Loading Kalkan Restaurant"
      className="fixed inset-0 z-[300] bg-[#171310] grid place-items-center cursor-pointer animate-kalkan-loader"
    >
      {/* Rising Crimson Sun */}
      <div className="absolute w-[58vmin] h-[58vmin] rounded-full bg-gradient-to-b from-[#c9333d] to-[#A52A32] shadow-[0_0_120px_rgba(165,42,50,0.65)] animate-kalkan-rise" />

      {/* Subtle Japanese Kanji behind text */}
      <span className="absolute font-jp text-[26vmin] font-black text-[#171310]/20 select-none pointer-events-none">
        盾
      </span>

      {/* Title */}
      <div className="relative text-center px-6 animate-kalkan-fade">
        <p className="text-[11px] uppercase tracking-[0.4em] text-[#C5A46D] mb-3 font-medium">
          {brandSubtitle}
        </p>
        <h1 className="font-jp font-black text-[clamp(1.6rem,6vw,3.6rem)] leading-none text-[#FFF1DC] drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)]">
          {brandName}
        </h1>
      </div>
    </div>
  );
}
