'use client';

import React, { useEffect, useRef, useState } from 'react';

const LAYERS = [
  {
    id: 0,
    img: '/images/nigiri-step-1.jpg',
    name: 'Shari-Reis',
    jp: '舎利',
    note: 'Warmer Koshihikari-Reis, von Hand geformt und mit gereiftem Akazu-Rotessig verfeinert.',
  },
  {
    id: 1,
    img: '/images/nigiri-step-2.jpg',
    name: 'Frischer Wasabi',
    jp: '本山葵',
    note: 'Frisch geriebene Hon-Wasabi-Wurzel aus Shizuoka, direkt zwischen Reis und Fisch.',
  },
  {
    id: 2,
    img: '/images/nigiri-step-3.jpg',
    name: 'Norwegischer Lachs',
    jp: 'サーモン',
    note: 'Zart marmorierter Lachsbauch in Sashimi-Qualität, perfekt auf dem Shari platziert.',
  },
  {
    id: 3,
    img: '/images/nigiri-step-4.jpg',
    name: 'Gerösteter Sesam',
    jp: '胡麻',
    note: 'Mit hausgemachter Nikiri-Sojaglasur bepinselt und mit goldbraunem Sesam vollendet.',
  },
  {
    id: 4,
    img: '/images/nigiri-step-5.jpg',
    name: 'Frühlingszwiebeln',
    jp: '葱',
    note: 'Gekrönt mit hauchdünn geschnittenen Negi-Ringen für vollendete Harmonie.',
  },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function KalkanSushiAssembly({
  title = 'PRÄZISION IN JEDER SCHICHT',
}: {
  title?: string;
}) {
  const displayTitle =
    title === 'PRECISION IN EVERY LAYER' ? 'PRÄZISION IN JEDER SCHICHT' : title;
  const secRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [scrollPos, setScrollPos] = useState(0); // 0 .. 4 continuous
  const [manualLayer, setManualLayer] = useState<number | null>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const sec = secRef.current;
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      setScrollPos(p * (LAYERS.length - 1));
      if (progressRef.current) {
        progressRef.current.style.width = `${(p * 100).toFixed(1)}%`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Subtle 3D interactive tilt following cursor
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1100px) rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    if (stageRef.current) {
      stageRef.current.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg)';
    }
  };

  const activeFloat = manualLayer !== null ? manualLayer : scrollPos;
  const shownIdx = clamp(Math.round(activeFloat), 0, LAYERS.length - 1);
  const shown = LAYERS[shownIdx];

  return (
    <section
      id="asm"
      ref={secRef}
      className="relative h-[240vh] sm:h-[300vh] bg-[#120e0c]"
    >
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center px-4 sm:px-[5vw] pt-16 sm:pt-20 pb-4 text-center overflow-hidden">
        <p className="text-[11px] uppercase tracking-[0.35em] text-[#C5A46D] mb-2">
          Scrollen zum Zubereiten · Schicht anklicken
        </p>
        <h2 className="font-jp font-black text-[clamp(1.8rem,5.2vw,3.6rem)] leading-tight text-[#FFF1DC]">
          {displayTitle}
        </h2>

        {/* Photorealistic 5-Stage Stacked Macro Nigiri Showcase (Zero square edges — pure circular fade into #120e0c) */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative w-[min(86vw,520px)] aspect-square my-1 sm:my-2 flex items-center justify-center"
        >
          <div
            ref={stageRef}
            className="relative w-full h-full rounded-full overflow-hidden transition-transform duration-300 ease-out will-change-transform"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle at 50% 50%, #000 42%, rgba(0,0,0,0.85) 54%, rgba(0,0,0,0.2) 65%, transparent 72%)',
              maskImage:
                'radial-gradient(circle at 50% 50%, #000 42%, rgba(0,0,0,0.85) 54%, rgba(0,0,0,0.2) 65%, transparent 72%)',
            }}
          >
            {LAYERS.map((layer, i) => {
              const opacity =
                i === 0
                  ? 1
                  : clamp(activeFloat - (i - 1), 0, 1);
              const zoom = 1.06 + (activeFloat / (LAYERS.length - 1)) * 0.05;

              return (
                <img
                  key={layer.id}
                  src={layer.img}
                  alt={layer.name}
                  draggable={false}
                  style={{
                    opacity,
                    transform: `scale(${zoom.toFixed(4)})`,
                    filter: 'brightness(0.92) contrast(1.08)',
                  }}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ease-out select-none pointer-events-none"
                />
              );
            })}

            {/* Seamless circular studio blend into #120e0c */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, transparent 40%, rgba(18,14,12,0.55) 58%, #120e0c 74%)',
              }}
            />
          </div>
        </div>

        {/* Thin Gold Progress Bar */}
        <div className="w-40 h-0.5 rounded-full bg-white/10 overflow-hidden mb-3">
          <div ref={progressRef} className="h-full bg-[#C5A46D] rounded-full w-0" />
        </div>

        {/* Interactive Layer Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {LAYERS.map((layer, i) => {
            const active = i === shownIdx;
            return (
              <button
                key={layer.id}
                type="button"
                onMouseEnter={() => setManualLayer(i)}
                onMouseLeave={() => setManualLayer(null)}
                onClick={() => setManualLayer(manualLayer === i ? null : i)}
                className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs tracking-wider transition-all border ${
                  active
                    ? 'bg-[#C5A46D] text-[#171310] border-[#C5A46D] font-bold scale-105'
                    : 'bg-white/5 text-[#FFF1DC]/70 border-[#C5A46D]/25 hover:border-[#C5A46D]/60'
                }`}
              >
                0{i + 1} · {layer.name}
              </button>
            );
          })}
        </div>

        {/* Chef Craft Note */}
        <div className="mt-3.5 max-w-md min-h-[3.2rem]">
          <p className="font-jp text-sm text-[#C5A46D] tracking-[0.22em] uppercase">
            {shown.name} · {shown.jp}
          </p>
          <p className="text-xs sm:text-sm text-[#FFF1DC]/75 mt-1">{shown.note}</p>
        </div>
      </div>
    </section>
  );
}
