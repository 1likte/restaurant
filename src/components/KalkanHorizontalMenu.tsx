'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import {
  SIGNATURE_DISHES,
  SignatureDish,
  signatureToProduct,
} from '@/lib/kalkan-plates';
import KalkanPlateVisual from '@/components/KalkanPlateVisual';
import { useCart } from '@/lib/cart-context';
import confetti from 'canvas-confetti';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

interface KalkanHorizontalMenuProps {
  dishes?: SignatureDish[];
  currency?: string;
}

export default function KalkanHorizontalMenu({
  dishes: dishesProp,
  currency = '€',
}: KalkanHorizontalMenuProps) {
  const { addToCart } = useCart();
  const secRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const dishes = dishesProp && dishesProp.length >= 2 ? dishesProp : SIGNATURE_DISHES;

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const sec = secRef.current;
      const track = trackRef.current;
      if (!sec || !track) return;
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      const tx = -p * (dishes.length - 1) * 100;
      track.style.transform = `translate3d(${tx.toFixed(3)}vw, 0, 0)`;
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
  }, [dishes.length]);

  const handleAdd = (index: number) => {
    const dish = dishes[index];
    addToCart(signatureToProduct(dish), 1, [], []);
    setAddedId(dish.id);
    confetti({
      particleCount: 32,
      spread: 55,
      origin: { y: 0.7 },
      colors: [...dish.colors, '#C5A46D'],
    });
    setTimeout(() => setAddedId(null), 1300);
  };

  return (
    <section
      id="menu"
      ref={secRef}
      style={{ height: `${dishes.length * 85}vh` }}
      className="relative"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          ref={trackRef}
          style={{ width: `${dishes.length * 100}vw` }}
          className="flex h-full will-change-transform"
        >
          {dishes.map((dish, i) => {
            const [c1, c2, c3] = dish.colors;
            const rev = i % 2 === 1;
            const isAdded = addedId === dish.id;
            return (
              <article
                key={dish.id}
                style={{
                  background: `radial-gradient(circle at ${rev ? '25%' : '75%'} 50%, ${c2}, ${c1} 72%)`,
                  color: c3,
                }}
                className={`w-screen flex-none h-[100svh] flex flex-col-reverse md:flex-row ${
                  rev ? 'md:flex-row-reverse' : ''
                } items-center justify-center md:justify-between px-5 sm:px-[7vw] pt-16 pb-16 md:py-0 gap-4 sm:gap-6 md:gap-[4vw] text-center md:text-left`}
              >
                <div className="max-w-[540px]">
                  <div className="flex items-center justify-center md:justify-start gap-3 text-[10px] sm:text-xs tracking-[0.26em] sm:tracking-[0.3em] uppercase opacity-75">
                    <span>{String(i + 1).padStart(2, '0')} / SIGNATURE</span>
                    <span className="font-jp">{dish.jp}</span>
                  </div>

                  <h2 className="font-jp font-black text-[clamp(1.75rem,5.2vw,4.8rem)] leading-[1] my-2 sm:my-3 break-words">
                    {dish.name}
                  </h2>

                  <p className="text-xs sm:text-base opacity-90 leading-relaxed max-w-[44ch] mx-auto md:mx-0 line-clamp-3 sm:line-clamp-none">
                    {dish.description}
                  </p>

                  <p className="mt-3 text-xs sm:text-sm italic opacity-75">
                    {dish.ingredients.join(' · ')}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleAdd(i)}
                      style={{
                        borderColor: c3,
                        background: isAdded ? c3 : 'rgba(0,0,0,0.28)',
                        color: isAdded ? c1 : c3,
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full border text-xs font-bold uppercase tracking-[0.16em] backdrop-blur-md transition-all hover:scale-105 active:scale-95"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added to Order</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>Add to Order — {currency}{dish.price.toFixed(2)}</span>
                        </>
                      )}
                    </button>
                    <span className="text-xs opacity-70 font-mono">
                      {dish.pieces} · {dish.calories}
                    </span>
                  </div>
                </div>

                {/* Plate Visual with subtle hover lift */}
                <div
                  className="w-[52vw] max-w-[230px] sm:max-w-none sm:w-[44vw] md:w-[min(38vw,420px)] aspect-square flex-none transition-transform duration-700 hover:scale-105 hover:rotate-6 cursor-pointer"
                  style={{ filter: 'drop-shadow(0 30px 32px rgba(0,0,0,0.65))' }}
                  onClick={() => handleAdd(i)}
                  title="Click to add to order"
                >
                  <KalkanPlateVisual dish={dish} uid={`hmenu${i}`} />
                </div>
              </article>
            );
          })}
        </div>

        {/* Horizontal Progress Indicator */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#FFF1DC]/70">
            Signatures
          </span>
          <div className="w-28 h-1 rounded-full bg-white/15 overflow-hidden">
            <div ref={progressRef} className="h-full bg-[#C5A46D] rounded-full w-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
