'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Check, ShoppingBag, Play, X, Volume2, VolumeX, ChevronDown } from 'lucide-react';
import {
  SIGNATURE_DISHES,
  SignatureDish,
  signatureToProduct,
} from '@/lib/kalkan-plates';
import { localizeDishDe } from '@/lib/de-display';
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoBarRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const [addedId, setAddedId] = useState<string | null>(null);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [closing, setClosing] = useState(false);
  const [mounted, setMounted] = useState(false);

  // RAM blob cache for instant 0ms video scrubbing (zero network delay when Play is tapped)
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const fetchingUrlsRef = useRef<Set<string>>(new Set());
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);

  const dishes = useMemo(
    () => (dishesProp && dishesProp.length >= 2 ? dishesProp : SIGNATURE_DISHES).map(localizeDishDe),
    [dishesProp]
  );

  useEffect(() => {
    setMounted(true);
    return () => {
      blobCacheRef.current.forEach((blobUrl) => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      });
      blobCacheRef.current.clear();
    };
  }, []);

  // Preload Signature dish videos into RAM blob URLs as soon as user approaches the Signatures section
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const videoUrls = Array.from(
      new Set(dishes.map((d) => d.videoUrl).filter((u): u is string => Boolean(u)))
    );
    if (videoUrls.length === 0) return;

    let cancelled = false;

    const fetchCompleteVideoBlob = async (url: string): Promise<Blob | null> => {
      const firstRes = await fetch(url);
      if (!firstRes.ok || cancelled) return null;
      const contentType = firstRes.headers.get('content-type') || 'video/mp4';

      // Complete file returned in a single 200 response
      if (firstRes.status === 200) {
        return await firstRes.blob();
      }

      // Chunked HTTP 206 response (videos > 2 MB on Vercel) — reassemble all byte ranges cleanly!
      if (firstRes.status === 206) {
        const cr = firstRes.headers.get('content-range') || '';
        const match = /bytes\s+(\d+)-(\d+)\/(\d+)/i.exec(cr);
        if (!match) return null;

        const firstEnd = parseInt(match[2], 10);
        const total = parseInt(match[3], 10);
        const parts: ArrayBuffer[] = [await firstRes.arrayBuffer()];
        let offset = firstEnd + 1;
        const step = 2 * 1024 * 1024; // 2 MB window matching server MAX_STREAM_WINDOW

        while (offset < total && !cancelled) {
          const end = Math.min(total - 1, offset + step - 1);
          const partRes = await fetch(url, {
            headers: { Range: `bytes=${offset}-${end}` },
          });
          if (!partRes.ok || cancelled) return null;
          const buf = await partRes.arrayBuffer();
          if (buf.byteLength === 0) break;
          parts.push(buf);
          offset += buf.byteLength;
        }

        if (cancelled) return null;
        return new Blob(parts, { type: contentType });
      }

      return null;
    };

    const preloadAll = () => {
      videoUrls.forEach(async (url) => {
        if (blobCacheRef.current.has(url) || fetchingUrlsRef.current.has(url)) return;
        fetchingUrlsRef.current.add(url);
        try {
          const blob = await fetchCompleteVideoBlob(url);
          if (!blob || cancelled) return;
          const objectUrl = URL.createObjectURL(blob);
          blobCacheRef.current.set(url, objectUrl);
        } catch {
          // fallback to direct URL
        } finally {
          fetchingUrlsRef.current.delete(url);
        }
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          preloadAll();
          io.disconnect();
        }
      },
      { rootMargin: '900px 0px 900px 0px' }
    );
    io.observe(sec);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [dishes]);

  // Horizontal scroll kinematics (runs normally whenever no vertical video modal is open)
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

  /**
   * CRITICAL FOR MOBILE (iOS Safari & Android Chrome):
   * Because the <video> element is ALWAYS mounted in the DOM, we assign its src and
   * call video.play() SYNCHRONOUSLY inside the user's tap handler on the Play button!
   * That unlocks the hardware video decoder immediately so scroll-scrubbing renders
   * crisp frames right away with ZERO black screen and NO second Play button needed.
   */
  const openVideoAt = useCallback(
    (idx: number) => {
      const dish = dishes[idx];
      if (!dish?.videoUrl) return;

      targetProgressRef.current = 0;
      smoothProgressRef.current = 0;
      setVideoReady(false);
      setVideoError(false);
      setClosing(false);
      setPlayingIdx(idx);

      const video = videoRef.current;
      if (video) {
        try {
          const cachedBlob = blobCacheRef.current.get(dish.videoUrl);
          const effectiveSrc = cachedBlob || dish.videoUrl;
          video.muted = true;
          setMuted(true);
          if (video.getAttribute('src') !== effectiveSrc) {
            video.setAttribute('src', effectiveSrc);
            video.load();
          } else {
            video.currentTime = 0.01;
          }
          // Synchronous play() inside tap gesture unlocks mobile decoder!
          const p = video.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              video.pause();
              try {
                const dur = video.duration;
                if (dur && Number.isFinite(dur) && targetProgressRef.current > 0.01) {
                  video.currentTime = clamp(targetProgressRef.current, 0.002, 0.996) * dur;
                } else {
                  video.currentTime = 0.01;
                }
              } catch {
                // ignore
              }
              setVideoReady(true);
            }).catch(() => {
              // Wait for loadeddata fallback
            });
          }
        } catch {
          // ignore
        }
      }
    },
    [dishes]
  );

  // Smoothly close vertical video modal and slide right to the next Signature dish
  const advanceToNextSignature = useCallback(
    (fromIdx: number) => {
      setClosing(true);
      const video = videoRef.current;
      if (video) {
        try {
          video.pause();
        } catch {
          // ignore
        }
      }
      setTimeout(() => {
        setPlayingIdx(null);
        setClosing(false);
        const sec = secRef.current;
        if (!sec) return;
        const nextIdx = fromIdx + 1;
        if (nextIdx < dishes.length) {
          const secTop = sec.getBoundingClientRect().top + window.scrollY;
          const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight);
          const targetScrollY = secTop + (nextIdx / (dishes.length - 1)) * scrollable;
          window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
        } else {
          document.getElementById('full')?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 260);
    },
    [dishes.length]
  );

  // Pure scroll-scrubbed vertical video engine (desktop mouse wheel + mobile finger swipe)
  useEffect(() => {
    if (playingIdx === null) return;

    const video = videoRef.current;
    if (!video) return;

    // Lock background page scroll while vertical video window is active
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    targetProgressRef.current = 0;
    smoothProgressRef.current = 0;
    let isSeeking = false;
    let lastSeekTs = 0;
    let finished = false;
    let touchLastY = 0;
    let rafId = 0;

    const onSeeked = () => {
      isSeeking = false;
    };
    const onReady = () => {
      setVideoReady(true);
      isSeeking = false;
    };
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('loadedmetadata', onReady);
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('canplay', onReady);

    // Desktop mouse wheel scrubs the vertical video 0% -> 100% immediately
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (finished) return;
      targetProgressRef.current = clamp(targetProgressRef.current + e.deltaY / 1400, 0, 1);
    };

    // Mobile vertical finger swipe scrubs the video 0% -> 100% immediately
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) touchLastY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (finished || e.touches.length === 0) return;
      const curY = e.touches[0].clientY;
      const dy = touchLastY - curY; // swipe up = scroll forward
      touchLastY = curY;
      targetProgressRef.current = clamp(targetProgressRef.current + dy / 420, 0, 1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPlayingIdx(null);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        targetProgressRef.current = clamp(targetProgressRef.current + 0.12, 0, 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        targetProgressRef.current = clamp(targetProgressRef.current - 0.12, 0, 1);
      }
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      smoothProgressRef.current += (targetProgressRef.current - smoothProgressRef.current) * 0.22;
      if (Math.abs(targetProgressRef.current - smoothProgressRef.current) < 0.0005) {
        smoothProgressRef.current = targetProgressRef.current;
      }

      const sp = smoothProgressRef.current;
      if (videoBarRef.current) {
        videoBarRef.current.style.width = `${(sp * 100).toFixed(1)}%`;
      }
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = clamp(1 - sp * 10).toFixed(3);
      }

      // Watchdog: never allow isSeeking to freeze if a browser drops a seeked event
      if (isSeeking && now - lastSeekTs > 140) {
        isSeeking = false;
      }

      const dur = video.duration;
      if (dur && !Number.isNaN(dur) && Number.isFinite(dur) && video.readyState >= 1) {
        if (!isSeeking && !video.seeking && now - lastSeekTs >= 24) {
          const desired = clamp(sp, 0.002, 0.996) * dur;
          if (Math.abs(video.currentTime - desired) > 0.016) {
            isSeeking = true;
            lastSeekTs = now;
            try {
              video.currentTime = desired;
            } catch {
              isSeeking = false;
            }
          }
        }
      }

      // Reached end of video -> close vertical window and slide right to next Signature dish!
      if (!finished && sp >= 0.985) {
        finished = true;
        advanceToNextSignature(playingIdx);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    window.addEventListener('keydown', onKey);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('loadedmetadata', onReady);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('canplay', onReady);
      window.removeEventListener('wheel', onWheel, true);
      window.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('touchmove', onTouchMove, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [playingIdx, advanceToNextSignature]);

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

  const activeVideoDish = playingIdx !== null ? dishes[playingIdx] : null;
  const isModalOpen = Boolean(activeVideoDish && activeVideoDish.videoUrl && playingIdx !== null);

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
                    <span>{String(i + 1).padStart(2, '0')} / SIGNATUR</span>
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
                          <span>Im Warenkorb</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>
                            In den Warenkorb — {currency}
                            {dish.price.toFixed(2)}
                          </span>
                        </>
                      )}
                    </button>

                    {/* Small Play Video Button (Only shown when dish has a video) */}
                    {dish.videoUrl && (
                      <button
                        type="button"
                        onClick={() => openVideoAt(i)}
                        style={{ borderColor: c3, color: c3 }}
                        aria-label={`${dish.name} Video ansehen`}
                        className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border bg-black/40 hover:bg-[#A52A32] hover:border-[#C5A46D] hover:text-[#FFF1DC] text-xs font-bold uppercase tracking-[0.14em] backdrop-blur-md transition-all hover:scale-105 active:scale-95 shadow-lg"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Abspielen</span>
                      </button>
                    )}

                    <span className="text-xs opacity-70 font-mono">
                      {dish.pieces} · {dish.calories}
                    </span>
                  </div>
                </div>

                {/* Plate Visual with optional subtle bottom-right Play badge */}
                <div className="relative w-[52vw] max-w-[230px] sm:max-w-none sm:w-[44vw] md:w-[min(38vw,420px)] aspect-square flex-none">
                  <div
                    className="w-full h-full transition-transform duration-700 hover:scale-105 hover:rotate-6 cursor-pointer"
                    style={{ filter: 'drop-shadow(0 30px 32px rgba(0,0,0,0.65))' }}
                    onClick={() => (dish.videoUrl ? openVideoAt(i) : handleAdd(i))}
                    title={dish.videoUrl ? 'Klicken für vertikales Gericht-Video' : 'Klicken zum Bestellen'}
                  >
                    <KalkanPlateVisual dish={dish} uid={`hmenu${i}`} />
                  </div>

                  {dish.videoUrl && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openVideoAt(i);
                      }}
                      aria-label={`${dish.name} Video abspielen`}
                      className="absolute bottom-3 right-3 z-20 w-11 h-11 rounded-full bg-[#A52A32]/90 hover:bg-[#be313a] border border-[#C5A46D] text-[#FFF1DC] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.65)] transition-transform hover:scale-110 active:scale-95"
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Horizontal Progress Indicator */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#FFF1DC]/70">
            Signaturen
          </span>
          <div className="w-28 h-1 rounded-full bg-white/15 overflow-hidden">
            <div ref={progressRef} className="h-full bg-[#C5A46D] rounded-full w-0" />
          </div>
        </div>
      </div>

      {/* PERSISTENT VERTICAL (9:16) PURE SCROLL-SCRUBBED VIDEO WINDOW — Portaled to document.body at z-[9999] so zero page icons ever bleed over it */}
      {mounted &&
        createPortal(
          <div
            onClick={() => setPlayingIdx(null)}
            aria-hidden={!isModalOpen}
            className={`fixed inset-0 z-[9999] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 transition-opacity duration-300 touch-none ${
              isModalOpen && !closing
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Vertical 9:16 Portrait Window */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative h-[min(86svh,760px)] aspect-[9/16] max-w-[92vw] rounded-[28px] overflow-hidden bg-[#0d0a08] border border-[#C5A46D]/55 shadow-[0_32px_90px_rgba(0,0,0,0.9)] transition-transform duration-300 touch-none ${
                isModalOpen && !closing ? 'scale-100' : 'scale-95'
              }`}
            >
              {/* Clean dish poster underneath while video frame 1 renders */}
              {isModalOpen && !videoReady && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0d0a08] pointer-events-none">
                  {activeVideoDish?.image && (
                    <img
                      src={activeVideoDish.image}
                      alt={activeVideoDish.name}
                      className="absolute inset-0 w-full h-full object-cover scale-105"
                    />
                  )}
                  {videoError && (
                    <p className="relative z-10 text-xs text-[#FFF1DC] bg-black/75 px-4 py-2 rounded-full border border-[#A52A32]">
                      Video konnte nicht geladen werden.
                    </p>
                  )}
                </div>
              )}

              {/* Always-mounted <video> element — unlocked synchronously inside the user's Play tap */}
              <video
                ref={videoRef}
                poster={activeVideoDish?.image}
                muted={muted}
                playsInline
                preload="auto"
                disablePictureInPicture
                onLoadedData={() => setVideoReady(true)}
                onSeeked={() => setVideoReady(true)}
                onError={(e) => {
                  if (!isModalOpen) return;
                  const v = e.currentTarget;
                  // If a cached blob URL failed for any reason, automatically retry with direct streaming URL
                  if (activeVideoDish?.videoUrl && v.getAttribute('src')?.startsWith('blob:')) {
                    blobCacheRef.current.delete(activeVideoDish.videoUrl);
                    v.setAttribute('src', activeVideoDish.videoUrl);
                    v.load();
                    return;
                  }
                  setVideoError(true);
                }}
                style={{ transform: 'translate3d(0, 0, 0)' }}
                className="w-full h-full object-cover will-change-transform"
              />

              {/* Subtle Top & Bottom Cinema Gradients */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(13,10,8,0.65) 0%, transparent 22%, transparent 65%, rgba(13,10,8,0.92) 100%)',
                }}
              />

              {/* Top Bar: Counter + Mute + Close (NO second Play button!) */}
              {isModalOpen && activeVideoDish && playingIdx !== null && (
                <>
                  <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-black/55 border border-[#C5A46D]/40 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A46D] backdrop-blur-md">
                      {String(playingIdx + 1).padStart(2, '0')} / {String(dishes.length).padStart(2, '0')}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMuted((m) => !m)}
                        aria-label={muted ? 'Ton einschalten' : 'Ton stummschalten'}
                        className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 border border-[#C5A46D]/45 text-[#FFF1DC] flex items-center justify-center backdrop-blur-md transition-all"
                      >
                        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlayingIdx(null)}
                        aria-label="Videofenster schließen"
                        className="w-9 h-9 rounded-full bg-black/60 hover:bg-[#A52A32] border border-[#C5A46D]/45 text-[#FFF1DC] flex items-center justify-center backdrop-blur-md transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Scroll-to-Watch Hint */}
                  <div
                    ref={scrollHintRef}
                    className="absolute top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-opacity"
                  >
                    <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-black/65 border border-[#C5A46D]/50 text-[10px] uppercase tracking-[0.22em] text-[#FFF1DC] backdrop-blur-md whitespace-nowrap shadow-lg">
                      <span>Wischen / Scrollen zum Ansehen</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#C5A46D] animate-bounce" />
                    </span>
                  </div>

                  {/* Bottom Dish Info & Actions */}
                  <div className="absolute bottom-5 inset-x-4 z-20 space-y-3">
                    <div>
                      <h3 className="font-jp font-black text-xl text-[#FFF1DC] leading-tight drop-shadow-md">
                        {activeVideoDish.name}
                      </h3>
                      <p className="text-[11px] text-[#FFF1DC]/75 mt-0.5 line-clamp-2">
                        {activeVideoDish.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdd(playingIdx)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D] text-[#FFF1DC] text-[11px] font-bold uppercase tracking-[0.14em] shadow-lg transition-all active:scale-95"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          Bestellen · {currency}
                          {activeVideoDish.price.toFixed(2)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceToNextSignature(playingIdx)}
                        className="px-3.5 py-2.5 rounded-full bg-black/65 hover:bg-black/90 border border-[#C5A46D]/45 text-[#FFF1DC] text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md transition-all"
                      >
                        Weiter →
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Bottom Gold Scroll Progress Bar */}
              <div className="absolute bottom-0 inset-x-0 h-1.5 bg-white/15">
                <div
                  ref={videoBarRef}
                  className="h-full bg-gradient-to-r from-[#C5A46D] to-[#A52A32] w-0"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
