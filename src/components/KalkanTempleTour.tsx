'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { SignatureDish } from '@/lib/kalkan-plates';

interface KalkanTempleTourProps {
  dishes?: SignatureDish[];
  brandName?: string;
  videoUrl?: string;
  onOrderNow: () => void;
  onFullMenu: () => void;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function KalkanTempleTour({
  brandName = 'KALKAN RESTAURANT',
  videoUrl = '/videos/garden-to-table.mp4',
  onOrderNow,
  onFullMenu,
}: KalkanTempleTourProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [captionText, setCaptionText] = useState('Beyond the garden…');
  const [videoReady, setVideoReady] = useState(false);

  // Smooth scroll-scrubbing engine
  useEffect(() => {
    const video = videoRef.current;
    const sec = sectionRef.current;
    if (!video || !sec) return;

    let duration = 0;
    let targetProgress = 0;
    let smoothProgress = 0;
    let rafId = 0;

    const handleLoaded = () => {
      if (video.duration && !Number.isNaN(video.duration)) {
        duration = video.duration;
        setVideoReady(true);
        // Prime the first frame immediately
        try {
          video.pause();
          video.currentTime = Math.max(0.01, targetProgress * duration);
        } catch {
          // ignore initial seek error before buffer ready
        }
      }
    };

    if (video.readyState >= 1) {
      handleLoaded();
    }
    video.addEventListener('loadedmetadata', handleLoaded);
    video.addEventListener('canplay', handleLoaded);

    // Ensure mobile Safari/Chrome loads frames cleanly
    video.load();

    const readScroll = () => {
      const r = sec.getBoundingClientRect();
      targetProgress = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    const tick = () => {
      // Smoothly interpolate toward scroll target
      smoothProgress += (targetProgress - smoothProgress) * 0.14;
      if (Math.abs(targetProgress - smoothProgress) < 0.0004) {
        smoothProgress = targetProgress;
      }

      // Scrub video frame without overwhelming the decoder
      if (duration > 0 && !video.seeking) {
        const desiredTime = clamp(smoothProgress, 0, 0.998) * duration;
        if (Math.abs(video.currentTime - desiredTime) > 0.018) {
          try {
            video.currentTime = desiredTime;
          } catch {
            // ignore seek exception
          }
        }
      }

      // Update progress bar
      if (barRef.current) {
        barRef.current.style.width = `${(smoothProgress * 100).toFixed(1)}%`;
      }

      // Fade out initial scroll hint once user starts scrolling
      if (hintRef.current) {
        hintRef.current.style.opacity = clamp(1 - smoothProgress * 12).toFixed(3);
      }

      // Reveal CTA buttons near the table at the end of the video
      if (ctaRef.current) {
        const ctaOp = clamp((smoothProgress - 0.84) / 0.1);
        ctaRef.current.style.opacity = ctaOp.toFixed(3);
        ctaRef.current.style.pointerEvents = smoothProgress > 0.86 ? 'auto' : 'none';
      }

      // Dynamic story captions synced to scroll progress
      const CAPS: [number, string][] = [
        [0, 'Beyond the garden…'],
        [0.24, 'Through the autumn courtyard'],
        [0.52, 'Stepping inside'],
        [0.74, `Welcome to ${brandName}`],
        [0.89, 'Your table is ready'],
      ];
      let nextCap = CAPS[0][1];
      for (const [threshold, text] of CAPS) {
        if (smoothProgress >= threshold) nextCap = text;
      }
      setCaptionText((prev) => (prev === nextCap ? prev : nextCap));

      rafId = requestAnimationFrame(tick);
    };

    readScroll();
    window.addEventListener('scroll', readScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      video.removeEventListener('loadedmetadata', handleLoaded);
      video.removeEventListener('canplay', handleLoaded);
    };
  }, [brandName, videoUrl]);

  const skipTour = () => {
    const nextEl = document.getElementById('asm') || document.getElementById('menu') || document.getElementById('full');
    if (nextEl) nextEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="tour"
      ref={sectionRef}
      className="relative h-[320vh] sm:h-[460vh] bg-[#0d0a08]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0d0a08]">
        {/* Scroll-Scrubbed Full-Bleed Cinema Video */}
        <video
          ref={videoRef}
          src={videoUrl}
          muted
          playsInline
          preload="auto"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Cinema Vignette & Edge Blend Gradients */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(13,10,8,0.58) 0%, rgba(13,10,8,0.08) 22%, rgba(13,10,8,0.12) 72%, rgba(13,10,8,0.88) 100%)',
          }}
        />

        {/* Initial Scroll Hint */}
        <div
          ref={hintRef}
          className="absolute top-24 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 pointer-events-none transition-opacity"
        >
          <span className="px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-[#C5A46D]/40 text-[11px] uppercase tracking-[0.26em] text-[#C5A46D]">
            Scroll to Enter
          </span>
        </div>

        {/* Cinematic Story Caption */}
        <div className="absolute inset-x-[5vw] bottom-[19%] z-30 text-center pointer-events-none">
          <p className="font-jp font-black text-[clamp(1.6rem,5.2vw,3.5rem)] leading-tight text-[#FFF1DC] drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)] transition-all duration-500">
            {captionText}
          </p>
        </div>

        {/* End-of-Journey Table CTA */}
        <div
          ref={ctaRef}
          className="absolute inset-x-0 bottom-[7%] z-[31] flex flex-wrap items-center justify-center gap-3 px-4 opacity-0 pointer-events-none transition-opacity"
        >
          <button
            type="button"
            onClick={onOrderNow}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#A52A32] hover:bg-[#c0323b] border border-[#C5A46D] text-[#FFF1DC] text-xs font-bold uppercase tracking-[0.16em] shadow-[0_10px_30px_rgba(0,0,0,0.7)] transition-all hover:scale-105 active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order Now</span>
          </button>
          <button
            type="button"
            onClick={onFullMenu}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#171310]/85 hover:bg-[#171310] border border-[#C5A46D]/70 text-[#FFF1DC] text-xs font-bold uppercase tracking-[0.16em] backdrop-blur-md transition-all hover:scale-105 active:scale-95"
          >
            <UtensilsCrossed className="w-4 h-4 text-[#C5A46D]" />
            <span>Explore Full Menu</span>
          </button>
        </div>

        {/* Bottom-Left Progress Rail & Skip Button (keeps bottom-right clear for floating cart pill) */}
        <div className="absolute bottom-[calc(14px+env(safe-area-inset-bottom,0px))] left-4 sm:left-5 z-30 flex items-center gap-2.5 sm:gap-3 pointer-events-none">
          <div className="h-1 w-32 sm:w-44 rounded-full bg-white/20 overflow-hidden">
            <div ref={barRef} className="h-full bg-[#C5A46D] rounded-full w-0" />
          </div>
          <button
            type="button"
            onClick={skipTour}
            className="pointer-events-auto flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-black/55 hover:bg-black/85 border border-[#C5A46D]/35 text-[11px] text-[#FFF1DC]/85 hover:text-[#C5A46D] backdrop-blur-md transition-all"
          >
            <span>Skip Journey</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
