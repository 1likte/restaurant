'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  ShoppingBag,
  Check,
  Sparkles,
  Flame,
  Leaf,
  Star,
  X,
  Calendar,
  Users,
  Clock,
  Maximize2,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Product, Category, RestaurantSettings, SiteContent } from '@/lib/types';
import { useCart } from '@/lib/cart-context';
import Navbar from '@/components/Navbar';
import ProductModal from '@/components/ProductModal';
import KalkanLoader from '@/components/KalkanLoader';
import KalkanHeroConveyor from '@/components/KalkanHeroConveyor';
import KalkanTempleTour from '@/components/KalkanTempleTour';
import KalkanSushiAssembly from '@/components/KalkanSushiAssembly';
import KalkanHorizontalMenu from '@/components/KalkanHorizontalMenu';
import KalkanRollBuilder from '@/components/KalkanRollBuilder';
import KalkanFinale from '@/components/KalkanFinale';
import { localizeCategoryDe, localizeTagDe } from '@/lib/de-display';
import confetti from 'canvas-confetti';

export default function HomePage() {
  const { addToCart, setIsCartOpen, totalItemsCount, subtotal } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dietaryFilter, setDietaryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [videoPreviewProduct, setVideoPreviewProduct] = useState<Product | null>(null);
  const [videoIsLandscape, setVideoIsLandscape] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPaused, setVideoPaused] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  useEffect(() => {
    if (!videoPreviewProduct) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoPreviewProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [videoPreviewProduct]);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [reserveDone, setReserveDone] = useState(false);
  const [reserveForm, setReserveForm] = useState({
    name: '',
    phone: '',
    guests: '2',
    date: '',
    time: '19:30',
    note: '',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [resProd, resCat, resSettings, resContent] = await Promise.all([
          fetch('/api/products', { cache: 'no-store' }),
          fetch('/api/categories', { cache: 'no-store' }),
          fetch('/api/settings', { cache: 'no-store' }),
          fetch('/api/content', { cache: 'no-store' }),
        ]);
        const [dProd, dCat, dSet, dCont] = await Promise.all([
          resProd.json(),
          resCat.json(),
          resSettings.json(),
          resContent.json(),
        ]);
        setProducts(dProd.products || []);
        setCategories(dCat.categories || []);
        setSettings(dSet.settings || null);
        setSiteContent(dCont.content || null);

        // If navigated with a hash (e.g. from /contact -> /#build), re-align scroll after dynamic menu grid renders
        const hash = window.location.hash?.replace('#', '');
        if (hash && hash !== 'hero') {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const target = document.getElementById(hash);
              if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            });
          });
        }
      } catch (err) {
        console.error('Failed to load restaurant data', err);
      }
    };
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (!p.isAvailable) return false;
      const matchCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchDiet =
        !dietaryFilter ||
        (dietaryFilter === 'bestseller' && p.tags?.includes('bestseller')) ||
        (dietaryFilter === 'vegan' &&
          (p.tags?.includes('vegan') || p.tags?.includes('vegetarian'))) ||
        (dietaryFilter === 'spicy' && p.tags?.includes('spicy')) ||
        (dietaryFilter === 'chef-choice' && p.tags?.includes('chef-choice'));
      return matchCat && matchSearch && matchDiet;
    });

    return [...list].sort((a, b) => {
      const pa = a.discountPrice ?? a.price;
      const pb = b.discountPrice ?? b.price;
      if (sortBy === 'price-asc') return pa - pb;
      if (sortBy === 'price-desc') return pb - pa;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
  }, [products, selectedCategory, searchQuery, dietaryFilter, sortBy]);

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      (product.optionGroups && product.optionGroups.length > 0) ||
      (product.extras && product.extras.length > 0)
    ) {
      setSelectedProduct(product);
      return;
    }
    addToCart(product, 1, [], []);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const scrollToFullMenu = () => {
    document.getElementById('full')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReserveDone(true);
    confetti({
      particleCount: 60,
      spread: 65,
      origin: { y: 0.6 },
      colors: ['#C5A46D', '#A52A32', '#FFF1DC'],
    });
  };

  const currency = settings?.currency || '€';
  const sec = {
    loader: siteContent?.sections?.loader ?? true,
    tour: siteContent?.sections?.tour ?? true,
    assembly: siteContent?.sections?.assembly ?? true,
    signatures: siteContent?.sections?.signatures ?? true,
    fullMenu: siteContent?.sections?.fullMenu ?? true,
    rollBuilder: siteContent?.sections?.rollBuilder ?? true,
    finale: siteContent?.sections?.finale ?? true,
  };
  const brandName = siteContent?.brandName || settings?.restaurantName || 'KALKAN RESTAURANT';
  const brandSubtitle =
    siteContent?.brandSubtitle && siteContent.brandSubtitle !== 'The Art of Japanese Cuisine'
      ? siteContent.brandSubtitle
      : 'Die Kunst der japanischen Küche';
  const fullMenuTitle =
    siteContent?.fullMenuTitle && siteContent.fullMenuTitle !== 'Full Menu'
      ? siteContent.fullMenuTitle
      : 'Speisekarte';
  const signatureDishes =
    siteContent?.signatureDishes && siteContent.signatureDishes.length >= 2
      ? siteContent.signatureDishes
      : undefined;
  const horizontalDishes =
    siteContent?.horizontalDishes && siteContent.horizontalDishes.length >= 2
      ? siteContent.horizontalDishes
      : signatureDishes;

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#171310] text-[#FFF1DC] relative">
      {/* 0. Cinematic Rising-Sun Intro Loader */}
      {sec.loader && (
        <KalkanLoader brandName={brandName} brandSubtitle={brandSubtitle} />
      )}

      {/* 1. Sleek Glass Header */}
      <Navbar
        onSearchClick={() => setSearchOpen(true)}
        onOrderNowClick={scrollToFullMenu}
        onReserveClick={() => {
          setReserveDone(false);
          setReserveOpen(true);
        }}
      />

      {/* 2. Interactive Orbital Hero Conveyor + Soy-Sauce Wipe */}
      <KalkanHeroConveyor
        dishes={signatureDishes}
        tagline={siteContent?.brandTagline || 'Jeder Bissen. Eine eigene Welt.'}
        currency={currency}
        onViewMenu={scrollToFullMenu}
        onBookTable={() => {
          setReserveDone(false);
          setReserveOpen(true);
        }}
      />

      {/* 3. Scroll-Scrubbed Garden-to-Table Cinema Video */}
      {sec.tour && (
        <KalkanTempleTour
          dishes={signatureDishes}
          brandName={brandName}
          videoUrl={siteContent?.tourVideoUrl || '/videos/garden-to-table.mp4'}
          onOrderNow={() => setIsCartOpen(true)}
          onFullMenu={scrollToFullMenu}
        />
      )}

      {/* 4. Scroll-Driven + Clickable Precision Sushi Assembly */}
      {sec.assembly && (
        <KalkanSushiAssembly
          title={siteContent?.assemblyTitle || 'PRÄZISION IN JEDER SCHICHT'}
        />
      )}

      {/* 5. Horizontal Scroll Signature Showcase */}
      {sec.signatures && (
        <KalkanHorizontalMenu dishes={horizontalDishes} currency={currency} />
      )}

      {/* 6. Full Interactive Live Menu (Backed by Real Database & Cart) */}
      {sec.fullMenu && (
      <section
        id="full"
        className="py-24 px-[3.5vw] bg-[#120e0c] border-t border-[#C5A46D]/15 scroll-mt-16"
      >
        <div className="max-w-[1640px] mx-auto">
          <div className="text-center mb-10">
            <span className="text-[11px] uppercase tracking-[0.35em] text-[#C5A46D]">
              Frisch zubereitet · Online-Bestellung
            </span>
            <h2 className="font-jp font-black text-[clamp(2rem,5vw,3.6rem)] text-[#FFF1DC] mt-1">
              {fullMenuTitle}
            </h2>
          </div>

          {/* Search, Dietary Filters & Sort Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#C5A46D] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Sushi, Burger, Sashimi, Getränke suchen..."
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#1b1613] border border-[#C5A46D]/30 focus:border-[#C5A46D] text-sm text-[#FFF1DC] placeholder:text-[#FFF1DC]/40 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'bestseller', label: 'Bestseller', icon: Flame },
                { id: 'chef-choice', label: 'Chef-Empfehlung', icon: Star },
                { id: 'vegan', label: 'Veggie', icon: Leaf },
                { id: 'spicy', label: 'Scharf', icon: Sparkles },
              ].map((f) => {
                const Icon = f.icon;
                const active = dietaryFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDietaryFilter(active ? null : f.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all ${
                      active
                        ? 'bg-[#A52A32] border-[#A52A32] text-[#FFF1DC] font-semibold'
                        : 'bg-[#1b1613] border-[#C5A46D]/25 text-[#FFF1DC]/75 hover:border-[#C5A46D]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{f.label}</span>
                  </button>
                );
              })}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Speisekarte sortieren"
                className="px-3.5 py-1.5 rounded-full bg-[#1b1613] border border-[#C5A46D]/30 text-xs text-[#FFF1DC] outline-none cursor-pointer"
              >
                <option value="popular">Beliebt</option>
                <option value="price-asc">Preis: Aufsteigend</option>
                <option value="price-desc">Preis: Absteigend</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none md:justify-center">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`flex-none px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase border transition-all ${
                selectedCategory === 'all'
                  ? 'bg-[#C5A46D] text-[#171310] border-[#C5A46D]'
                  : 'bg-transparent text-[#FFF1DC]/80 border-[#C5A46D]/35 hover:border-[#C5A46D]'
              }`}
            >
              Alle ({products.filter((p) => p.isAvailable).length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-none px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase border transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[#C5A46D] text-[#171310] border-[#C5A46D]'
                    : 'bg-transparent text-[#FFF1DC]/80 border-[#C5A46D]/35 hover:border-[#C5A46D]'
                }`}
              >
                {localizeCategoryDe(cat.name)}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 text-[#FFF1DC]/60">
              Keine Gerichte entsprechen Ihrem Filter. Bitte Suche oder Kategorie zurücksetzen.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredProducts.map((product) => {
                const price = product.discountPrice ?? product.price;
                const isAdded = addedId === product.id;
                const catName = localizeCategoryDe(
                  categories.find((c) => c.id === product.categoryId)?.name || product.categoryId
                );

                return (
                  <article
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="group bg-[#1a1512] border border-[#C5A46D]/20 hover:border-[#C5A46D]/75 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-400 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(0,0,0,0.65)]"
                  >
                    <div className="relative aspect-[4/3] w-full bg-[#100d0b] overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1512] via-[#1a1512]/10 to-black/25 opacity-90" />

                      {/* Top Left Category Pill */}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-md border border-[#C5A46D]/35 text-[9px] uppercase tracking-[0.14em] text-[#C5A46D] font-semibold max-w-[58%] truncate">
                        {catName}
                      </span>

                      {/* Top Right Price Pill */}
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#171310]/85 backdrop-blur-md border border-[#C5A46D]/45 text-[11px] font-bold text-[#FFF1DC]">
                        {currency}
                        {price.toFixed(2)}
                      </span>

                      {/* Center Hover "Inspect" Indicator */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-[#C5A46D]/60 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFF1DC] shadow-xl">
                          <Maximize2 className="w-3 h-3 text-[#C5A46D]" />
                          <span>Ansehen</span>
                        </span>
                      </div>

                      {/* Bottom Left Dietary Tags */}
                      {product.tags && product.tags.length > 0 && (
                        <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                          {product.tags.includes('bestseller') && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#C5A46D]/90 text-[#171310] text-[8px] font-extrabold uppercase tracking-wider">
                              Top
                            </span>
                          )}
                          {product.tags.includes('spicy') && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#A52A32]/90 text-[#FFF1DC] text-[8px] font-bold uppercase tracking-wider">
                              Scharf
                            </span>
                          )}
                          {(product.tags.includes('vegan') || product.tags.includes('vegetarian')) && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#52634B]/90 text-[#FFF1DC] text-[8px] font-bold uppercase tracking-wider">
                              Veggie
                            </span>
                          )}
                        </div>
                      )}
                      {/* Bottom Right Play Video Button (when product has videoUrl) */}
                      {product.videoUrl && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setVideoIsLandscape(false);
                            setVideoMuted(true);
                            setVideoPaused(false);
                            setVideoPreviewProduct(product);
                          }}
                          aria-label={`${product.name} Video abspielen`}
                          title="Gericht-Video ansehen"
                          className="absolute bottom-2 right-2 z-20 w-8 h-8 rounded-full bg-[#A52A32]/90 hover:bg-[#be313a] border border-[#C5A46D] text-[#FFF1DC] flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-transform hover:scale-110 active:scale-95"
                        >
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </button>
                      )}
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col">
                      <h3 className="font-jp font-bold text-sm text-[#FFF1DC] group-hover:text-[#C5A46D] transition-colors leading-snug line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-[#FFF1DC]/60 mt-1 line-clamp-2 flex-1 leading-relaxed">
                        {product.description}
                      </p>

                      <div className="mt-3 pt-2.5 border-t border-[#C5A46D]/15 flex items-center justify-between gap-1.5">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="font-jp font-bold text-sm text-[#C5A46D]">
                            {currency}
                            {price.toFixed(2)}
                          </span>
                          {product.discountPrice && (
                            <span className="text-[10px] text-[#FFF1DC]/35 line-through">
                              {currency}
                              {product.price.toFixed(2)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(product, e)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all active:scale-95 shrink-0 ${
                            isAdded
                              ? 'bg-[#52634B] border-[#52634B] text-[#FFF1DC]'
                              : 'bg-[#A52A32]/90 hover:bg-[#A52A32] border-[#C5A46D]/55 text-[#FFF1DC]'
                          }`}
                        >
                          {isAdded ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <>
                              <ShoppingBag className="w-3 h-3" />
                              <span>+ Korb</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
      )}

      {/* 7. Interactive Build-Your-Own Sushi Roll Studio */}
      {sec.rollBuilder && (
        <KalkanRollBuilder
          title={siteContent?.rollBuilderTitle || 'Stelle deine eigene Sushi-Rolle zusammen'}
          currency={currency}
        />
      )}

      {/* 8. Spinning Lazy-Susan Finale & Footer */}
      {sec.finale && (
        <KalkanFinale
          dishes={signatureDishes}
          brandName={brandName}
          finaleTitle={
            siteContent?.finaleTitle ||
            'SECHS SIGNATUREN. EIN AUSSERGEWÖHNLICHES ERLEBNIS.'
          }
          footerNote={siteContent?.footerText}
          settings={settings}
          onReserveClick={() => {
            setReserveDone(false);
            setReserveOpen(true);
          }}
        />
      )}

      {/* Floating Order Pill (visible when items are in cart and no video modal is open) */}
      {totalItemsCount > 0 && !videoPreviewProduct && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed right-4 sm:right-5 bottom-[calc(14px+env(safe-area-inset-bottom,0px))] z-40 flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D] text-[#FFF1DC] font-bold text-xs tracking-wider shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-transform hover:scale-105 active:scale-95"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>
            Bestellen ({totalItemsCount}) · {currency}
            {subtotal.toFixed(2)}
          </span>
        </button>
      )}

      {/* Existing Product Customization Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Fullscreen Dish Video Lightbox (from Full Menu Play Button) — Portaled to document.body at z-[9999] */}
      {mounted &&
        videoPreviewProduct &&
        videoPreviewProduct.videoUrl &&
        createPortal(
        <div
          onClick={() => setVideoPreviewProduct(null)}
          className="fixed inset-0 z-[9999] bg-black/92 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full bg-[#171310] border border-[#C5A46D]/45 rounded-3xl overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.9)] flex flex-col ${
              videoIsLandscape
                ? 'max-w-4xl max-h-[90dvh]'
                : 'max-w-[380px] max-h-[92dvh] md:max-w-[780px] md:max-h-[86vh] md:flex-row'
            }`}
          >
            <div className="absolute top-3 right-3 md:top-4 md:right-4 z-30 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVideoMuted((m) => !m)}
                aria-label={videoMuted ? 'Ton einschalten' : 'Ton stummschalten'}
                className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-black/70 hover:bg-black/90 border border-[#C5A46D]/50 text-[#FFF1DC] flex items-center justify-center backdrop-blur-md transition-all"
              >
                {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setVideoPreviewProduct(null)}
                aria-label="Gericht-Video schließen"
                className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-black/70 hover:bg-[#A52A32] border border-[#C5A46D]/50 text-[#FFF1DC] flex items-center justify-center backdrop-blur-md transition-all"
              >
                <X className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>

            {/* Video Container: exact fit with zero sidebars & zero native browser control clutter */}
            <div
              className={`relative bg-black overflow-hidden flex items-center justify-center shrink-0 cursor-pointer ${
                videoIsLandscape
                  ? 'w-full aspect-video max-h-[calc(90dvh-116px)]'
                  : 'w-full aspect-[9/16] max-h-[calc(92dvh-132px)] md:w-[340px] lg:w-[370px] md:max-h-[86vh]'
              }`}
              onClick={(e) => {
                const v = e.currentTarget.querySelector('video');
                if (!v) return;
                if (v.paused) {
                  v.play().then(() => setVideoPaused(false)).catch(() => {});
                } else {
                  v.pause();
                  setVideoPaused(true);
                }
              }}
            >
              <video
                src={videoPreviewProduct.videoUrl}
                poster={videoPreviewProduct.image}
                autoPlay
                loop
                muted={videoMuted}
                playsInline
                preload="auto"
                disablePictureInPicture
                onPlay={() => setVideoPaused(false)}
                onPause={() => setVideoPaused(true)}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  if (v.videoWidth && v.videoHeight) {
                    setVideoIsLandscape(v.videoWidth > v.videoHeight);
                  }
                }}
                className="w-full h-full object-cover"
              />
              {videoPaused && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-black/70 border border-[#C5A46D] text-[#FFF1DC] flex items-center justify-center shadow-2xl">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                </div>
              )}
            </div>

            {/* Dish Info & Actions Panel */}
            <div
              className={`bg-[#120e0c] border-t border-[#C5A46D]/20 flex flex-col justify-between gap-3 ${
                videoIsLandscape
                  ? 'p-4 md:p-5 md:flex-row md:items-center md:gap-4 shrink-0'
                  : 'p-4 md:p-7 md:flex-1 md:border-t-0 md:border-l'
              }`}
            >
              <div className="min-w-0">
                {!videoIsLandscape && (
                  <div className="hidden md:flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D]/35 text-[10px] uppercase tracking-[0.2em] text-[#C5A46D] font-semibold">
                      {localizeCategoryDe(
                        categories.find((c) => c.id === videoPreviewProduct.categoryId)?.name ||
                          'Kalkan Signatur'
                      )}
                    </span>
                    <span className="font-jp font-bold text-sm text-[#C5A46D]">
                      {currency}
                      {(videoPreviewProduct.discountPrice ?? videoPreviewProduct.price).toFixed(2)}
                    </span>
                  </div>
                )}
                <h3
                  className={`font-jp font-black text-[#FFF1DC] ${
                    videoIsLandscape
                      ? 'text-base md:text-xl truncate'
                      : 'text-base md:text-2xl lg:text-3xl leading-tight'
                  }`}
                >
                  {videoPreviewProduct.name}
                </h3>
                <p
                  className={`text-[#FFF1DC]/70 ${
                    videoIsLandscape
                      ? 'text-[11px] md:text-xs mt-0.5 md:mt-1 line-clamp-1 md:line-clamp-2'
                      : 'text-[11px] md:text-sm mt-1 md:mt-3 line-clamp-1 md:line-clamp-none leading-relaxed'
                  }`}
                >
                  {videoPreviewProduct.description}
                </p>

                {!videoIsLandscape && videoPreviewProduct.tags && videoPreviewProduct.tags.length > 0 && (
                  <div className="hidden md:flex flex-wrap gap-1.5 mt-4">
                    {videoPreviewProduct.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full bg-white/5 border border-[#C5A46D]/25 text-[10px] uppercase tracking-[0.14em] text-[#FFF1DC]/75"
                      >
                        {localizeTagDe(tag)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div
                className={`flex items-center gap-2 md:gap-2.5 shrink-0 ${
                  videoIsLandscape ? '' : 'md:flex-col md:items-stretch md:pt-5 md:border-t md:border-[#C5A46D]/15'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    addToCart(videoPreviewProduct, 1, [], []);
                    setVideoPreviewProduct(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D] text-[#FFF1DC] text-[11px] md:text-xs font-bold uppercase tracking-wider shadow-lg transition-all ${
                    videoIsLandscape
                      ? 'flex-1 md:flex-none px-4 md:px-5 py-2 md:py-2.5 order-2'
                      : 'flex-1 md:flex-none px-4 md:px-5 py-2 md:py-3 order-2 md:order-1'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>
                    Bestellen · {currency}
                    {(videoPreviewProduct.discountPrice ?? videoPreviewProduct.price).toFixed(2)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const p = videoPreviewProduct;
                    setVideoPreviewProduct(null);
                    setSelectedProduct(p);
                  }}
                  className={`rounded-full bg-white/5 hover:bg-white/10 border border-[#C5A46D]/40 text-[#FFF1DC] text-[11px] md:text-xs font-semibold uppercase tracking-wider transition-all ${
                    videoIsLandscape
                      ? 'flex-1 md:flex-none px-4 py-2 md:py-2.5 order-1'
                      : 'flex-1 md:flex-none px-4 py-2 md:py-2.5 order-1 md:order-2'
                  }`}
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-start justify-center pt-24 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#1b1613] border border-[#C5A46D]/40 rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Search className="w-5 h-5 text-[#C5A46D]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Speisekarte durchsuchen..."
                className="flex-1 bg-transparent text-[#FFF1DC] outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#FFF1DC]/60 hover:text-[#FFF1DC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-white/5">
              {filteredProducts.slice(0, 8).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSelectedProduct(p);
                  }}
                  className="w-full py-2.5 px-2 flex items-center justify-between text-left hover:bg-white/5 rounded-lg transition-colors"
                >
                  <div>
                    <div className="font-jp font-semibold text-sm text-[#FFF1DC]">{p.name}</div>
                    <div className="text-xs text-[#FFF1DC]/55 line-clamp-1">{p.description}</div>
                  </div>
                  <span className="text-xs font-bold text-[#C5A46D] ml-3 shrink-0">
                    {currency}
                    {(p.discountPrice ?? p.price).toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Table Reservation Modal */}
      {reserveOpen && (
        <div
          onClick={() => setReserveOpen(false)}
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#1b1613] border border-[#C5A46D]/45 rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A46D]">
                  Kalkan Restaurant
                </span>
                <h3 className="font-jp font-black text-xl text-[#FFF1DC]">Tisch reservieren</h3>
              </div>
              <button
                type="button"
                onClick={() => setReserveOpen(false)}
                className="p-1.5 rounded-full bg-white/5 text-[#FFF1DC]/70 hover:text-[#FFF1DC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reserveDone ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#52634B]/30 border border-[#72994D] text-[#D9E9B8] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-jp font-bold text-lg text-[#FFF1DC]">
                  Ihre Tischreservierung wurde bestätigt!
                </h4>
                <p className="text-xs text-[#FFF1DC]/70">
                  Wir freuen uns darauf, {reserveForm.guests} Gäste am{' '}
                  {reserveForm.date || 'gewünschten Datum'} um {reserveForm.time} Uhr begrüßen zu dürfen.
                </p>
                <button
                  type="button"
                  onClick={() => setReserveOpen(false)}
                  className="mt-2 px-6 py-2.5 rounded-full bg-[#C5A46D] text-[#171310] font-bold text-xs uppercase tracking-wider"
                >
                  Fertig
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserveSubmit} className="space-y-3">
                <input
                  required
                  type="text"
                  placeholder="Ihr Name"
                  value={reserveForm.name}
                  onChange={(e) => setReserveForm({ ...reserveForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#120e0c] border border-white/15 text-sm text-[#FFF1DC] outline-none focus:border-[#C5A46D]"
                />
                <input
                  required
                  type="tel"
                  placeholder="Telefonnummer"
                  value={reserveForm.phone}
                  onChange={(e) => setReserveForm({ ...reserveForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#120e0c] border border-white/15 text-sm text-[#FFF1DC] outline-none focus:border-[#C5A46D]"
                />
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-[#C5A46D]">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> Gäste
                    </span>
                    <select
                      value={reserveForm.guests}
                      onChange={(e) => setReserveForm({ ...reserveForm, guests: e.target.value })}
                      className="px-2.5 py-2 rounded-xl bg-[#120e0c] border border-white/15 text-xs text-[#FFF1DC]"
                    >
                      {['1', '2', '3', '4', '5', '6', '8+'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-[#C5A46D]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Datum
                    </span>
                    <input
                      required
                      type="date"
                      value={reserveForm.date}
                      onChange={(e) => setReserveForm({ ...reserveForm, date: e.target.value })}
                      className="px-2 py-2 rounded-xl bg-[#120e0c] border border-white/15 text-xs text-[#FFF1DC]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-[#C5A46D]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Uhrzeit
                    </span>
                    <input
                      required
                      type="time"
                      value={reserveForm.time}
                      onChange={(e) => setReserveForm({ ...reserveForm, time: e.target.value })}
                      className="px-2 py-2 rounded-xl bg-[#120e0c] border border-white/15 text-xs text-[#FFF1DC]"
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  placeholder="Besonderer Anlass oder Allergiehinweis (optional)"
                  value={reserveForm.note}
                  onChange={(e) => setReserveForm({ ...reserveForm, note: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#120e0c] border border-white/15 text-sm text-[#FFF1DC] outline-none focus:border-[#C5A46D]"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#A52A32] hover:bg-[#be313a] border border-[#C5A46D]/60 text-[#FFF1DC] font-bold text-xs uppercase tracking-[0.16em] transition-all"
                >
                  Reservierung bestätigen
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
