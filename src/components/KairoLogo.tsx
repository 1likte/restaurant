import React from 'react';

/** Crisp vector KAIRO FUSION logo: gold torii gate inside a red brush circle + gold wordmark. */
export default function KairoLogo({
  className = '',
  showText = true,
  iconClassName = 'h-11 w-11',
}: {
  className?: string;
  showText?: boolean;
  iconClassName?: string;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 64 64" className={`${iconClassName} flex-shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="kfGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e2b0" />
            <stop offset="50%" stopColor="#d6ad65" />
            <stop offset="100%" stopColor="#a87c2e" />
          </linearGradient>
        </defs>
        {/* Red brush circle */}
        <path
          d="M50 12 A26 26 0 1 0 56 40"
          fill="none"
          stroke="#c41e34"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.95"
        />
        <path d="M47 10 A27 27 0 0 1 57 26" fill="none" stroke="#c41e34" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        {/* Torii gate */}
        <g fill="url(#kfGold)">
          <path d="M14 20 Q32 15 50 20 L49 24 Q32 20 15 24 Z" />
          <rect x="18" y="28" width="28" height="3" rx="0.8" />
          <rect x="21" y="23" width="3.6" height="27" rx="0.8" />
          <rect x="39.4" y="23" width="3.6" height="27" rx="0.8" />
          <rect x="30.4" y="24" width="3.2" height="5" />
        </g>
        {/* Gold swoosh */}
        <path d="M10 50 Q32 42 56 46" fill="none" stroke="url(#kfGold)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      {showText && (
      <div className="flex flex-col leading-none">
        <span className="font-serif text-[26px] font-semibold tracking-[0.12em] bg-gradient-to-b from-[#f6e2b0] via-[#d6ad65] to-[#a87c2e] bg-clip-text text-transparent">
          KAIRO
        </span>
        <span className="mt-1 text-center font-serif text-[9px] tracking-[0.55em] text-[#d6ad65]">FUSION</span>
      </div>
      )}
    </div>
  );
}

