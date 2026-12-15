'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Check,
  Flame,
  Award,
  Leaf,
  ShieldAlert,
  Maximize2,
  Minimize2,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { Product, ProductExtra, CartItemOption } from '@/lib/types';
import { useCart } from '@/lib/cart-context';
import { useLang } from '@/lib/lang-context';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { addToCart } = useCart();
  const { t, lang } = useLang();

  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [addedEffect, setAddedEffect] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fullscreenImage) setFullscreenImage(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenImage, onClose]);

  if (!product) return null;

  const optionGroups = product.optionGroups || [];
  const extrasList = product.extras || [];

  const handleOptionChange = (groupId: string, optionId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupId]: optionId }));
  };

  const handleExtraToggle = (extraId: string) => {
    setSelectedExtras((prev) =>
      prev.includes(extraId) ? prev.filter((id) => id !== extraId) : [...prev, extraId]
    );
  };

  const basePrice = product.discountPrice ?? product.price;

  let optionsTotal = 0;
  const chosenOptionsList: CartItemOption[] = [];

  optionGroups.forEach((group) => {
    const chosenOptId = selectedOptions[group.id] || group.options[0]?.id;
    const opt = group.options.find((o) => o.id === chosenOptId);
    if (opt) {
      optionsTotal += opt.priceDelta;
      chosenOptionsList.push({
        groupId: group.id,
        groupTitle: group.title,
        optionId: opt.id,
        optionName: opt.name,
        priceDelta: opt.priceDelta,
      });
    }
  });

  const chosenExtrasList: ProductExtra[] = extrasList.filter((e) =>
    selectedExtras.includes(e.id)
  );
  const extrasTotal = chosenExtrasList.reduce((sum, e) => sum + e.price, 0);

  const unitPrice = basePrice + optionsTotal + extrasTotal;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart(product, quantity, chosenOptionsList, chosenExtrasList, notes.trim());
    setAddedEffect(true);
    setTimeout(() => {
      setAddedEffect(false);
      onClose();
    }, 450);
  };

  const displayName =
    lang === 'tr' && product.nameTr
      ? product.nameTr
      : lang === 'en' && product.nameEn
        ? product.nameEn
        : product.name;

  const displayDesc =
    lang === 'tr' && product.descriptionTr
      ? product.descriptionTr
      : lang === 'en' && product.descriptionEn
        ? product.descriptionEn
        : product.description;

  return (
    <>
      <div className="fixed inset-0 z-[130] overflow-y-auto flex items-center justify-center p-3 sm:p-6">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-xl transition-opacity"
        />

        {/* Wide Split Luxury Modal */}
        <div className="relative bg-[#171310] border border-[#C5A46D]/35 rounded-3xl max-w-5xl w-full max-h-[92svh] overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-[0_32px_90px_rgba(0,0,0,0.85)] z-10">
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/65 hover:bg-[#A52A32] text-[#FFF1DC] flex items-center justify-center border border-[#C5A46D]/40 backdrop-blur-md transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          {/* LEFT: Full-Bleed High-Res Dish Photography (Click to Expand Fullscreen) */}
          <div
            onClick={() => setFullscreenImage(true)}
            title="Click for fullscreen HD photo"
            className="relative md:col-span-6 h-[240px] sm:h-[320px] md:h-auto md:min-h-[560px] bg-[#0e0b09] overflow-hidden group cursor-zoom-in shrink-0"
          >
            <img
              src={product.image}
              alt={displayName}
              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171310] via-transparent to-black/30 md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#171310]/85" />

            {/* Fullscreen Zoom Pill */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFullscreenImage(true);
              }}
              className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 hover:bg-[#C5A46D] text-[#FFF1DC] hover:text-[#171310] border border-[#C5A46D]/45 text-[11px] font-semibold tracking-wider uppercase backdrop-blur-md transition-all"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Full View</span>
            </button>

            {/* Bottom Tags Overlay */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-1.5 z-20">
              {product.tags?.includes('bestseller') && (
                <span className="px-3 py-1 bg-[#C5A46D] text-[#171310] text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Award className="w-3 h-3" /> Bestseller
                </span>
              )}
              {product.tags?.includes('chef-choice') && (
                <span className="px-3 py-1 bg-[#171310]/85 text-[#C5A46D] border border-[#C5A46D]/50 text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1 backdrop-blur-md">
                  <Sparkles className="w-3 h-3" /> Chef Choice
                </span>
              )}
              {product.tags?.includes('spicy') && (
                <span className="px-3 py-1 bg-[#A52A32] text-[#FFF1DC] text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Flame className="w-3 h-3" /> Spicy
                </span>
              )}
              {product.tags?.includes('vegan') && (
                <span className="px-3 py-1 bg-[#52634B] text-[#FFF1DC] text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Leaf className="w-3 h-3" /> Vegan
                </span>
              )}
              {product.weight && (
                <span className="px-3 py-1 bg-black/65 text-[#FFF1DC]/85 text-[10px] font-medium rounded-full border border-white/15 backdrop-blur-md">
                  {product.weight}
                </span>
              )}
            </div>
          </div>

          {/* RIGHT: Details, Options, Extras & Order Action */}
          <div className="md:col-span-6 flex flex-col md:max-h-[92vh]">
            <div className="flex-1 md:overflow-y-auto p-5 sm:p-8 space-y-5">
              {/* Header Title & Price */}
              <div className="pr-8">
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A46D]">
                  Kalkan Restaurant · Crafted to Order
                </span>
                <div className="flex items-baseline justify-between gap-4 mt-1">
                  <h3 className="font-jp font-black text-2xl sm:text-3xl text-[#FFF1DC] leading-tight">
                    {displayName}
                  </h3>
                  <div className="text-right shrink-0">
                    <span className="font-jp font-black text-2xl text-[#C5A46D]">
                      €{unitPrice.toFixed(2)}
                    </span>
                    {product.discountPrice && (
                      <span className="block text-xs text-[#FFF1DC]/40 line-through">
                        €{product.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-[#FFF1DC]/75 text-sm leading-relaxed mt-3">
                  {displayDesc}
                </p>
              </div>

              {/* Allergens */}
              {product.allergens && product.allergens.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#120e0c] border border-[#C5A46D]/20 flex items-start gap-2.5 text-xs text-[#FFF1DC]/75">
                  <ShieldAlert className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#FFF1DC]">Allergene &amp; Inhaltsstoffe: </strong>
                    <span>{product.allergens.join(', ')}</span>
                  </div>
                </div>
              )}

              {/* Option Groups */}
              {optionGroups.map((group) => {
                const currentChosen = selectedOptions[group.id] || group.options[0]?.id;
                return (
                  <div key={group.id} className="space-y-2">
                    <h4 className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#C5A46D]">
                      {group.title}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {group.options.map((opt) => {
                        const isSelected = currentChosen === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleOptionChange(group.id, opt.id)}
                            className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium transition-all ${
                              isSelected
                                ? 'bg-[#C5A46D]/15 border-[#C5A46D] text-[#FFF1DC]'
                                : 'bg-[#120e0c] border-white/10 text-[#FFF1DC]/65 hover:border-[#C5A46D]/50 hover:text-[#FFF1DC]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                  isSelected
                                    ? 'border-[#C5A46D] bg-[#C5A46D]'
                                    : 'border-white/30'
                                }`}
                              >
                                {isSelected && <Check className="w-2.5 h-2.5 text-[#171310]" />}
                              </span>
                              <span>{opt.name}</span>
                            </div>
                            {opt.priceDelta > 0 && (
                              <span className="text-[#C5A46D] font-semibold">
                                +€{opt.priceDelta.toFixed(2)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Extras */}
              {extrasList.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#C5A46D]">
                    {t('extras')}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {extrasList.map((extra) => {
                      const isSelected = selectedExtras.includes(extra.id);
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          onClick={() => handleExtraToggle(extra.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium transition-all ${
                            isSelected
                              ? 'bg-[#A52A32]/20 border-[#A52A32] text-[#FFF1DC]'
                              : 'bg-[#120e0c] border-white/10 text-[#FFF1DC]/65 hover:border-[#C5A46D]/50 hover:text-[#FFF1DC]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-3.5 h-3.5 rounded-md border flex items-center justify-center ${
                                isSelected
                                  ? 'border-[#A52A32] bg-[#A52A32]'
                                  : 'border-white/30'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 text-[#FFF1DC]" />}
                            </span>
                            <span>{extra.name}</span>
                          </div>
                          <span className="text-[#C5A46D] font-semibold">
                            +€{extra.price.toFixed(2)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Special Note */}
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#C5A46D] block">
                  Chef Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="No onions, extra ginger, sauce on the side..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#120e0c] border border-white/10 focus:border-[#C5A46D] text-xs text-[#FFF1DC] placeholder:text-[#FFF1DC]/35 outline-none"
                />
              </div>
            </div>

            {/* Bottom Sticky Order Footer */}
            <div className="p-5 border-t border-[#C5A46D]/20 bg-[#120e0c]/95 flex items-center gap-3">
              <div className="flex items-center gap-2 bg-[#1b1613] border border-[#C5A46D]/30 rounded-full px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-[#FFF1DC]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center font-bold text-sm text-[#FFF1DC]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-[#FFF1DC]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex-1 py-3.5 px-5 rounded-full font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 border transition-all active:scale-95 ${
                  addedEffect
                    ? 'bg-[#52634B] border-[#72994D] text-[#FFF1DC]'
                    : 'bg-[#A52A32] hover:bg-[#be313a] border-[#C5A46D]/70 text-[#FFF1DC] shadow-[0_10px_28px_rgba(165,42,50,0.45)]'
                }`}
              >
                {addedEffect ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Order!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Order · €{totalPrice.toFixed(2)}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EDGE-TO-EDGE FULLSCREEN HD IMAGE LIGHTBOX */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(false)}
          className="fixed inset-0 z-[160] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-8 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setFullscreenImage(false)}
            aria-label="Close fullscreen image"
            className="absolute top-5 right-5 z-10 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-[#A52A32] border border-[#C5A46D]/40 text-[#FFF1DC] text-xs font-semibold uppercase tracking-wider transition-all"
          >
            <Minimize2 className="w-4 h-4" />
            <span>Close</span>
          </button>

          <img
            src={product.image}
            alt={displayName}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[94vw] max-h-[82vh] w-auto h-auto object-contain rounded-2xl border border-[#C5A46D]/30 shadow-[0_30px_90px_rgba(0,0,0,0.9)] cursor-default"
          />

          <div className="mt-4 text-center">
            <p className="font-jp font-bold text-lg text-[#FFF1DC]">{displayName}</p>
            <p className="text-xs text-[#C5A46D] mt-0.5">€{unitPrice.toFixed(2)}</p>
          </div>
        </div>
      )}
    </>
  );
}
