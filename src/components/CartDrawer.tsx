'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useLang } from '@/lib/lang-context';

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    updateItemNote,
    removeFromCart,
    orderNotes,
    setOrderNotes,
    subtotal,
    deliveryFee,
    discount,
    total,
    freeDeliveryThreshold,
    minOrderAmount,
    coupon,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { t } = useLang();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  if (!isCartOpen) return null;

  const freeDeliveryDiff = Math.max(0, +(freeDeliveryThreshold - subtotal).toFixed(2));
  const progressPercent = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);
  const minOrderDiff = Math.max(0, +(minOrderAmount - subtotal).toFixed(2));
  const canCheckout = subtotal >= minOrderAmount;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setIsApplyingCoupon(true);
    setCouponMsg(null);
    const res = await applyCoupon(couponInput);
    setIsApplyingCoupon(false);

    if (res.success) {
      setCouponMsg({ text: res.message, isError: false });
      setCouponInput('');
    } else {
      setCouponMsg({ text: res.message, isError: true });
    }
  };

  return (
    <div className="fixed inset-0 z-[110] overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0f0f14] border-l border-white/10 flex flex-col shadow-2xl">
          
          {/* Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#14141b]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-brand-red/20 text-brand-red flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <h2 className="font-serif text-lg font-bold text-white tracking-wide">
                {t('yourCart')}
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Delivery Progress */}
          {subtotal > 0 && (
            <div className="px-5 py-3 bg-[#181822] border-b border-white/5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-gray-300 font-medium">
                  {freeDeliveryDiff === 0 ? (
                    <span className="text-green-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Kostenlose Lieferung freigeschaltet!
                    </span>
                  ) : (
                    <span>
                      Noch <strong className="text-brand-gold">€{freeDeliveryDiff.toFixed(2)}</strong> für kostenlose Lieferung
                    </span>
                  )}
                </span>
                <span className="text-[11px] text-gray-400">€{freeDeliveryThreshold}</span>
              </div>
              <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-gold to-brand-red transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-gray-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <p className="font-serif text-base text-gray-200 mb-1">{t('emptyCart')}</p>
                <p className="text-xs text-gray-400 max-w-xs">{t('emptyCartDesc')}</p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-[#16161e] border border-white/5 rounded-2xl p-3.5 flex gap-3.5 transition-all hover:border-brand-gold/30"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-18 h-18 w-20 h-20 rounded-xl object-cover bg-black/40 flex-shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-sm text-white truncate">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-gray-400 hover:text-brand-red p-1 transition-colors"
                          title="Entfernen"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Selected Options */}
                      {item.selectedOptions.length > 0 && (
                        <div className="text-[11px] text-gray-400 mt-0.5 space-y-0.5">
                          {item.selectedOptions.map((opt) => (
                            <span key={opt.optionId} className="block truncate text-gray-300">
                              • {opt.optionName} {opt.priceDelta > 0 && `(+€${opt.priceDelta.toFixed(2)})`}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Selected Extras */}
                      {item.selectedExtras.length > 0 && (
                        <div className="text-[11px] text-brand-gold-light/80 mt-0.5">
                          + {item.selectedExtras.map((e) => e.name).join(', ')}
                        </div>
                      )}

                      {/* Per-Item Special Note (Spicy, No Spice, Allergies, etc.) */}
                      <div className="mt-2 relative">
                        <MessageSquare className="w-3 h-3 text-[#C5A46D]/70 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={item.notes || ''}
                          onChange={(e) => updateItemNote(item.cartItemId, e.target.value)}
                          placeholder="Hinweis zum Gericht (ohne Schärfe, ohne Soße, Allergie...)"
                          maxLength={140}
                          className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 focus:border-[#C5A46D] text-[11px] text-[#FFF1DC] placeholder:text-gray-500 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                      <div className="flex items-center border border-white/10 rounded-lg bg-black/30">
                        <button
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          className="px-2 py-1 text-gray-400 hover:text-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-white min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="px-2 py-1 text-gray-400 hover:text-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-bold text-sm text-brand-gold">
                        €{item.itemTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* Overall Order Note (Applies to Entire Order) */}
            {cart.length > 0 && (
              <div className="bg-[#16161e] border border-[#C5A46D]/25 rounded-2xl p-3.5 space-y-2">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C5A46D]">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Allgemeiner Bestellhinweis (Gesamte Bestellung)</span>
                </label>
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  maxLength={300}
                  placeholder="Hinweise für die gesamte Bestellung (z. B. extra Sojasoße, Stäbchen, Klingel...)"
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/10 focus:border-[#C5A46D] text-xs text-white placeholder:text-gray-500 outline-none resize-none"
                />
              </div>
            )}
          </div>

          {/* Footer & Checkout */}
          {cart.length > 0 && (
            <div className="p-5 bg-[#14141b] border-t border-white/10 space-y-4">
              
              {/* Promo Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={coupon ? coupon.code : t('couponCode')}
                    className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-gold uppercase"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isApplyingCoupon}
                  className="px-3.5 py-2 bg-white/10 hover:bg-brand-gold hover:text-black font-semibold text-xs text-gray-200 rounded-xl transition-all"
                >
                  {isApplyingCoupon ? '...' : t('applyCoupon')}
                </button>
              </form>

              {/* Coupon Active Badge */}
              {coupon && (
                <div className="flex items-center justify-between bg-brand-gold/10 border border-brand-gold/30 rounded-xl px-3 py-1.5 text-xs">
                  <span className="text-brand-gold font-medium">
                    Gutschein: <strong>{coupon.code}</strong> (
                    {coupon.type === 'percent' ? `-${coupon.value}%` : `-€${coupon.value}`}
                    )
                  </span>
                  <button
                    onClick={removeCoupon}
                    className="text-gray-400 hover:text-brand-red text-xs underline"
                  >
                    Entfernen
                  </button>
                </div>
              )}

              {couponMsg && (
                <p className={`text-xs ${couponMsg.isError ? 'text-brand-red' : 'text-green-400'}`}>
                  {couponMsg.text}
                </p>
              )}

              {/* Calculations */}
              <div className="space-y-1.5 text-xs text-gray-300 pt-2 border-t border-white/5">
                <div className="flex justify-between">
                  <span>{t('subtotal')}</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>{t('discount')}</span>
                    <span>-€{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t('deliveryFee')}</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-400">{t('freeDelivery')}</span>
                    ) : (
                      `€${deliveryFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                  <div className="flex flex-col">
                    <span>{t('total')}</span>
                    <span className="text-[10px] text-gray-400 font-normal">{t('inclVat')}</span>
                  </div>
                  <span className="font-serif text-lg text-brand-gold">€{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Min Order Warning */}
              {!canCheckout && (
                <div className="flex items-center gap-2 p-2.5 bg-brand-red/10 border border-brand-red/30 rounded-xl text-xs text-brand-red">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{t('minOrderWarning', { minOrder: `€${minOrderAmount.toFixed(2)}`, diff: `€${minOrderDiff.toFixed(2)}` })}</span>
                </div>
              )}

              {/* Checkout Button */}
              {canCheckout ? (
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-brand-red via-brand-red-hover to-brand-red rounded-xl text-white font-bold text-sm shadow-red hover:brightness-110 active:scale-95 transition-all"
                >
                  <span>{t('checkout')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  disabled
                  className="w-full py-3.5 bg-white/5 text-gray-500 font-bold text-sm rounded-xl cursor-not-allowed"
                >
                  Mindestbestellwert nicht erreicht
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

