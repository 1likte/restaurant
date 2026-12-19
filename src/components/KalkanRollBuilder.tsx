'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { Product } from '@/lib/types';
import confetti from 'canvas-confetti';

interface Ingredient {
  id: string;
  name: string;
  category: 'base' | 'filling' | 'finish';
  color: string;
  price: number;
  umami: number;
  crunch: number;
  spice: number;
}

const INGREDIENTS: Ingredient[] = [
  { id: 'rice', name: 'Shari-Reis', category: 'base', color: '#FFF1DC', price: 0, umami: 15, crunch: 5, spice: 0 },
  { id: 'black-rice', name: 'Schwarzer Reis', category: 'base', color: '#3b3347', price: 1.5, umami: 25, crunch: 15, spice: 0 },
  { id: 'nori', name: 'Knuspriges Nori', category: 'base', color: '#1c2a1c', price: 0, umami: 25, crunch: 20, spice: 0 },
  { id: 'salmon', name: 'Lachs', category: 'filling', color: '#FF9671', price: 3.2, umami: 35, crunch: 5, spice: 0 },
  { id: 'tuna', name: 'Blauflossen-Thunfisch', category: 'filling', color: '#A5223D', price: 3.8, umami: 40, crunch: 5, spice: 0 },
  { id: 'shrimp', name: 'Garnelen-Tempura', category: 'filling', color: '#E9A43C', price: 3.4, umami: 30, crunch: 45, spice: 5 },
  { id: 'avocado', name: 'Avocado', category: 'filling', color: '#72994D', price: 1.8, umami: 15, crunch: 5, spice: 0 },
  { id: 'cucumber', name: 'Gurke', category: 'filling', color: '#A8CC84', price: 1.0, umami: 5, crunch: 35, spice: 0 },
  { id: 'mango', name: 'Frische Mango', category: 'filling', color: '#F5B841', price: 1.6, umami: 10, crunch: 10, spice: 0 },
  { id: 'sesame', name: 'Gerösteter Sesam', category: 'finish', color: '#C5A46D', price: 0.6, umami: 12, crunch: 20, spice: 0 },
  { id: 'tobiko', name: 'Orange Tobiko', category: 'finish', color: '#FF5E3A', price: 2.2, umami: 28, crunch: 30, spice: 5 },
  { id: 'wasabi', name: 'Frischer Wasabi', category: 'finish', color: '#7aa05a', price: 0.8, umami: 10, crunch: 0, spice: 45 },
  { id: 'spicy-mayo', name: 'Spicy Mayo', category: 'finish', color: '#E85D4A', price: 1.0, umami: 18, crunch: 0, spice: 35 },
];

const ROLL_PHOTOS = [
  { key: 'salmon', src: '/images/roll-salmon.jpg', alt: 'Salmon & Avocado Maki Roll' },
  { key: 'tuna', src: '/images/roll-tuna.jpg', alt: 'Bluefin Tuna Maki Roll' },
  { key: 'veggie', src: '/images/roll-veggie.jpg', alt: 'Garden Veggie & Mango Roll' },
  { key: 'emperor', src: '/images/roll-emperor.jpg', alt: 'Emperor Tempura & Tobiko Roll' },
] as const;

const BASE_PRICE = 8.9;

export default function KalkanRollBuilder({
  title = 'Stelle deine eigene Sushi-Rolle zusammen',
  currency = '€',
}: {
  title?: string;
  currency?: string;
}) {
  const displayTitle =
    title === 'Build Your Own Sushi Roll'
      ? 'Stelle deine eigene Sushi-Rolle zusammen'
      : title;
  const { addToCart, setIsCartOpen } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'rice',
    'nori',
    'salmon',
    'avocado',
    'sesame',
  ]);
  const [added, setAdded] = useState(false);
  const [pulse, setPulse] = useState(false);
  const rollRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => INGREDIENTS.filter((i) => selectedIds.includes(i.id)),
    [selectedIds]
  );

  const toggleIngredient = (ing: Ingredient, e: React.MouseEvent<HTMLButtonElement>) => {
    if (selectedIds.includes(ing.id)) {
      setSelectedIds((prev) => prev.filter((id) => id !== ing.id));
      return;
    }

    const btnRect = e.currentTarget.getBoundingClientRect();
    const targetRect = rollRef.current?.getBoundingClientRect();
    if (targetRect) {
      const orb = document.createElement('i');
      orb.style.position = 'fixed';
      orb.style.left = '-9px';
      orb.style.top = '-9px';
      orb.style.width = '18px';
      orb.style.height = '18px';
      orb.style.borderRadius = '50%';
      orb.style.zIndex = '95';
      orb.style.pointerEvents = 'none';
      orb.style.background = ing.color;
      orb.style.boxShadow = `0 0 18px ${ing.color}`;
      document.body.appendChild(orb);

      const x0 = btnRect.left + btnRect.width / 2;
      const y0 = btnRect.top + btnRect.height / 2;
      const x1 = targetRect.left + targetRect.width / 2;
      const y1 = targetRect.top + targetRect.height / 2;

      orb
        .animate(
          [
            { transform: `translate(${x0}px,${y0}px) scale(1)` },
            {
              transform: `translate(${(x0 + x1) / 2 + 70}px,${Math.min(y0, y1) - 100}px) scale(1.5)`,
              offset: 0.5,
            },
            { transform: `translate(${x1}px,${y1}px) scale(0.3)` },
          ],
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        )
        .addEventListener('finish', () => {
          orb.remove();
          setSelectedIds((prev) => (prev.includes(ing.id) ? prev : [...prev, ing.id]));
          setPulse(true);
          setTimeout(() => setPulse(false), 380);
        });
    } else {
      setSelectedIds((prev) => [...prev, ing.id]);
    }
  };

  const totalPrice = useMemo(
    () => BASE_PRICE + selected.reduce((sum, i) => sum + i.price, 0),
    [selected]
  );

  const metrics = useMemo(() => {
    const umami = Math.min(100, selected.reduce((s, i) => s + i.umami, 0));
    const crunch = Math.min(100, selected.reduce((s, i) => s + i.crunch, 0));
    const spice = Math.min(100, selected.reduce((s, i) => s + i.spice, 0));
    return { umami, crunch, spice };
  }, [selected]);

  // Dynamically choose the closest photorealistic studio roll shot
  const activePhotoKey = useMemo(() => {
    const hasSalmon = selectedIds.includes('salmon');
    const hasTuna = selectedIds.includes('tuna');
    const hasShrimp = selectedIds.includes('shrimp');
    const hasTobiko = selectedIds.includes('tobiko');
    const hasSpicyMayo = selectedIds.includes('spicy-mayo');

    if ((hasSalmon && hasTuna) || hasShrimp || (hasTobiko && hasSpicyMayo)) {
      return 'emperor';
    }
    if (hasTuna) return 'tuna';
    if (hasSalmon) return 'salmon';
    return 'veggie';
  }, [selectedIds]);

  const activePhotoObj =
    ROLL_PHOTOS.find((p) => p.key === activePhotoKey) || ROLL_PHOTOS[0];

  const hasBlackRice = selectedIds.includes('black-rice');

  const customRollName = useMemo(() => {
    if (selected.length === 0) return 'Leerer Teller';
    const hasSpicy = selectedIds.includes('spicy-mayo') || selectedIds.includes('wasabi');
    const hasTempura = selectedIds.includes('shrimp');
    const hasSalmon = selectedIds.includes('salmon');
    const hasTuna = selectedIds.includes('tuna');
    const prefix = hasBlackRice
      ? 'Midnight'
      : hasSpicy
        ? 'Blazing'
        : hasTempura
          ? 'Golden'
          : 'Kalkan';
    const core =
      hasTuna && hasSalmon
        ? 'Emperor'
        : hasTuna
          ? 'Crimson'
          : hasSalmon
            ? 'Sakura'
            : hasTempura
              ? 'Dragon'
              : 'Garden';
    return `${prefix} ${core} Roll`;
  }, [selected, selectedIds, hasBlackRice]);

  const handleAddCustomRoll = () => {
    if (selected.length === 0) return;
    const customProduct: Product = {
      id: `custom-roll-${Date.now()}`,
      name: `${customRollName} (Individuell 8 Stk.)`,
      nameEn: `${customRollName} (Custom 8 pcs)`,
      nameTr: `${customRollName} (Özel 8 Adet)`,
      description: `Handgefertigte Wunsch-Rolle: ${selected.map((s) => s.name).join(', ')}`,
      descriptionEn: `Handcrafted custom roll: ${selected.map((s) => s.name).join(', ')}`,
      descriptionTr: `Özel yapım roll: ${selected.map((s) => s.name).join(', ')}`,
      price: Number(totalPrice.toFixed(2)),
      categoryId: 'sushi',
      image: activePhotoObj.src,
      tags: ['chef-choice'],
      allergens: ['Sesam', 'Soja'],
      isAvailable: true,
      isFeatured: false,
      weight: '8 pcs',
      sortOrder: 99,
      createdAt: new Date().toISOString(),
    };
    addToCart(customProduct, 1, [], []);
    setAdded(true);
    confetti({
      particleCount: 55,
      spread: 70,
      origin: { y: 0.7 },
      colors: ['#C5A46D', '#A52A32', '#FFF1DC', '#72994D'],
    });
    setTimeout(() => {
      setAdded(false);
      setIsCartOpen(true);
    }, 650);
  };

  return (
    <section
      id="build"
      className="py-24 px-[5vw] bg-gradient-to-b from-[#120e0c] via-[#1a1310] to-[#171310] border-t border-[#C5A46D]/15 scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.3em] text-[#C5A46D] mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Interaktives Omakase-Studio
          </span>
          <h2 className="font-jp font-black text-[clamp(1.9rem,5vw,3.5rem)] text-[#FFF1DC] leading-tight">
            {displayTitle}
          </h2>
          <p className="text-sm text-[#FFF1DC]/65 mt-2 max-w-xl mx-auto">
            Wähle Basis, Füllungen und Finishes — sieh deine handgefertigte Rolle live entstehen
            und füge sie direkt deiner Bestellung hinzu.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Ingredient Picker */}
          <div className="lg:col-span-7 space-y-5">
            {(['base', 'filling', 'finish'] as const).map((cat) => (
              <div key={cat}>
                <h3 className="text-[11px] uppercase tracking-[0.25em] text-[#C5A46D] mb-2.5 font-semibold">
                  {cat === 'base'
                    ? '01 · Basis & Mantel'
                    : cat === 'filling'
                      ? '02 · Füllungen'
                      : '03 · Chef-Finishes'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {INGREDIENTS.filter((i) => i.category === cat).map((ing) => {
                    const isOn = selectedIds.includes(ing.id);
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={(e) => toggleIngredient(ing, e)}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-all border ${
                          isOn
                            ? 'bg-[#A52A32] border-[#A52A32] text-[#FFF1DC] shadow-[0_0_20px_rgba(165,42,50,0.45)] scale-[1.03]'
                            : 'bg-[#171310]/80 border-[#C5A46D]/35 text-[#FFF1DC]/85 hover:border-[#C5A46D]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/30"
                          style={{ background: ing.color }}
                        />
                        <span>{ing.name}</span>
                        {ing.price > 0 && (
                          <span className="text-[10px] opacity-75">
                            +{currency}
                            {ing.price.toFixed(1)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1.5 text-xs text-[#FFF1DC]/60 hover:text-[#C5A46D] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Rolle zurücksetzen
              </button>
            </div>
          </div>

          {/* Right: Photorealistic Roll Plate + Live Ingredient Tags + Metrics */}
          <div className="lg:col-span-5 bg-[#120e0c]/90 border border-[#C5A46D]/30 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A46D]">
              Deine Kreation · 8 Stk.
            </span>
            <h3 className="font-jp font-black text-xl text-[#FFF1DC] mt-1">{customRollName}</h3>

            {/* Photorealistic Studio Plate Preview */}
            <div
              ref={rollRef}
              className={`relative w-48 h-48 sm:w-60 sm:h-60 my-4 rounded-full p-2 transition-transform duration-300 ${
                pulse ? 'scale-105' : 'scale-100'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 35% 28%, #2a211c 0%, #14100d 65%, #070504 100%)',
                boxShadow:
                  'inset 0 0 0 1.5px rgba(197,164,109,0.45), 0 20px 36px rgba(0,0,0,0.72)',
              }}
            >
              <div className="relative w-full h-full rounded-full overflow-hidden bg-[#0e0b09]">
                {selected.length > 0 ? (
                  <>
                    {ROLL_PHOTOS.map((photo) => {
                      const isActive = photo.key === activePhotoKey;
                      return (
                        <img
                          key={photo.key}
                          src={photo.src}
                          alt={photo.alt}
                          draggable={false}
                          style={{
                            opacity: isActive ? 1 : 0,
                            filter: hasBlackRice
                              ? 'contrast(1.12) brightness(0.84) saturate(1.08)'
                              : 'none',
                          }}
                          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.06] transition-opacity duration-500 ease-out select-none pointer-events-none"
                        />
                      );
                    })}
                    {/* Soft studio rim vignette */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 50%, transparent 62%, rgba(12,9,7,0.58) 100%)',
                      }}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#C5A46D]/70 text-xs px-6">
                    <span className="font-jp text-lg mb-1">巻</span>
                    <span>Wähle Zutaten für deine eigene Rolle</span>
                  </div>
                )}
              </div>
            </div>

            {/* Active Ingredient Summary Pills */}
            {selected.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1 mb-4 max-w-full">
                {selected.map((s) => (
                  <span
                    key={s.id}
                    className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 border border-[#C5A46D]/25 text-[#FFF1DC]/80"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            )}

            {/* Live Taste Meters */}
            <div className="w-full space-y-2 mb-5">
              {[
                { label: 'Umami', val: metrics.umami, color: '#C5A46D' },
                { label: 'Knusper', val: metrics.crunch, color: '#E9A43C' },
                { label: 'Schärfe', val: metrics.spice, color: '#A52A32' },
              ].map((m) => (
                <div key={m.label} className="flex items-center gap-3 text-[11px]">
                  <span className="w-14 text-left text-[#FFF1DC]/70">{m.label}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${m.val}%`, background: m.color }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-[#C5A46D]">{m.val}%</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={selected.length === 0}
              onClick={handleAddCustomRoll}
              className="w-full py-3.5 px-5 rounded-full bg-[#A52A32] hover:bg-[#be313a] disabled:opacity-40 border border-[#C5A46D]/70 text-[#FFF1DC] font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(165,42,50,0.4)] transition-all active:scale-95"
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Zur Bestellung hinzugefügt!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    Wunsch-Rolle bestellen · {currency}
                    {totalPrice.toFixed(2)}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
