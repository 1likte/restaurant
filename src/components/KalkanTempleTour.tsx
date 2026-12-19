'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, Pause, ShoppingBag, UtensilsCrossed } from 'lucide-react';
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

  const [captionText, setCaptionText] = useState('Hinter dem Garten…');
  const [autoPlaying, setAutoPlaying] = useState(false);
  const autoPlayingRef = useRef(false);

  useEffect(() => {
    autoPlayingRef.current = autoPlaying;
  }, [autoPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    const sec = sectionRef.current;
    if (!video || !sec) return;

    let duration = video.duration && !Number.isNaN(video.duration) ? video.duration : 0;
    let targetProgress = 0;
    let smoothProgress = 0;
    let isSeeking = false;
    let lastSeekTs = 0;
    let primed = false;
    let inView = false;
    let rafId = 0;

    const readDuration = () => {
      if (video.duration && !Number.isNaN(video.duration) && Number.isFinite(video.duration)) {
        duration = video.duration;
      }
    };

    const onSeeked = () => {
      isSeeking = false;
    };

    // Prime hardware video decoder on first user gesture (fixes mobile & Chrome stalled scrub)
    const primeVideo = () => {
      if (primed) return;
      primed = true;
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!autoPlayingRef.current) {
            video.pause();
          }
          readDuration();
        }).catch(() => {
          primed = false;
        });
      }
    };

    video.addEventListener('loadedmetadata', readDuration);
    video.addEventListener('durationchange', readDuration);
    video.addEventListener('canplay', readDuration);
    video.addEventListener('seeked', onSeeked);

    window.addEventListener('touchstart', primeVideo, { passive: true });
    window.addEventListener('pointerdown', primeVideo, { passive: true });
    window.addEventListener('wheel', primeVideo, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: '250px 0px 250px 0px' }
    );
    io.observe(sec);

    const readScroll = () => {
      const r = sec.getBoundingClientRect();
      targetProgress = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    const updateUI = (prog: number) => {
      if (barRef.current) {
        barRef.current.style.width = `${(prog * 100).toFixed(1)}%`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = clamp(1 - prog * 12).toFixed(3);
      }
      if (ctaRef.current) {
        const ctaOp = clamp((prog - 0.84) / 0.1);
        ctaRef.current.style.opacity = ctaOp.toFixed(3);
        ctaRef.current.style.pointerEvents = prog > 0.86 ? 'auto' : 'none';
      }

      const CAPS: [number, string][] = [
        [0, 'Hinter dem Garten…'],
        [0.24, 'Durch den Herbsthof'],
        [0.52, 'Eintreten in eine andere Welt'],
        [0.74, `Willkommen im ${brandName}`],
        [0.89, 'Ihr Tisch ist bereit'],
      ];
      let nextCap = CAPS[0][1];
      for (const [threshold, text] of CAPS) {
        if (prog >= threshold) nextCap = text;
      }
      setCaptionText((prev) => (prev === nextCap ? prev : nextCap));
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView) return;

      readDuration();

      if (autoPlayingRef.current) {
        const prog = duration > 0 ? clamp(video.currentTime / duration) : 0;
        smoothProgress = prog;
        updateUI(prog);
        return;
      }

      // Smooth interpolation toward scroll position
      smoothProgress += (targetProgress - smoothProgress) * 0.16;
      if (Math.abs(targetProgress - smoothProgress) < 0.0005) {
        smoothProgress = targetProgress;
      }

      // Watchdog: never allow isSeeking to freeze if a browser drops a seeked event
      if (isSeeking && now - lastSeekTs > 150) {
        isSeeking = false;
      }

      // Seek-gated decoding: never overwhelm the video decoder with overlapping seeks
      if (duration > 0 && !isSeeking && !video.seeking && now - lastSeekTs >= 36) {
        const desiredTime = clamp(smoothProgress, 0, 0.996) * duration;
        const diff = Math.abs(video.currentTime - desiredTime);
        if (diff > 0.035) {
          isSeeking = true;
          lastSeekTs = now;
          try {
            video.currentTime = desiredTime;
          } catch {
            isSeeking = false;
          }
        }
      }

      updateUI(smoothProgress);
    };

    readScroll();
    window.addEventListener('scroll', readScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('touchstart', primeVideo);
      window.removeEventListener('pointerdown', primeVideo);
      window.removeEventListener('wheel', primeVideo);
      video.removeEventListener('loadedmetadata', readDuration);
      video.removeEventListener('durationchange', readDuration);
      video.removeEventListener('canplay', readDuration);
      video.removeEventListener('seeked', onSeeked);
    };
  }, [brandName, videoUrl]);

  const toggleAutoPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (autoPlaying) {
      video.pause();
      setAutoPlaying(false);
    } else {
      if (video.duration && video.currentTime >= video.duration - 0.1) {
        video.currentTime = 0;
      }
      video.play().then(() => setAutoPlaying(true)).catch(() => {});
    }
  };

  const skipTour = () => {
    const nextEl =
      document.getElementById('asm') ||
      document.getElementById('menu') ||
      document.getElementById('full');
    if (nextEl) nextEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="tour"
      ref={sectionRef}
      className="relative h-[300vh] sm:h-[420vh] bg-[#0d0a08]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0d0a08]">
        {/* GPU-Promoted Full-Bleed Cinema Video */}
        <video
          ref={videoRef}
          src={videoUrl}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          style={{ transform: 'translate3d(0, 0, 0)' }}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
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
            Scrollen zum Eintreten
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
          className="absolute inset-x-0 bottom-[8%] z-[31] flex flex-wrap items-center justify-center gap-3 px-4 opacity-0 pointer-events-none transition-opacity"
        >
          <button
            type="button"
            onClick={onOrderNow}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#A52A32] hover:bg-[#c0323b] border border-[#C5A46D] text-[#FFF1DC] text-xs font-bold uppercase tracking-[0.16em] shadow-[0_10px_30px_rgba(0,0,0,0.7)] transition-all hover:scale-105 active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Jetzt bestellen</span>
          </button>
          <button
            type="button"
            onClick={onFullMenu}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#171310]/85 hover:bg-[#171310] border border-[#C5A46D]/70 text-[#FFF1DC] text-xs font-bold uppercase tracking-[0.16em] backdrop-blur-md transition-all hover:scale-105 active:scale-95"
          >
            <UtensilsCrossed className="w-4 h-4 text-[#C5A46D]" />
            <span>Speisekarte entdecken</span>
          </button>
        </div>

        {/* Bottom-Left Progress Rail + Play Toggle + Skip Button */}
        <div className="absolute bottom-[calc(14px+env(safe-area-inset-bottom,0px))] left-4 sm:left-5 z-30 flex items-center gap-2 sm:gap-3 pointer-events-none">
          <div className="h-1 w-24 sm:w-40 rounded-full bg-white/20 overflow-hidden">
            <div ref={barRef} className="h-full bg-[#C5A46D] rounded-full w-0" />
          </div>
          <button
            type="button"
            onClick={toggleAutoPlay}
            aria-label={autoPlaying ? 'Video pausieren' : 'Video automatisch abspielen'}
            className="pointer-events-auto flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/85 border border-[#C5A46D]/35 text-[11px] text-[#FFF1DC]/90 hover:text-[#C5A46D] backdrop-blur-md transition-all"
          >
            {autoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span className="hidden sm:inline">{autoPlaying ? 'Pause' : 'Abspielen'}</span>
          </button>
          <button
            type="button"
            onClick={skipTour}
            className="pointer-events-auto flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/85 border border-[#C5A46D]/35 text-[11px] text-[#FFF1DC]/85 hover:text-[#C5A46D] backdrop-blur-md transition-all"
          >
            <span>Überspringen</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
