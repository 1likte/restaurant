'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Truck,
  Store,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useLang } from '@/lib/lang-context';
import confetti from 'canvas-confetti';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    updateItemNote,
    orderNotes,
    setOrderNotes,
    subtotal,
    deliveryFee,
    discount,
    coupon,
    total,
    clearCart,
    selectedDeliveryType,
    setSelectedDeliveryType,
    minOrderAmount,
  } = useCart();
  const { t } = useLang();

  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'stripe' | 'paypal' | 'restaurant'>('cash');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    street: '',
    houseNumber: '',
    zipCode: '10117',
    city: 'Berlin',
    notes: orderNotes || '',
  });

  useEffect(() => {
    if (orderNotes && !formData.notes) {
      setFormData((prev) => ({ ...prev, notes: orderNotes }));
    }
  }, [orderNotes, formData.notes]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#08080a] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-white/5 text-gray-500 flex items-center justify-center mb-4">
          <Truck className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-white mb-2">{t('emptyCart')}</h2>
        <p className="text-gray-400 text-sm max-w-sm mb-6">{t('emptyCartDesc')}</p>
        <Link
          href="/#menu"
          className="px-6 py-3 bg-gradient-to-r from-brand-red to-brand-red-hover text-white font-bold rounded-xl shadow-red"
        >
          {t('viewMenu')}
        </Link>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'notes') {
      setOrderNotes(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (subtotal < minOrderAmount) {
      setErrorMessage(`Der Mindestbestellwert beträgt €${minOrderAmount.toFixed(2)}.`);
      return;
    }

    if (!formData.name || !formData.phone) {
      setErrorMessage('Bitte geben Sie Ihren Namen und Ihre Telefonnummer an.');
      return;
    }

    if (selectedDeliveryType === 'delivery' && (!formData.street || !formData.houseNumber)) {
      setErrorMessage('Bitte geben Sie Ihre vollständige Lieferadresse an.');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        customer: formData,
        deliveryType: selectedDeliveryType,
        paymentMethod,
        items: cart,
        subtotal,
        deliveryFee,
        discount,
        couponCode: coupon?.code,
        total,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (res.ok && data.order) {
        // Trigger celebratory confetti
        try {
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#D4AF37', '#D91B3E', '#FFFFFF'],
          });
        } catch (e) {
          // ignore
        }

        clearCart();
        router.push(`/order-status/${data.order.orderNumber}`);
      } else {
        setErrorMessage(data.error || 'Ihre Bestellung konnte nicht aufgegeben werden.');
        setIsSubmitting(false);
      }
    } catch (err) {
      setErrorMessage('Verbindungsfehler. Bitte versuchen Sie es erneut.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-gray-200 py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation & Title */}
        <div className="flex items-center justify-between">
          <Link
            href="/#menu"
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-gold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Zurück zur Speisekarte
          </Link>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4 text-brand-gold" />
            <span>256-Bit SSL-verschlüsselt</span>
          </div>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-wide">
          {t('checkout')}
        </h1>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-brand-red/10 border border-brand-red/30 flex items-center gap-3 text-sm text-brand-red">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Form: Delivery, Contact, Payment (8 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Delivery Type Selector */}
            <div className="p-6 bg-[#111116] border border-white/5 rounded-3xl space-y-4">
              <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold">
                1. {t('deliveryType')}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDeliveryType('delivery')}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    selectedDeliveryType === 'delivery'
                      ? 'bg-brand-gold/10 border-brand-gold text-white shadow-gold'
                      : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/30'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      selectedDeliveryType === 'delivery'
                        ? 'bg-brand-gold text-black'
                        : 'bg-white/5 text-gray-400'
                    }`}
                  >
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">{t('delivery')}</div>
                    <div className="text-[11px] text-gray-400">ca. 30–45 Min.</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDeliveryType('pickup')}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    selectedDeliveryType === 'pickup'
                      ? 'bg-brand-gold/10 border-brand-gold text-white shadow-gold'
                      : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/30'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      selectedDeliveryType === 'pickup'
                        ? 'bg-brand-gold text-black'
                        : 'bg-white/5 text-gray-400'
                    }`}
                  >
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">{t('pickup')}</div>
                    <div className="text-[11px] text-gray-400">ca. 15–20 Min.</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Customer Contact & Address */}
            <div className="p-6 bg-[#111116] border border-white/5 rounded-3xl space-y-4">
              <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold">
                2. {t('customerDetails')}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400">{t('fullName')} *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Max Mustermann"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400">{t('phoneNumber')} *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+49 170 1234567"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-400">{t('emailAddress')}</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@beispiel.de (für Bestellbestätigung)"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              {selectedDeliveryType === 'delivery' && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2 space-y-1.5">
                      <label className="text-xs font-medium text-gray-400">Straße *</label>
                      <input
                        type="text"
                        name="street"
                        required
                        value={formData.street}
                        onChange={handleChange}
                        placeholder="Friedrichstraße"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-400">Hausnr. *</label>
                      <input
                        type="text"
                        name="houseNumber"
                        required
                        value={formData.houseNumber}
                        onChange={handleChange}
                        placeholder="142"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-400">{t('zipCode')} *</label>
                      <input
                        type="text"
                        name="zipCode"
                        required
                        value={formData.zipCode}
                        onChange={handleChange}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-400">{t('city')} *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-400">{t('deliveryNotes')}</label>
                <textarea
                  name="notes"
                  rows={2}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="z. B. Klingel Nr. 3, extra Stäbchen, Soßen separat..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="p-6 bg-[#111116] border border-white/5 rounded-3xl space-y-4">
              <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold">
                3. {t('paymentMethod')}
              </h2>

              <div className="space-y-2.5">
                <label
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'cash'
                      ? 'bg-brand-gold/10 border-brand-gold text-white shadow-sm'
                      : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Banknote className="w-5 h-5 text-brand-gold" />
                    <div>
                      <div className="text-xs font-bold text-white">{t('payCash')}</div>
                      <div className="text-[11px] text-gray-400">Passendes Bargeld bevorzugt</div>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'cash' ? 'border-brand-gold bg-brand-gold' : 'border-gray-500'
                    }`}
                  >
                    {paymentMethod === 'cash' && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod('stripe')}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'stripe'
                      ? 'bg-brand-gold/10 border-brand-gold text-white shadow-sm'
                      : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-brand-gold" />
                    <div>
                      <div className="text-xs font-bold text-white">{t('payStripe')}</div>
                      <div className="text-[11px] text-gray-400">Visa, Mastercard, Apple Pay, Google Pay</div>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'stripe' ? 'border-brand-gold bg-brand-gold' : 'border-gray-500'
                    }`}
                  >
                    {paymentMethod === 'stripe' && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod('restaurant')}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'restaurant'
                      ? 'bg-brand-gold/10 border-brand-gold text-white shadow-sm'
                      : 'bg-black/30 border-white/10 text-gray-400 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Store className="w-5 h-5 text-brand-gold" />
                    <div>
                      <div className="text-xs font-bold text-white">{t('payRestaurant')}</div>
                      <div className="text-[11px] text-gray-400">Karte oder Barzahlung direkt im Restaurant</div>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'restaurant' ? 'border-brand-gold bg-brand-gold' : 'border-gray-500'
                    }`}
                  >
                    {paymentMethod === 'restaurant' && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Order Summary & Button (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#111116] border border-white/5 rounded-3xl space-y-5 sticky top-28">
              <h2 className="font-serif text-lg font-bold text-white tracking-wide border-b border-white/5 pb-3">
                {t('orderSummary')} ({cart.length} {cart.length === 1 ? 'Artikel' : 'Artikel'})
              </h2>

              {/* Items preview with editable per-item notes */}
              <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
                {cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-2.5 rounded-xl bg-black/30 border border-white/5 space-y-1.5"
                  >
                    <div className="flex justify-between items-start text-xs gap-3">
                      <div className="min-w-0">
                        <span className="font-semibold text-white">
                          {item.quantity}x {item.product.name}
                        </span>
                        {item.selectedOptions.length > 0 && (
                          <p className="text-[10px] text-gray-400">
                            {item.selectedOptions.map((o) => o.optionName).join(', ')}
                          </p>
                        )}
                        {item.selectedExtras.length > 0 && (
                          <p className="text-[10px] text-brand-gold">
                            + {item.selectedExtras.map((e) => e.name).join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="font-bold text-gray-200 shrink-0">
                        €{item.itemTotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="relative">
                      <MessageSquare className="w-3 h-3 text-[#C5A46D]/70 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={item.notes || ''}
                        onChange={(e) => updateItemNote(item.cartItemId, e.target.value)}
                        placeholder="Hinweis zum Gericht (ohne Schärfe, ohne Soße, Allergie...)"
                        maxLength={140}
                        className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-brand-gold text-[11px] text-white placeholder:text-gray-500 outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculations */}
              <div className="space-y-2 text-xs text-gray-300 pt-4 border-t border-white/5">
                <div className="flex justify-between">
                  <span>{t('subtotal')}</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Gutschein-Rabatt ({coupon?.code})</span>
                    <span>-€{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t('deliveryFee')}</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-400 font-semibold">{t('freeDelivery')}</span>
                    ) : (
                      `€${deliveryFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-3 border-t border-white/10">
                  <div>
                    <div>{t('total')}</div>
                    <div className="text-[10px] text-gray-400 font-normal">{t('inclVat')}</div>
                  </div>
                  <span className="font-serif text-2xl text-brand-gold">
                    €{total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 bg-gradient-to-r from-brand-red via-brand-red-hover to-brand-red hover:brightness-110 active:scale-98 text-white font-bold text-base rounded-2xl shadow-red transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span>Bestellung wird übermittelt...</span>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-brand-gold" />
                    <span>{t('placeOrder')} (€{total.toFixed(2)})</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-center text-gray-500 leading-relaxed">
                Mit Ihrer Bestellung bestätigen Sie unsere{' '}
                <Link href="/agb" className="text-brand-gold underline">AGB</Link> und die{' '}
                <Link href="/datenschutz" className="text-brand-gold underline">Datenschutzerklärung</Link>.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

