'use client';

import React, { useState } from 'react';
import { X, Plus, Minus, Check, Flame, Award, Leaf, Info, ShieldAlert } from 'lucide-react';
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

  if (!product) return null;

  // Initialize required options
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

  // Calculate dynamic price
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
    }, 400);
  };

  // Localized texts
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
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
      />

      {/* Modal Card */}
      <div className="relative bg-[#111116] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center border border-white/20 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Header Image */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-black/60">
            <img
              src={product.image}
              alt={displayName}
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-transparent to-black/30" />

            {/* Tags overlay */}
            <div className="absolute bottom-4 left-6 flex flex-wrap gap-2">
              {product.tags.includes('bestseller') && (
                <span className="px-3 py-1 bg-brand-gold text-black text-xs font-bold rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Award className="w-3.5 h-3.5" /> Bestseller
                </span>
              )}
              {product.tags.includes('spicy') && (
                <span className="px-3 py-1 bg-brand-red text-white text-xs font-bold rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Flame className="w-3.5 h-3.5" /> Spicy
                </span>
              )}
              {product.tags.includes('vegan') && (
                <span className="px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Leaf className="w-3.5 h-3.5" /> Vegan
                </span>
              )}
              {product.weight && (
                <span className="px-3 py-1 bg-black/60 text-gray-300 text-xs font-medium rounded-full border border-white/10">
                  {product.weight}
                </span>
              )}
            </div>
          </div>

          {/* Details Body */}
          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-2xl font-bold text-white tracking-wide">
                  {displayName}
                </h3>
                <div className="text-right">
                  <span className="font-serif text-2xl font-bold text-brand-gold">
                    €{unitPrice.toFixed(2)}
                  </span>
                  {product.discountPrice && (
                    <span className="block text-xs text-gray-500 line-through">
                      €{product.price.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mt-2.5">
                {displayDesc}
              </p>
            </div>

            {/* Allergens warning */}
            {product.allergens && product.allergens.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-3 text-xs text-gray-300">
                <ShieldAlert className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Allergene & Inhaltsstoffe: </strong>
                  <span>{product.allergens.join(', ')}</span>
                </div>
              </div>
            )}

            {/* Option Groups (e.g. Size, Bun, etc.) */}
            {optionGroups.map((group) => {
              const currentChosen = selectedOptions[group.id] || group.options[0]?.id;
              return (
                <div key={group.id} className="space-y-2.5">
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-brand-gold">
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
                              ? 'bg-brand-gold/10 border-brand-gold text-white shadow-sm'
                              : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                isSelected ? 'border-brand-gold bg-brand-gold' : 'border-gray-500'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 text-black" />}
                            </div>
                            <span>{opt.name}</span>
                          </div>
                          {opt.priceDelta > 0 && (
                            <span className="text-brand-gold font-semibold">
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
              <div className="space-y-2.5">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-brand-gold">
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
                            ? 'bg-brand-red/15 border-brand-red text-white shadow-sm'
                            : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-3.5 h-3.5 rounded-md border flex items-center justify-center ${
                              isSelected ? 'border-brand-red bg-brand-red' : 'border-gray-500'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                          </div>
                          <span>{extra.name}</span>
                        </div>
                        <span className="text-brand-gold font-semibold">
                          +€{extra.price.toFixed(2)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Special Instructions */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">
                {t('notes')}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('notesPlaceholder')}
                rows={2}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>
        </div>

        {/* Modal Sticky Footer */}
        <div className="p-5 sm:p-6 bg-[#0c0c10] border-t border-white/10 flex items-center justify-between gap-4">
          {/* Quantity Stepper */}
          <div className="flex items-center border border-white/10 rounded-xl bg-black/50 p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold text-white">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart CTA */}
          <button
            onClick={handleAddToCart}
            className={`flex-1 flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl font-bold text-sm shadow-red transition-all ${
              addedEffect
                ? 'bg-green-600 text-white scale-98'
                : 'bg-gradient-to-r from-brand-red to-brand-red-hover hover:brightness-110 active:scale-98 text-white'
            }`}
          >
            <span>{addedEffect ? t('addedToCart') : t('addToCart')}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <span>€{totalPrice.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

