'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const Hero3DCanvas = dynamic(() => import('./Hero3DCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[420px] flex items-center justify-center text-[#d6ad65] text-xs tracking-widest uppercase">
      3D lädt…
    </div>
  ),
});

interface Props {
  onExploreMenu: () => void;
  onOrderNow: () => void;
}

/**
 * Interactive 3D dish viewer. The three.js scene is only mounted once the
 * section is close to the viewport, so it does not slow the initial page load.
 */
export default function Interactive3DSection({ onExploreMenu, onOrderNow }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="relative rounded-3xl overflow-hidden border border-[#d6ad65]/25 bg-[#08080a]/80 shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="absolute top-5 left-0 right-0 z-20 text-center pointer-events-none px-4"
        >
          <span className="text-[10px] font-serif font-bold text-[#d6ad65] tracking-[0.3em] uppercase block">
            Interaktiv
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-wide mt-1">
            Dreh dein Gericht – in 3D
          </h2>
          <p className="text-[11px] text-gray-400 mt-1">Ziehen zum Drehen · Burger und Sushi umschalten</p>
        </motion.div>

        {mounted ? (
          <Hero3DCanvas onExploreMenu={onExploreMenu} onOrderNow={onOrderNow} />
        ) : (
          <div className="w-full h-[580px] lg:h-[680px]" />
        )}
      </div>
    </section>
  );
}
