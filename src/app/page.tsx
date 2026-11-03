'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Search,
  Star,
  Tag,
  ArrowRight,
  Truck,
  Store,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Trash2,
  Play,
  Heart,
  X,
  Headphones,
  Gift,
  ArrowUp,
  Maximize2,
  Sparkles,
  Flame,
  Leaf,
  Clock,
  MapPin,
  Phone,
  Gem,
  Bike,
  Sandwich,
  Fish,
  Salad,
  Check,
  Calendar,
  Info,
  UtensilsCrossed,
} from 'lucide-react';
import { Product, Category, RestaurantSettings } from '@/lib/types';
import Navbar from '@/components/Navbar';
import ProductModal from '@/components/ProductModal';
import { useCart } from '@/lib/cart-context';
import { useLang } from '@/lib/lang-context';
import { useSiteData, DEFAULT_LOGO, DEFAULT_HERO, DEFAULT_HERO_2, DEFAULT_CATEGORY_CARDS } from '@/lib/use-site-data';

export default function HomePage() {
  const {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    totalItemsCount,
    subtotal,
    deliveryFee,
    discount,
    coupon,
    total,
    setIsCartOpen,
    selectedDeliveryType,
    setSelectedDeliveryType,
    freeDeliveryThreshold,
    minOrderAmount,
  } = useCart();
  const { t, lang } = useLang();
  const { content: siteContent } = useSiteData();
  const [heroSlide, setHeroSlide] = useState(0);

  const heroSlides = [
    siteContent?.heroImage || DEFAULT_HERO,
    siteContent?.heroImage2 || DEFAULT_HERO_2,
  ];

  const categoryCards =
    siteContent?.categoryCards && siteContent.categoryCards.length > 0
      ? siteContent.categoryCards
      : DEFAULT_CATEGORY_CARDS;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeDietaryFilter, setActiveDietaryFilter] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});
  const [addedEffectId, setAddedEffectId] = useState<string | null>(null);

  // Modals
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [dealsModalOpen, setDealsModalOpen] = useState(false);
  const [reservationModalOpen, setReservationModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [resProd, resCat, resSettings] = await Promise.all([
          fetch('/api/products', { cache: 'no-store' }),
          fetch('/api/categories', { cache: 'no-store' }),
          fetch('/api/settings', { cache: 'no-store' }),
        ]);

        const dataProd = await resProd.json();
        const dataCat = await resCat.json();
        const dataSettings = await resSettings.json();

        setProducts(dataProd.products || []);
        setCategories(dataCat.categories || []);
        setSettings(dataSettings.settings || null);
      } catch (err) {
        console.error('Failed to load initial site data', err);
      }
    };

    loadData();
  }, []);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleCardQtyChange = (productId: string, delta: number) => {
    setCardQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [productId]: next };
    });
  };

  const handleDirectAdd = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const qty = cardQuantities[product.id] || 1;

    if (
      (product.optionGroups && product.optionGroups.length > 0) ||
      (product.extras && product.extras.length > 0)
    ) {
      setSelectedProduct(product);
    } else {
      addToCart(product, qty, [], []);
      setCardQuantities((prev) => ({ ...prev, [product.id]: 1 }));
      setAddedEffectId(product.id);
      setTimeout(() => setAddedEffectId(null), 1200);
    }
  };

  const scrollToCatalog = (catId?: string) => {
    if (catId) {
      setSelectedCategory(catId);
      setActiveDietaryFilter(null);
    }
    const el = document.getElementById(catId ? `section-${catId}` : 'catalog-section');
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyVipCode = () => {
    navigator.clipboard.writeText('KAIRO20');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Filter & Sort Products
  const filteredProducts = products.filter((p) => {
    if (!p.isAvailable) return false;
    const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDietary =
      !activeDietaryFilter ||
      (activeDietaryFilter === 'bestseller' && p.tags?.includes('bestseller')) ||
      (activeDietaryFilter === 'vegan' && (p.tags?.includes('vegan') || p.tags?.includes('vegetarian'))) ||
      (activeDietaryFilter === 'spicy' && p.tags?.includes('spicy')) ||
      (activeDietaryFilter === 'chef-choice' && p.tags?.includes('chef-choice'));

    return matchesCategory && matchesSearch && matchesDietary;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;
      return priceA - priceB;
    }
    if (sortBy === 'price-desc') {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;
      return priceB - priceA;
    }
    return (a.sortOrder || 0) - (b.sortOrder || 0);
  });

  const getCategoryIcon = (catId: string) => {
    switch (catId) {
      case 'burgers':
        return '🍔';
      case 'sushi':
        return '🍣';
      case 'salads':
        return '🥗';
      case 'starters':
        return '🥟';
      case 'drinks':
        return '🍹';
      case 'desserts':
        return '🍰';
      default:
        return '🍱';
    }
  };

  const displayCategories = categories.length > 0 ? categories : [
    { id: 'burgers', name: 'Gourmet Burgers' },
    { id: 'sushi', name: 'Sushi & Maki Rolls' },
    { id: 'salads', name: 'Fresh Asian Salads' },
    { id: 'starters', name: 'Starters & Bites' },
    { id: 'drinks', name: 'Drinks & Cocktails' },
    { id: 'desserts', name: 'Artisan Desserts' },
  ];

  return (
    <div className="min-h-screen bg-[#070709] bg-[url('/images/page-bg-seamless.jpg')] bg-repeat-y bg-top text-[#f5f1e9] selection:bg-[#d6ad65] selection:text-black relative">
      
      {/* 1. ORIGINAL KAIRO FUSION HEADER */}
      <Navbar
        onSearchClick={() => setSearchModalOpen(true)}
        onOrderNowClick={() => scrollToCatalog()}
        onOffersClick={() => setDealsModalOpen(true)}
      />

      {/* 2. PRISTINE ORIGINAL HERO SLIDER (Multi-Banner: Night Luxury & Day Sakura) */}
      <section className="relative w-full overflow-hidden bg-[#070709] pt-20 group">
        
        {/* Main Artwork Container - Edge to Edge */}
        <div className="relative w-full">
          
          {/* Banner Slides */}
          <div className="relative w-full overflow-hidden">
            <img
              src={heroSlides[heroSlide] || DEFAULT_HERO}
              alt="KAIRO FUSION - A Fusion of Flavor"
              className="block w-full h-auto transition-opacity duration-700 ease-in-out"
            />

            {/* Interactive Click Hotspots for Menu & Video on Artwork Buttons */}
            <div className="absolute inset-0 pointer-events-none">
              <button
                type="button"
                onClick={() => scrollToCatalog()}
                aria-label="Menü entdecken"
                title="Menü entdecken"
                className="pointer-events-auto absolute left-[11%] top-[74%] w-[12%] h-[15%] rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#d6ad65]/50 hover:bg-white/10 transition-colors"
              />

              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                aria-label="Video ansehen"
                title="Video ansehen"
                className="pointer-events-auto absolute left-[23.5%] top-[74%] w-[11%] h-[15%] rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#d6ad65]/50 hover:bg-white/10 transition-colors"
              />
            </div>

            {/* Slider Navigation Arrows (Visible on Banner Hover) */}
            <button
              type="button"
              onClick={() => setHeroSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-[#d6ad65] text-white hover:text-black border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-md shadow-2xl z-20"
              aria-label="Vorheriges Banner"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setHeroSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-[#d6ad65] text-white hover:text-black border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-md shadow-2xl z-20"
              aria-label="Nächstes Banner"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Slider Dots / Banner Selector at Bottom Center */}
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2 z-20">
              <button
                type="button"
                onClick={() => setHeroSlide(0)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all backdrop-blur-md border ${
                  heroSlide === 0
                    ? 'bg-[#d6ad65] text-black border-[#d6ad65] shadow-[0_0_12px_rgba(214,173,101,0.5)] scale-105'
                    : 'bg-black/60 text-gray-300 border-white/20 hover:bg-black/80'
                }`}
              >
                🌙 Night Luxury
              </button>
              <button
                type="button"
                onClick={() => setHeroSlide(1)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all backdrop-blur-md border ${
                  heroSlide === 1
                    ? 'bg-[#d6ad65] text-black border-[#d6ad65] shadow-[0_0_12px_rgba(214,173,101,0.5)] scale-105'
                    : 'bg-black/60 text-gray-300 border-white/20 hover:bg-black/80'
                }`}
              >
                🌸 Day Sakura
              </button>
            </div>

          </div>

        </div>

        {/* 3. ORIGINAL DELICATE TRUST BAR (Matches Original Mockup with Thin Gold Lines) */}
        <div className="relative z-20 w-full px-4 sm:px-6 lg:px-8 mt-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl bg-[#101017]/90 backdrop-blur-xl border border-[#d6ad65]/30 shadow-2xl divide-y lg:divide-y-0 lg:divide-x divide-[#d6ad65]/20 overflow-hidden">
            
            <div className="p-4 sm:p-5 flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#d6ad65]/15 flex items-center justify-center text-[#d6ad65] shrink-0">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-white tracking-wide">Premium Qualität</strong>
                <span className="text-[11px] text-gray-400">Frisch & Lecker</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#d6ad65]/15 flex items-center justify-center text-[#d6ad65] shrink-0">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-white tracking-wide">Gesunde Optionen</strong>
                <span className="text-[11px] text-gray-400">Salate & mehr</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#d6ad65]/15 flex items-center justify-center text-[#d6ad65] shrink-0">
                <Bike className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-white tracking-wide">Schnelle Lieferung</strong>
                <span className="text-[11px] text-gray-400">in Berlin (30-45m)</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#d6ad65]/15 flex items-center justify-center text-[#d6ad65] shrink-0">
                <Star className="w-4 h-4 fill-[#d6ad65]" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-white tracking-wide">Top Bewertungen</strong>
                <span className="text-[11px] text-gray-400">4.9 / 5.0 Sterne</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. 'UNSERE SPEZIALITÄTEN' SECTION: 5 ORIGINAL CARDS & MINI-CART (Exact Mockup Match) */}
      <section className="relative z-20 w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Text Box: 'UNSERE SPEZIALITÄTEN' */}
          <div className="lg:col-span-3 space-y-3 pt-2">
            <span className="text-[10px] font-serif font-bold text-[#d6ad65] tracking-[0.25em] uppercase block">
              {siteContent?.specialtiesBadge || 'UNSERE SPEZIALITÄTEN'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide leading-tight">
              {siteContent?.specialtiesTitle || 'Entdecke unsere Vielfalt'}
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              {siteContent?.specialtiesText || 'Genieße die perfekte Kombination aus asiatischer Eleganz und modernem Genuss.'}
            </p>
            <button
              type="button"
              onClick={() => scrollToCatalog()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d6ad65]/60 hover:bg-[#d6ad65]/15 text-[#d6ad65] hover:text-white text-xs font-semibold tracking-wide transition-all mt-2"
            >
              <span>Alle Gerichte anzeigen</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Center: The 5 Original Dish Cards (Extracted directly from the Masterpiece) */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
            {categoryCards.map((c) => ({
              ...c,
              count: `${products.filter((p) => p.categoryId === c.id).length} Gerichte`,
            })).map((cat) => (
              <div
                key={cat.id}
                onClick={() => scrollToCatalog(cat.id)}
                className="group relative rounded-2xl bg-[#12121a] border border-[#d6ad65]/20 hover:border-[#d6ad65]/60 overflow-hidden cursor-pointer p-2.5 flex flex-col justify-between transition-all duration-300 shadow-xl hover:shadow-[0_8px_25px_rgba(214,173,101,0.25)] hover:-translate-y-1"
              >
                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black/40 mb-2">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-[#d6ad65] transition-colors">
                    {cat.title}
                  </h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-gray-400">{cat.count}</span>
                    <span className="w-5 h-5 rounded-full bg-white/10 group-hover:bg-[#d6ad65] text-white group-hover:text-black flex items-center justify-center text-[10px] transition-colors">
                      →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Floating 'Dein Warenkorb' Card (Exact Mockup Match) */}
          <div className="lg:col-span-3 bg-[#12121a]/95 backdrop-blur-xl border border-[#d6ad65]/30 rounded-2xl p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-serif font-bold text-xs text-white flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#d6ad65]" />
                Dein Warenkorb ({totalItemsCount})
              </span>
              <span className="text-[10px] text-gray-400">KAIRO FUSION</span>
            </div>

            {cart.length === 0 ? (
              <div className="space-y-2 py-2">
                {/* Default preview items matching the mockup if cart empty */}
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 divide-y divide-white/5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex-1 min-w-0">
                      <strong className="block text-white truncate text-[11px]">KAIRO Deluxe Burger</strong>
                      <span className="text-[10px] text-[#d6ad65]">€16,90</span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#181824] px-1.5 py-0.5 rounded-lg border border-white/10">
                      <span className="text-[11px] font-bold text-white px-1">1</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex-1 min-w-0">
                      <strong className="block text-white truncate text-[11px]">Rainbow Roll (8 Stk.)</strong>
                      <span className="text-[10px] text-[#d6ad65]">€14,90</span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#181824] px-1.5 py-0.5 rounded-lg border border-white/10">
                      <span className="text-[11px] font-bold text-white px-1">1</span>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 text-center italic">Beispielbestellung aktiv</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 divide-y divide-white/5">
                {cart.slice(0, 3).map((item) => (
                  <div key={item.cartItemId} className="pt-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex-1 min-w-0">
                      <strong className="block text-white truncate text-[11px]">{item.product.name}</strong>
                      <span className="text-[10px] text-[#d6ad65]">€{item.itemTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#181824] px-1.5 py-0.5 rounded-lg border border-white/10">
                      <button onClick={() => updateQuantity(item.cartItemId, -1)} className="text-gray-400 hover:text-white text-[11px] px-1">-</button>
                      <span className="text-[11px] font-bold text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartItemId, 1)} className="text-gray-400 hover:text-white text-[11px] px-1">+</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-white/10 space-y-1 text-[11px]">
              <div className="flex justify-between text-gray-400">
                <span>Zwischensumme:</span>
                <span className="text-white font-medium">€{(subtotal > 0 ? subtotal : 31.80).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Lieferung:</span>
                <span className="text-white font-medium">
                  {subtotal >= freeDeliveryThreshold ? 'Gratis' : `€${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-xs font-bold text-[#d6ad65] pt-1 border-t border-white/5">
                <span>Gesamtbetrag:</span>
                <span>€{(total > 0 ? total : 34.70).toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#d6ad65] to-[#c5984d] text-black font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(214,173,101,0.35)] hover:scale-102 active:scale-98 transition-all"
            >
              Zur Kasse →
            </button>
          </div>

        </div>
      </section>

      {/* 5. YAKITORIYA SPLIT CATALOG EXPERIENCE (Left Sticky Menu + Master Food Grid) */}
      <div id="catalog-section" className="w-full px-4 sm:px-6 lg:px-8 pb-20 flex gap-6 lg:gap-8 items-start scroll-mt-24">
        
        {/* ========================================================
            LEFT COLUMN: YAKITORIYA SIGNATURE STICKY VERTICAL MENU
           ======================================================== */}
        <aside className="w-64 xl:w-72 hidden lg:flex flex-col shrink-0 sticky top-24 self-start space-y-4 pb-12">
          
          {/* Main Category Box */}
          <div className="bg-[#101017]/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-4 xl:p-5 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#d6ad65] animate-ping" />
                Speisekarte
              </span>
              <span className="text-[10px] text-[#d6ad65] font-semibold bg-[#d6ad65]/10 px-2 py-0.5 rounded-full">
                {products.length} Gerichte
              </span>
            </div>

            {/* Category Nav Links */}
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setActiveDietaryFilter(null);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                  selectedCategory === 'all' && !activeDietaryFilter
                    ? 'bg-[#d6ad65] text-black shadow-[0_0_20px_rgba(214,173,101,0.4)] font-bold'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">✨</span>
                  <span>Alle Gerichte</span>
                </div>
                <span className="text-[10px] opacity-75">{products.length}</span>
              </button>

              {displayCategories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length;
                const isSelected = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => scrollToCatalog(cat.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${
                      isSelected
                        ? 'bg-[#d6ad65] text-black shadow-[0_0_20px_rgba(214,173,101,0.4)] font-bold'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="text-base group-hover:scale-110 transition-transform">
                        {getCategoryIcon(cat.id)}
                      </span>
                      <span className="truncate">{cat.name}</span>
                    </div>
                    {count > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          isSelected ? 'bg-black/20 text-black' : 'bg-white/10 text-gray-400'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* VIP Club Item */}
              <button
                type="button"
                onClick={() => setDealsModalOpen(true)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold text-red-300 hover:text-white hover:bg-[#b51f32]/20 border border-[#b51f32]/30 transition-all mt-2"
              >
                <div className="flex items-center gap-2.5">
                  <Gift className="w-4 h-4 text-[#b51f32]" />
                  <span>VIP Club (-20%)</span>
                </div>
                <span className="text-[10px] bg-[#b51f32] text-white px-1.5 py-0.5 rounded-full">
                  CODE
                </span>
              </button>
            </nav>

            {/* Dietary Fast Filters */}
            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Schnellfilter:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'bestseller', label: 'Bestseller', icon: '🔥' },
                  { id: 'vegan', label: 'Vegan/Veggie', icon: '🌱' },
                  { id: 'spicy', label: 'Scharf', icon: '🌶️' },
                  { id: 'chef-choice', label: 'Chef Choice', icon: '⭐' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setActiveDietaryFilter(activeDietaryFilter === f.id ? null : f.id);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all ${
                      activeDietaryFilter === f.id
                        ? 'bg-[#d6ad65]/20 text-[#d6ad65] border border-[#d6ad65]'
                        : 'bg-[#181824] text-gray-400 hover:text-white border border-white/5'
                    }`}
                  >
                    <span>{f.icon} {f.label}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Sidebar Bottom Box: Delivery & Reservation Widget */}
          <div className="bg-[#101017]/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-gray-300">
                <span className="flex items-center gap-2 text-gray-400">
                  <Bike className="w-4 h-4 text-[#d6ad65]" /> Lieferzeit
                </span>
                <strong className="text-white">30 - 45 min</strong>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <span className="flex items-center gap-2 text-gray-400">
                  <Truck className="w-4 h-4 text-[#d6ad65]" /> Gratis ab
                </span>
                <strong className="text-[#d6ad65]">€45,00</strong>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <span className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-4 h-4 text-[#d6ad65]" /> Hotline
                </span>
                <a href="tel:+493098765432" className="text-white hover:underline font-mono">
                  030 9876 5432
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReservationModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#d6ad65]/20 to-[#d6ad65]/10 hover:from-[#d6ad65]/30 hover:to-[#d6ad65]/20 border border-[#d6ad65]/40 text-[#d6ad65] hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md group"
            >
              <Calendar className="w-4 h-4 text-[#d6ad65] group-hover:scale-110 transition-transform" />
              <span>Tisch reservieren</span>
            </button>
          </div>

        </aside>

        {/* ========================================================
            CENTER COLUMN: MASTER DISH GRID
           ======================================================== */}
        <main className="flex-1 min-w-0 space-y-8">
          
          {/* Sticky Sub-Header: Fast Category Tabs & Sorting */}
          <div className="sticky top-20 z-30 bg-[#070709]/95 backdrop-blur-xl border-y border-white/10 py-3 px-2 flex flex-wrap items-center justify-between gap-3 shadow-md">
            {/* Category Chips for Fast Tab Switching */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setActiveDietaryFilter(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === 'all' && !activeDietaryFilter
                    ? 'bg-[#d6ad65] text-black font-bold shadow-md'
                    : 'bg-[#14141d] text-gray-300 hover:text-white border border-white/10'
                }`}
              >
                Alle ({sortedProducts.length})
              </button>

              {displayCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => scrollToCatalog(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    selectedCategory === cat.id
                      ? 'bg-[#d6ad65] text-black font-bold shadow-md'
                      : 'bg-[#14141d] text-gray-300 hover:text-white border border-white/10'
                  }`}
                >
                  <span>{getCategoryIcon(cat.id)}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 ml-auto shrink-0">
              <span className="text-[11px] text-gray-400 hidden sm:inline">Sortieren:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sortieren nach"
                className="bg-[#14141d] border border-white/10 rounded-full px-3 py-1.5 text-xs text-white outline-none focus:border-[#d6ad65] cursor-pointer"
              >
                <option value="popular">Empfohlen (Popular)</option>
                <option value="price-asc">Preis: Günstigste zuerst</option>
                <option value="price-desc">Preis: Höchste zuerst</option>
              </select>
            </div>
          </div>

          {/* Master Food Grid (By Category Sections) */}
          <div className="space-y-12">
            {displayCategories.map((cat) => {
              const categoryProducts = sortedProducts.filter((p) => p.categoryId === cat.id);
              if (selectedCategory !== 'all' && selectedCategory !== cat.id) return null;
              if (categoryProducts.length === 0) return null;

              return (
                <section
                  key={cat.id}
                  id={`section-${cat.id}`}
                  className="space-y-5 scroll-mt-32"
                >
                  {/* Category Title Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl sm:text-3xl p-2 rounded-2xl bg-[#14141d] border border-white/10">
                        {getCategoryIcon(cat.id)}
                      </span>
                      <div>
                        <h3 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-wide">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-gray-400">
                          Frisch zubereitet nach Meisterrezepten • {categoryProducts.length} Variationen
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToCatalog(cat.id)}
                      className="text-xs text-[#d6ad65] hover:underline font-semibold hidden sm:inline-flex items-center gap-1"
                    >
                      <span>In dieser Rubrik stöbern</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Compact Dish Cards Grid (Yakitoriya Signature Layout - Sleek, Compact & Proportional) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
                    {categoryProducts.map((product) => {
                      const qty = cardQuantities[product.id] || 1;
                      const isFav = favorites.includes(product.id);
                      const basePrice = product.discountPrice ?? product.price;
                      const hasOptions =
                        (product.optionGroups && product.optionGroups.length > 0) ||
                        (product.extras && product.extras.length > 0);
                      const wasJustAdded = addedEffectId === product.id;

                      return (
                        <div
                          key={product.id}
                          onClick={() => setSelectedProduct(product)}
                          className="group relative bg-[#12121a]/95 backdrop-blur-xl border border-white/10 hover:border-[#d6ad65]/50 rounded-2xl p-3 flex flex-col justify-between transition-all duration-300 shadow-lg hover:shadow-[0_8px_25px_rgba(214,173,101,0.2)] cursor-pointer overflow-hidden"
                        >
                          {/* Top: Image, Badges & Favorite Button */}
                          <div>
                            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-black/40 mb-2.5">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                              />

                              {/* Gradient Vignette */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />

                              {/* Tag Badges (Top Left) */}
                              <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                                {product.tags?.includes('bestseller') && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#d6ad65] text-black shadow-md flex items-center gap-1">
                                    <Flame className="w-2.5 h-2.5" /> BESTSELLER
                                  </span>
                                )}
                                {product.tags?.includes('spicy') && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#b51f32] text-white shadow-md">
                                    🌶️ SCHARF
                                  </span>
                                )}
                                {product.tags?.includes('vegan') && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-600 text-white shadow-md">
                                    🌱 VEGAN
                                  </span>
                                )}
                                {product.tags?.includes('chef-choice') && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-600 text-white shadow-md">
                                    ⭐ CHEF CHOICE
                                  </span>
                                )}
                              </div>

                              {/* Favorite Heart (Top Right) */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(product.id);
                                }}
                                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md flex items-center justify-center transition-all text-white"
                                aria-label="Favorit umschalten"
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    isFav ? 'fill-[#b51f32] text-[#b51f32]' : 'text-gray-300'
                                  }`}
                                />
                              </button>

                              {/* Weight / Pieces Metric (Bottom Left of Photo) */}
                              <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-semibold text-gray-200 border border-white/10">
                                {product.weight || '320g'}
                              </div>
                            </div>

                            {/* Dish Title & Description */}
                            <h4 className="font-serif text-sm sm:text-[15px] font-bold text-white group-hover:text-[#d6ad65] transition-colors leading-snug line-clamp-1">
                              {product.name}
                            </h4>
                            <p className="mt-0.5 text-[11px] text-gray-400 line-clamp-2 leading-tight">
                              {product.description}
                            </p>

                            {/* Allergens Hint */}
                            {product.allergens && product.allergens.length > 0 && (
                              <div className="mt-1.5 text-[9px] text-gray-500 flex items-center gap-1">
                                <Info className="w-2.5 h-2.5 text-[#d6ad65] shrink-0" />
                                <span className="truncate">Allergene: {product.allergens.join(', ')}</span>
                              </div>
                            )}
                          </div>

                          {/* Bottom: Price, Quantity Counter & Add to Cart Button */}
                          <div className="pt-2.5 mt-2 border-t border-white/5 flex items-center justify-between gap-1.5">
                            {/* Price */}
                            <div className="shrink-0">
                              <span className="text-sm sm:text-base font-bold text-[#d6ad65]">
                                €{basePrice.toFixed(2)}
                              </span>
                              {product.discountPrice && (
                                <span className="block text-[10px] text-gray-400 line-through">
                                  €{product.price.toFixed(2)}
                                </span>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              {/* Quantity Stepper */}
                              <div className="flex items-center bg-[#181824] rounded-full border border-white/10 p-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleCardQtyChange(product.id, -1)}
                                  className="w-5 h-5 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-300 hover:text-white"
                                  aria-label="Menge verringern"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>
                                <span className="w-4 text-center text-[11px] font-bold text-white">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCardQtyChange(product.id, 1)}
                                  className="w-5 h-5 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-300 hover:text-white"
                                  aria-label="Menge erhöhen"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>
                              </div>

                              {/* Add Button */}
                              <button
                                type="button"
                                onClick={(e) => handleDirectAdd(product, e)}
                                className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 shadow-md ${
                                  wasJustAdded
                                    ? 'bg-emerald-500 text-white scale-105'
                                    : 'bg-gradient-to-r from-[#d6ad65] to-[#c5984d] hover:from-[#e2ba71] hover:to-[#d6ad65] text-black active:scale-95'
                                }`}
                                aria-label={`${product.name} in den Warenkorb`}
                              >
                                {wasJustAdded ? (
                                  <span>✓</span>
                                ) : hasOptions ? (
                                  <span>Wählen</span>
                                ) : (
                                  <span>+</span>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

        </main>
      </div>

      {/* 6. LUXURY SEAMLESS FOOTER (With Centered 3D Torii Emblem) */}
      <footer className="border-t border-white/10 bg-[#070709] relative pt-16 pb-12 overflow-hidden text-gray-400 text-xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Col 1: Brand Info */}
            <div className="space-y-4 md:col-span-1">
              <Link href="/" className="inline-block">
                <img
                  src={siteContent?.footerLogo || siteContent?.logoImage || DEFAULT_LOGO}
                  alt="KAIRO FUSION"
                  className="h-20 w-auto object-contain filter drop-shadow-[0_2px_15px_rgba(214,173,101,0.3)]"
                />
              </Link>
              <p className="text-xs text-gray-400 leading-relaxed">
                {siteContent?.footerText || 'KAIRO FUSION – Die perfekte Verschmelzung aus traditioneller japanischer Handwerkskunst und modernen Gourmet-Burgern in Berlin Mitte.'}
              </p>
              <div className="text-[11px] text-[#d6ad65]">
                {settings ? `${settings.address}, ${settings.zipCode} ${settings.city}` : 'Friedrichstraße 142, 10117 Berlin Mitte'}
              </div>
            </div>

            {/* Col 2: Speisekarte Links */}
            <div className="space-y-2">
              <strong className="block text-sm font-serif text-white tracking-wide">
                Speisekarte
              </strong>
              <ul className="space-y-1.5">
                <li><button onClick={() => scrollToCatalog('burgers')} className="hover:text-white transition-colors">Gourmet Burgers</button></li>
                <li><button onClick={() => scrollToCatalog('sushi')} className="hover:text-white transition-colors">Sushi & Maki Rolls</button></li>
                <li><button onClick={() => scrollToCatalog('salads')} className="hover:text-white transition-colors">Fresh Fusion Bowls</button></li>
                <li><button onClick={() => scrollToCatalog('starters')} className="hover:text-white transition-colors">Starters & Bites</button></li>
                <li><button onClick={() => scrollToCatalog('drinks')} className="hover:text-white transition-colors">Drinks & Cocktails</button></li>
              </ul>
            </div>

            {/* Col 3: Öffnungszeiten & Kontakt */}
            <div className="space-y-2">
              <strong className="block text-sm font-serif text-white tracking-wide">
                Öffnungszeiten & Service
              </strong>
              <p className="text-gray-300">{settings?.openingHours || 'Mo – So: 11:30 – 23:00 Uhr'}</p>
              <p className="text-gray-300">Küche bis 22:30 Uhr</p>
              <p className="pt-2 text-white">Bestell-Hotline:</p>
              <p className="text-base font-bold text-[#d6ad65] font-mono">{settings?.phone || '+49 30 9876 5432'}</p>
            </div>

            {/* Col 4: Rechtliches (German Law) */}
            <div className="space-y-2">
              <strong className="block text-sm font-serif text-white tracking-wide">
                Rechtliches & Compliance
              </strong>
              <ul className="space-y-1.5">
                <li><Link href="/impressum" className="hover:text-white transition-colors">Impressum (§ 5 DDG)</Link></li>
                <li><Link href="/datenschutz" className="hover:text-white transition-colors">Datenschutzerklärung (DSGVO)</Link></li>
                <li><Link href="/agb" className="hover:text-white transition-colors">AGB & Bestellbedingungen</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Kontakt & KAIRO VIP Club</Link></li>
              </ul>
              <div className="pt-2 text-[11px] text-gray-400">
                Alle Preise inkl. gesetzlicher 19% MwSt. zzgl. Lieferkosten.
              </div>
            </div>
          </div>

          {/* Copyright & Disclaimer */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-400">
            <p>© {new Date().getFullYear()} KAIRO FUSION Gastronomie GmbH. Alle Rechte vorbehalten.</p>
            <p>Made with passion for Japanese Fusion Culinary Art in Berlin Mitte.</p>
          </div>

        </div>
      </footer>

      {/* 7. INTERACTIVE MODALS */}

      {/* Product Customization Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl bg-[#12121a] rounded-3xl overflow-hidden border border-[#d6ad65]/30 shadow-2xl p-4">
            <button
              onClick={() => setVideoModalOpen(false)}
              className="absolute top-4 right-4 z-10 p-2 text-white bg-black/60 hover:bg-black rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black flex items-center justify-center">
              <iframe
                className="w-full h-full"
                src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1"
                title="KAIRO FUSION Atmosphere"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-[#12121a] border border-[#d6ad65]/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-serif font-bold text-white text-base">Gericht oder Zutat suchen</span>
              <button
                onClick={() => setSearchModalOpen(false)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#d6ad65]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="z.B. Wagyu, Truffle, Dragon Roll, Ponzu..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#181824] border border-white/10 text-white outline-none focus:border-[#d6ad65]"
              />
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-white/5 space-y-1">
              {filteredProducts.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedProduct(p);
                    setSearchModalOpen(false);
                  }}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <strong className="block text-xs text-white truncate">{p.name}</strong>
                    <span className="block text-[11px] text-gray-400 truncate">{p.description}</span>
                  </div>
                  <span className="text-xs font-bold text-[#d6ad65]">
                    €{(p.discountPrice ?? p.price).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIP Deals Modal */}
      {dealsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121a] border border-[#d6ad65]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-4 relative">
            <button
              onClick={() => setDealsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-full bg-[#b51f32]/20 border border-[#b51f32]/50 text-[#b51f32] flex items-center justify-center mx-auto text-2xl">
              🎁
            </div>

            <h3 className="font-serif text-2xl font-bold text-white tracking-wide">
              KAIRO VIP Club Rabatt
            </h3>

            <p className="text-xs text-gray-300 leading-relaxed">
              Verwenden Sie den Gutscheincode <strong className="text-[#d6ad65]">KAIRO20</strong> bei Ihrer Bestellung und sichern Sie sich <strong className="text-white">20% Rabatt</strong> auf den gesamten Warenkorb!
            </p>

            <div className="p-3 bg-[#181824] rounded-2xl border border-white/10 flex items-center justify-between">
              <span className="font-mono text-lg font-extrabold text-[#d6ad65] tracking-widest pl-3">
                KAIRO20
              </span>
              <button
                type="button"
                onClick={copyVipCode}
                className="px-4 py-2 rounded-xl bg-[#d6ad65] hover:bg-[#e4be74] text-black font-bold text-xs transition-all shadow-md"
              >
                {copiedCode ? 'Kopiert! ✓' : 'Code kopieren'}
              </button>
            </div>

            <p className="text-[11px] text-gray-400">
              Einlösbar im Warenkorb oder direkt beim Checkout. Gültig für alle Neukunden und VIP-Club-Mitglieder.
            </p>
          </div>
        </div>
      )}

      {/* Table Reservation Modal */}
      {reservationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121a] border border-[#d6ad65]/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setReservationModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Calendar className="w-6 h-6 text-[#d6ad65]" />
              <div>
                <h3 className="font-serif text-xl font-bold text-white">Tisch reservieren</h3>
                <p className="text-xs text-gray-400">KAIRO FUSION • Friedrichstraße 142, Berlin</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert('Vielen Dank! Ihre Reservierungsanfrage wurde übermittelt. Wir senden Ihnen eine Bestätigung per SMS.');
                setReservationModalOpen(false);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block text-gray-300 font-medium mb-1">Ihr Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Max Mustermann"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-white/10 text-white outline-none focus:border-[#d6ad65]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Datum *</label>
                  <input
                    type="date"
                    required
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-white/10 text-white outline-none focus:border-[#d6ad65]"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Uhrzeit *</label>
                  <input
                    type="time"
                    required
                    defaultValue="19:00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-white/10 text-white outline-none focus:border-[#d6ad65]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Personen *</label>
                  <select className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-white/10 text-white outline-none focus:border-[#d6ad65]">
                    <option value="2">2 Personen</option>
                    <option value="3">3 Personen</option>
                    <option value="4">4 Personen</option>
                    <option value="5">5 Personen</option>
                    <option value="6+">6+ Personen (Gruppentisch)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Telefonnummer *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+49 170 1234567"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-white/10 text-white outline-none focus:border-[#d6ad65]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#d6ad65] to-[#c5984d] text-black font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-102 active:scale-98 transition-all mt-2"
              >
                Verbindlich anfragen
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
