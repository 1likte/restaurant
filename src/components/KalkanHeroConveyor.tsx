'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Flame, Utensils, ShoppingBag, Check } from 'lucide-react';
import {
  SIGNATURE_DISHES,
  SignatureDish,
  signatureToProduct,
} from '@/lib/kalkan-plates';
import { localizeDishDe } from '@/lib/de-display';
import KalkanPlateVisual from '@/components/KalkanPlateVisual';
import { useCart } from '@/lib/cart-context';
import confetti from 'canvas-confetti';

interface KalkanHeroConveyorProps {
  dishes?: SignatureDish[];
  tagline?: string;
  currency?: string;
  onViewMenu: () => void;
  onBookTable: () => void;
}

export default function KalkanHeroConveyor({
  dishes: dishesProp,
  tagline = 'Jeder Bissen. Eine eigene Welt.',
  currency = '€',
  onViewMenu,
  onBookTable,
}: KalkanHeroConveyorProps) {
  const displayTagline =
    tagline === 'Every Bite. A Different World.' ? 'Jeder Bissen. Eine eigene Welt.' : tagline;
  const { addToCart, setIsCartOpen } = useCart();
  const [activeIdx, setActiveIdx] = useState(0);
  const [textSwitching, setTextSwitching] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const soyRef = useRef<HTMLDivElement>(null);
  const ptsRef = useRef<HTMLDivElement>(null);
  const plateElsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Physics state refs for buttery 60fps conveyor animation
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const idxRef = useRef(0);
  const sweepingRef = useRef(false);
  const midRef = useRef(false);
  const draggingRef = useRef(false);
  const visibleRef = useRef(true);
  const dragStateRef = useRef({ sx: 0, st0: 0, lx: 0, lt: 0, v: 0 });

  const dishes = useMemo(
    () => (dishesProp && dishesProp.length >= 2 ? dishesProp : SIGNATURE_DISHES).map(localizeDishDe),
    [dishesProp]
  );
  const safeIdx = activeIdx >= dishes.length ? 0 : activeIdx;
  const currentDish: SignatureDish = dishes[safeIdx];

  // Floating particles per dish
  const particles = useMemo(() => {
    const cols = [...currentDish.colors, '#FFF1DC'];
    return Array.from({ length: 18 }, (_, i) => {
      const seed = (activeIdx + 1) * 31 + i * 17;
      const r1 = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(seed * 78.233) * 43758.5453) % 1;
      const r3 = Math.abs(Math.sin(seed * 45.164) * 43758.5453) % 1;
      const size = 6 + r1 * 14;
      return {
        left: `${(r1 * 96 + 2).toFixed(1)}%`,
        top: `${(r2 * 92 + 4).toFixed(1)}%`,
        width: `${size.toFixed(1)}px`,
        height: `${(size * (0.6 + r3 * 0.55)).toFixed(1)}px`,
        background: cols[i % cols.length],
        depth: Math.round(r3 * 55 - 15),
        duration: `${(4 + r2 * 4.5).toFixed(1)}s`,
        delay: `-${(r1 * 5).toFixed(1)}s`,
        rotate: `${Math.round(r3 * 360)}deg`,
      };
    });
  }, [activeIdx, currentDish]);

  const applyThemeColors = useCallback((dish: SignatureDish) => {
    if (!heroRef.current) return;
    const [c1, c2, c3] = dish.colors;
    heroRef.current.style.setProperty('--c1', c1);
    heroRef.current.style.setProperty('--c2', c2);
    heroRef.current.style.setProperty('--c3', c3);
  }, []);

  useEffect(() => {
    applyThemeColors(currentDish);
  }, [currentDish, applyThemeColors]);

  const go = useCallback((dir: number) => {
    if (sweepingRef.current || dir === 0) return;
    sweepingRef.current = true;
    midRef.current = false;
    targetRef.current = Math.round(targetRef.current) + dir;

    if (soyRef.current) {
      soyRef.current.animate(
        [{ transform: 'translateX(-110%)' }, { transform: 'translateX(110%)' }],
        { duration: 1050, easing: 'cubic-bezier(.6,0,.3,1)' }
      );
    }

    setTimeout(() => {
      midRef.current = true;
    }, 440);
    setTimeout(() => {
      sweepingRef.current = false;
    }, 1100);
  }, []);

  const pick = useCallback(
    (i: number) => {
      const n = dishes.length;
      let d = i - idxRef.current;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      go(d);
    },
    [dishes.length, go]
  );

  // Main 60fps orbital layout loop
  useEffect(() => {
    let rafId = 0;
    const n = dishes.length;
    plateElsRef.current.length = n;

    const layout = () => {
      const st = stageRef.current;
      if (!st) return;
      const W = st.clientWidth;
      const H = st.clientHeight;

      plateElsRef.current.forEach((el, i) => {
        if (!el) return;
        let o = (((i - posRef.current) % n) + n) % n;
        if (o > n / 2) o -= n;
        const t = (o * 2 * Math.PI) / n;
        const dp = Math.cos(t);
        const k = (dp + 1) / 2;
        const x = Math.sin(t) * W * (W < 700 ? 0.34 : 0.36);
        const y = dp * H * 0.16 - H * 0.14;
        const scale = 0.34 + 0.66 * k * k;
        el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(Math.round(k * 100));
        el.style.opacity = String((0.45 + 0.55 * k).toFixed(3));
      });
    };

    const tick = () => {
      if (visibleRef.current) {
        posRef.current += (targetRef.current - posRef.current) * 0.11;
        layout();
        const w = ((Math.round(targetRef.current) % n) + n) % n;
        if (w !== idxRef.current && !(sweepingRef.current && !midRef.current)) {
          idxRef.current = w;
          if (!sweepingRef.current) {
            setTextSwitching(true);
            setTimeout(() => {
              setActiveIdx(w);
              setTextSwitching(false);
            }, 150);
          } else {
            setActiveIdx(w);
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [dishes.length]);

  // Intersection observer to pause RAF when hero is off-screen
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!visibleRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  // Pointer drag on conveyor stage
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (sweepingRef.current) return;
    draggingRef.current = true;
    dragStateRef.current = {
      sx: e.clientX,
      st0: targetRef.current,
      lx: e.clientX,
      lt: performance.now(),
      v: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const ds = dragStateRef.current;
    targetRef.current = ds.st0 - (e.clientX - ds.sx) / 160;
    const now = performance.now();
    ds.v = (e.clientX - ds.lx) / Math.max(1, now - ds.lt);
    ds.lx = e.clientX;
    ds.lt = now;
  };

  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    targetRef.current = Math.round(targetRef.current - dragStateRef.current.v * 1.2);
  };

  // Mouse parallax on floating particles
  const onHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current || !ptsRef.current) return;
    const r = heroRef.current.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width - 0.5).toFixed(3);
    const my = ((e.clientY - r.top) / r.height - 0.5).toFixed(3);
    ptsRef.current.style.setProperty('--mx', mx);
    ptsRef.current.style.setProperty('--my', my);
  };

  const handleOrderCurrent = () => {
    addToCart(signatureToProduct(currentDish), 1, [], []);
    setJustAdded(true);
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.65 },
      colors: [...currentDish.colors, '#C5A46D'],
    });
    setTimeout(() => {
      setJustAdded(false);
      setIsCartOpen(true);
    }, 550);
  };

  const ghostWord = currentDish.name.split(' ')[0].toUpperCase();
  const ghostVw = Math.min(5.8, 38 / Math.max(6, ghostWord.length)).toFixed(2);

  return (
    <>
      {/* Soy Sauce Wipe Overlay (clipped cleanly inside viewport so mobile never overflows horizontally) */}
      <div aria-hidden="true" className="fixed inset-0 z-[90] overflow-hidden pointer-events-none">
        <div
          ref={soyRef}
          className="absolute top-0 bottom-0 -left-[15%] w-[130%]"
          style={{
            transform: 'translateX(-110%)',
            background:
              'linear-gradient(90deg, transparent, #2b0f08 18%, #140603 50%, #2b0f08 82%, transparent)',
          }}
        />
      </div>

      <section
        id="hero"
        ref={heroRef}
        onMouseMove={onHeroMouseMove}
        className="kalkan-hero relative min-h-[100svh] h-[100svh] overflow-hidden select-none"
      >
        {/* Ambient Rising Sun Glow */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -bottom-[18vmin] w-[82vmin] h-[82vmin] -translate-x-1/2 rounded-full opacity-35 blur-[3px] pointer-events-none transition-colors duration-1000"
          style={{ background: 'var(--c2)' }}
        />

        {/* Compact Ghost Watermark Typography — sits cleanly above the lifted center plate */}
        <div
          key={`ghost-${safeIdx}`}
          aria-hidden="true"
          className={`absolute left-1/2 top-[43%] sm:top-[22%] -translate-x-1/2 -translate-y-1/2 z-[3] font-jp font-black whitespace-nowrap pointer-events-none select-none transition-all duration-700 ${
            textSwitching ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
          style={{
            fontSize: `clamp(1.5rem, ${ghostVw}vw, 4.6rem)`,
            lineHeight: 0.95,
            letterSpacing: '0.06em',
            maxWidth: '52vw',
            textAlign: 'center',
            color: 'color-mix(in srgb, var(--c3) 14%, transparent)',
            WebkitTextStroke: '1.25px color-mix(in srgb, var(--c3) 40%, transparent)',
          }}
        >
          {ghostWord}
        </div>

        {/* Floating Mouse-Parallax Ingredient Particles */}
        <div ref={ptsRef} aria-hidden="true" className="absolute inset-0 pointer-events-none z-[5]">
          {particles.map((p, idx) => (
            <i
              key={`${activeIdx}-${idx}`}
              className="absolute block rounded-[45%_55%_50%_50%] opacity-80 animate-kalkan-float"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: p.width,
                  height: p.height,
                  background: p.background,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                  rotate: p.rotate,
                  translate: `calc(var(--mx, 0) * ${p.depth}px) calc(var(--my, 0) * ${p.depth}px)`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Dish Info HUD (Top Left — compact so it never overlaps the lifted plates) */}
        <div
          className={`absolute left-[4vw] right-[4vw] top-[70px] sm:top-[92px] max-w-[390px] z-30 pointer-events-none transition-all duration-300 ${
            textSwitching ? 'opacity-0 translate-y-2.5' : 'opacity-100 translate-y-0'
          }`}
        >
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C5A46D] truncate">
              {displayTagline}
            </span>
            <span className="font-jp text-[11px] text-[#FFF1DC]/60 border-l border-[#C5A46D]/40 pl-2.5 shrink-0">
              {currentDish.jp}
            </span>
          </div>

          <h1
            className="font-jp font-black text-[clamp(1.45rem,3.3vw,2.75rem)] leading-[1.06] tracking-tight mb-2 drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]"
            style={{ color: 'var(--c3)' }}
          >
            {currentDish.name}
          </h1>

          <p className="text-xs sm:text-[13px] text-[#FFF1DC]/85 max-w-[38ch] leading-relaxed line-clamp-2 sm:line-clamp-3">
            {currentDish.description}
          </p>

          {/* Ingredient Pills */}
          <div className="flex flex-wrap gap-1.5 mt-2.5 sm:mt-3.5">
            {currentDish.ingredients.slice(0, 4).map((ing) => (
              <span
                key={ing}
                className="px-2.5 sm:px-3 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wide backdrop-blur-sm bg-black/20"
                style={{
                  border: '1px solid color-mix(in srgb, var(--c3) 65%, transparent)',
                  color: 'var(--c3)',
                }}
              >
                {ing}
              </span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mt-3.5 sm:mt-5 pointer-events-auto">
            <button
              type="button"
              onClick={handleOrderCurrent}
              className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase transition-all hover:scale-105 active:scale-95 shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
              style={{
                background: 'var(--c3)',
                color: 'var(--c1)',
              }}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Hinzugefügt!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Bestellen · {currency}{currentDish.price.toFixed(2)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onViewMenu}
              className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.13em] uppercase bg-black/35 hover:bg-black/55 backdrop-blur-md transition-all"
              style={{
                border: '1px solid color-mix(in srgb, var(--c3) 70%, transparent)',
                color: 'var(--c3)',
              }}
            >
              Speisekarte
            </button>

            <button
              type="button"
              onClick={onBookTable}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold tracking-[0.14em] uppercase bg-black/25 hover:bg-black/50 backdrop-blur-md transition-all"
              style={{
                border: '1px solid color-mix(in srgb, var(--c3) 45%, transparent)',
                color: 'var(--c3)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tisch reservieren</span>
            </button>
          </div>
        </div>

        {/* Right Side Interactive Tasting Profile Card (Desktop, flush right) */}
        <div className="hidden xl:flex flex-col gap-3 absolute right-4 sm:right-6 top-[104px] z-30 w-56 p-4 rounded-2xl bg-black/35 backdrop-blur-xl border border-[#C5A46D]/25 pointer-events-auto">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#C5A46D]">
            <span className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" /> Geschmacksprofil
            </span>
            <span className="text-[#FFF1DC]/70">{currentDish.pieces}</span>
          </div>
          {[
            { label: 'Umami', val: currentDish.profile.umami },
            { label: 'Frische', val: currentDish.profile.freshness },
            { label: 'Intensität', val: currentDish.profile.richness },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="flex justify-between text-[11px] text-[#FFF1DC]/80">
                <span>{stat.label}</span>
                <span className="font-mono text-[#C5A46D]">{stat.val}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${stat.val}%`,
                    background: 'linear-gradient(90deg, var(--c2), var(--c3))',
                  }}
                />
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#FFF1DC]/60">
            <span className="flex items-center gap-1">
              <Utensils className="w-3 h-3 text-[#C5A46D]" /> {currentDish.calories}
            </span>
            <span>Teller drehen ⇄</span>
          </div>
        </div>

        {/* Draggable Orbital Plate Stage — lifted cleanly above bottom arrow controls */}
        <div
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="absolute inset-x-0 bottom-[74px] sm:bottom-[84px] h-[44svh] sm:h-[50svh] cursor-grab active:cursor-grabbing z-10 touch-pan-y"
        >
          {dishes.map((dish, i) => (
            <div
              key={dish.id}
              ref={(el) => {
                plateElsRef.current[i] = el;
              }}
              onClick={() => {
                if (i !== safeIdx) pick(i);
              }}
              className="absolute left-1/2 top-1/2 aspect-square will-change-transform select-none cursor-pointer"
              style={{
                width: 'var(--ps)',
                filter: 'drop-shadow(0 26px 28px rgba(0,0,0,0.68))',
              }}
            >
              <KalkanPlateVisual dish={dish} uid={`hero${i}`} />
            </div>
          ))}
        </div>

        {/* Bottom Conveyor Controls */}
        <div className="absolute bottom-[calc(14px+env(safe-area-inset-bottom,0px))] inset-x-0 z-40 flex items-center justify-center gap-3 sm:gap-4 px-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Vorheriges Gericht"
            className="w-11 h-11 rounded-full border border-[#C5A46D]/70 bg-black/50 hover:bg-[#C5A46D] hover:text-[#171310] backdrop-blur-md flex items-center justify-center transition-all active:scale-90"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="font-jp font-black text-sm text-[#C5A46D] min-w-[4.2em] text-center tracking-wider">
            {String(activeIdx + 1).padStart(2, '0')} / {String(dishes.length).padStart(2, '0')}
          </div>

          <div className="flex items-center gap-2">
            {dishes.map((d, i) => (
              <button
                key={d.id}
                type="button"
                onClick={() => pick(i)}
                aria-label={`${d.name} auswählen`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  i === activeIdx
                    ? 'w-7 bg-[#FFF1DC] shadow-[0_0_12px_rgba(255,241,220,0.6)]'
                    : 'w-2.5 border border-[#FFF1DC]/60 bg-transparent hover:bg-[#FFF1DC]/30'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Nächstes Gericht"
            className="w-11 h-11 rounded-full border border-[#C5A46D]/70 bg-black/50 hover:bg-[#C5A46D] hover:text-[#171310] backdrop-blur-md flex items-center justify-center transition-all active:scale-90"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </>
  );
}
