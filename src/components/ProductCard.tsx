'use client';

import React, { useRef, useState } from 'react';
import { Plus, Award, Flame, Leaf, Sparkles } from 'lucide-react';
import { Product } from '@/lib/types';
import { useCart } from '@/lib/cart-context';
import { useLang } from '@/lib/lang-context';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  const { addToCart } = useCart();
  const { t, lang } = useLang();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -7;
    const rotateY = ((x - centerX) / centerX) * 7;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.1s ease-out',
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s ease-out',
    });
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

  const basePrice = product.discountPrice ?? product.price;
  const hasOptionsOrExtras =
    (product.optionGroups && product.optionGroups.length > 0) ||
    (product.extras && product.extras.length > 0);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasOptionsOrExtras) {
      onSelect(product);
    } else {
      addToCart(product, 1, [], []);
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(product)}
      style={tiltStyle}
      className="group relative cursor-pointer rounded-3xl bg-[#121217] border border-white/5 hover:border-brand-gold/40 p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 shadow-card hover:shadow-gold overflow-hidden"
    >
      {/* Background ambient glow on hover */}
      <div
        className={`absolute -top-12 -right-12 w-36 h-36 bg-brand-gold/10 rounded-full blur-2xl transition-opacity duration-500 pointer-events-none ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top: Image & Badges */}
      <div>
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-black/40 mb-4 flex items-center justify-center">
          <img
            src={product.image}
            alt={displayName}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-1"
          />

          {/* Badges Overlay */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {product.discountPrice && (
              <span className="px-2.5 py-1 bg-brand-red text-white font-bold text-[10px] uppercase tracking-wider rounded-lg shadow-sm">
                Aktion
              </span>
            )}
            {product.tags.includes('bestseller') && (
              <span className="px-2.5 py-1 bg-brand-gold text-black font-bold text-[10px] uppercase tracking-wider rounded-lg shadow-sm flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Top
              </span>
            )}
            {product.tags.includes('spicy') && (
              <span className="px-2 py-0.5 bg-brand-red-dark text-white text-[10px] font-semibold rounded-md flex items-center gap-1 w-fit">
                <Flame className="w-3 h-3 text-brand-red-hover" />
              </span>
            )}
            {product.tags.includes('vegan') && (
              <span className="px-2 py-0.5 bg-emerald-900/80 text-emerald-300 text-[10px] font-semibold rounded-md flex items-center gap-1 w-fit">
                <Leaf className="w-3 h-3" />
              </span>
            )}
          </div>

          {/* Weight */}
          {product.weight && (
            <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/70 backdrop-blur-md text-[10px] text-gray-300 rounded-md border border-white/10 font-mono">
              {product.weight}
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="font-serif text-base sm:text-lg font-bold text-white group-hover:text-brand-gold transition-colors line-clamp-1">
          {displayName}
        </h3>
        <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">
          {displayDesc}
        </p>

        {/* Allergens Mini Badge */}
        {product.allergens && product.allergens.length > 0 && (
          <div className="mt-2 text-[10px] text-gray-500 truncate">
            <span className="text-gray-400">Allergene: </span>
            {product.allergens.slice(0, 3).join(', ')}
            {product.allergens.length > 3 && '...'}
          </div>
        )}
      </div>

      {/* Bottom: Price & Add Button */}
      <div className="mt-4 pt-3.5 border-t border-white/5 flex items-center justify-between">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-lg sm:text-xl font-bold text-brand-gold">
              €{basePrice.toFixed(2)}
            </span>
            {product.discountPrice && (
              <span className="text-xs text-gray-500 line-through">
                €{product.price.toFixed(2)}
              </span>
            )}
          </div>
          <span className="text-[10px] text-gray-400 font-sans">{t('inclVat')}</span>
        </div>

        <button
          onClick={handleQuickAdd}
          className="w-10 h-10 rounded-full bg-gradient-to-r from-brand-red to-brand-red-hover hover:brightness-110 active:scale-95 text-white flex items-center justify-center shadow-red transition-all group/btn"
          title={hasOptionsOrExtras ? t('customize') : t('addToCart')}
        >
          <Plus className="w-5 h-5 transition-transform group-hover/btn:rotate-90 duration-300" />
        </button>
      </div>
    </div>
  );
}

