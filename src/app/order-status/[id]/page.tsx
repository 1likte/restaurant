'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle,
  Clock,
  ChefHat,
  Truck,
  PackageCheck,
  AlertOctagon,
  ArrowLeft,
  Phone,
  RefreshCw,
} from 'lucide-react';
import { Order, OrderStatus } from '@/lib/types';
import { useLang } from '@/lib/lang-context';

export default function OrderStatusPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const { t } = useLang();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOrder = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      if (isManual) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // Auto-refresh order status every 6 seconds so user sees live kitchen updates
    const interval = setInterval(() => {
      fetchOrder();
    }, 6000);
    return () => clearInterval(interval);
  }, [orderId]);

  const steps: { status: OrderStatus; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      status: 'Neue Bestellung',
      label: 'Eingegangen',
      icon: <Clock className="w-5 h-5" />,
      desc: 'Bestellung im System eingegangen',
    },
    {
      status: 'Bestätigt',
      label: 'Bestätigt',
      icon: <CheckCircle className="w-5 h-5" />,
      desc: 'Vom Restaurant bestätigt',
    },
    {
      status: 'In Zubereitung',
      label: 'In Zubereitung',
      icon: <ChefHat className="w-5 h-5" />,
      desc: 'Chefköche bereiten Ihre Speisen frisch zu',
    },
    {
      status: 'Unterwegs',
      label: 'Unterwegs',
      icon: <Truck className="w-5 h-5" />,
      desc: 'Kurier ist mit den heißen Speisen zu Ihnen unterwegs',
    },
    {
      status: 'Abgeschlossen',
      label: 'Zugestellt',
      icon: <PackageCheck className="w-5 h-5" />,
      desc: 'Guten Appetit! Vielen Dank für Ihre Bestellung',
    },
  ];

  const getStepIndex = (status?: OrderStatus) => {
    if (!status) return 0;
    if (status === 'Storniert') return -1;
    return steps.findIndex((s) => s.status === status);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08080a] flex items-center justify-center text-brand-gold">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-xs uppercase tracking-widest font-mono">Bestellstatus wird geladen...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#08080a] flex flex-col items-center justify-center p-6 text-center text-gray-400">
        <AlertOctagon className="w-12 h-12 text-brand-red mb-3" />
        <h2 className="text-xl font-bold text-white mb-2">Bestellung nicht gefunden</h2>
        <p className="text-xs max-w-sm mb-6">
          Wir konnten keine Bestellung mit der Nummer <strong>{orderId}</strong> finden.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 bg-brand-gold text-black font-bold text-xs rounded-xl"
        >
          Zur Startseite
        </Link>
      </div>
    );
  }

  const currentStepIdx = getStepIndex(order.status);
  const isCancelled = order.status === 'Storniert';

  return (
    <div className="min-h-screen bg-[#08080a] text-gray-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-gold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Zurück zur Startseite
          </Link>
          <button
            onClick={() => fetchOrder(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-xs text-gray-300 hover:text-white bg-white/5 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-gold' : ''}`} />
            <span>Aktualisieren</span>
          </button>
        </div>

        {/* Order Main Card */}
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-brand-gold font-serif">
                {t('orderNumber')}
              </span>
              <h1 className="font-serif text-3xl font-extrabold text-white tracking-wider">
                #{order.orderNumber}
              </h1>
              <span className="text-xs text-gray-400">
                Aufgegeben am {new Date(order.createdAt).toLocaleDateString('de-DE')} um{' '}
                {new Date(order.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr
              </span>
            </div>

            <div className="flex sm:flex-col items-end justify-between gap-1">
              <span
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm ${
                  isCancelled
                    ? 'bg-red-900/60 text-red-200 border border-red-500'
                    : order.status === 'Abgeschlossen'
                    ? 'bg-emerald-900/60 text-emerald-200 border border-emerald-500'
                    : 'bg-brand-gold/15 text-brand-gold border border-brand-gold/40 animate-pulse'
                }`}
              >
                {order.status}
              </span>
              <span className="text-xs text-gray-400">
                {order.deliveryType === 'delivery' ? 'Lieferung' : 'Selbstabholung'}
              </span>
            </div>
          </div>

          {/* Stepper (Unless cancelled) */}
          {isCancelled ? (
            <div className="p-4 rounded-2xl bg-brand-red/10 border border-brand-red/30 flex items-center gap-3 text-brand-red text-sm">
              <AlertOctagon className="w-6 h-6 flex-shrink-0" />
              <div>
                <strong>Diese Bestellung wurde storniert.</strong>
                <p className="text-xs text-brand-red/80">Bei Fragen kontaktieren Sie bitte unseren Support.</p>
              </div>
            </div>
          ) : (
            <div className="py-4">
              <div className="relative flex justify-between items-start">
                {/* Connecting bar */}
                <div className="absolute top-5 left-6 right-6 h-1 bg-white/10 -z-0">
                  <div
                    className="h-full bg-gradient-to-r from-brand-gold to-brand-red transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, (currentStepIdx / (steps.length - 1)) * 100))}%`,
                    }}
                  />
                </div>

                {steps.map((step, idx) => {
                  const isDone = idx <= currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  return (
                    <div key={step.status} className="flex flex-col items-center text-center z-10 flex-1 px-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isDone
                            ? 'bg-gradient-to-br from-brand-gold to-brand-gold-dark text-black shadow-gold scale-105'
                            : 'bg-[#181820] text-gray-500 border border-white/10'
                        } ${isCurrent ? 'ring-4 ring-brand-gold/30 animate-pulse' : ''}`}
                      >
                        {step.icon}
                      </div>
                      <span
                        className={`text-[11px] font-bold mt-2 hidden sm:block ${
                          isDone ? 'text-white' : 'text-gray-500'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Current status description */}
              <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-xs font-semibold text-brand-gold">
                  {steps[currentStepIdx]?.desc || 'Status wird aktualisiert'}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Geschätzte Restzeit: ca. {order.deliveryType === 'delivery' ? '25-35' : '10-15'} Minuten
                </p>
              </div>
            </div>
          )}

          {/* Customer & Address Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
            <div className="space-y-1">
              <span className="text-gray-400 uppercase tracking-wider text-[10px] font-semibold">
                Kunde & Kontakt
              </span>
              <p className="font-bold text-white text-sm">{order.customer.name}</p>
              <p className="text-gray-300">{order.customer.phone}</p>
              {order.customer.email && <p className="text-gray-400">{order.customer.email}</p>}
            </div>

            <div className="space-y-1">
              <span className="text-gray-400 uppercase tracking-wider text-[10px] font-semibold">
                {order.deliveryType === 'delivery' ? 'Lieferadresse' : 'Abholung im Restaurant'}
              </span>
              {order.deliveryType === 'delivery' ? (
                <>
                  <p className="font-bold text-white text-sm">
                    {order.customer.street} {order.customer.houseNumber}
                  </p>
                  <p className="text-gray-300">
                    {order.customer.zipCode} {order.customer.city}
                  </p>
                  {order.customer.notes && (
                    <p className="text-gray-400 italic text-[11px] mt-1">
                      Hinweis: &quot;{order.customer.notes}&quot;
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="font-bold text-white text-sm">KAIRO FUSION Restaurant</p>
                  <p className="text-gray-300">Friedrichstraße 142, 10117 Berlin</p>
                </>
              )}
            </div>
          </div>

          {/* Ordered Items Table */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <span className="text-gray-400 uppercase tracking-wider text-[10px] font-semibold">
              Bestellte Positionen
            </span>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs bg-black/30 p-2.5 rounded-xl border border-white/5">
                  <div>
                    <span className="font-bold text-white">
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
                  <span className="font-bold text-brand-gold">€{item.itemTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="pt-3 border-t border-white/5 space-y-1.5 text-xs text-gray-300">
              <div className="flex justify-between">
                <span>Zwischensumme</span>
                <span>€{order.subtotal.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Rabatt ({order.couponCode || 'Gutschein'})</span>
                  <span>-€{order.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Liefergebühr</span>
                <span>{order.deliveryFee === 0 ? 'Kostenlos' : `€${order.deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-white pt-2 border-t border-white/10">
                <span>Gesamtbetrag (inkl. MwSt.)</span>
                <span className="font-serif text-brand-gold text-lg">€{order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Restaurant Help Box */}
          <div className="p-4 rounded-2xl bg-brand-gold/10 border border-brand-gold/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-brand-gold" />
              <div>
                <span className="font-semibold text-white">Fragen zu Ihrer Bestellung?</span>
                <p className="text-[11px] text-gray-400">Rufen Sie unsere Filiale direkt an</p>
              </div>
            </div>
            <a
              href="tel:+493098765432"
              className="px-3 py-1.5 bg-brand-gold text-black font-bold rounded-xl hover:bg-brand-gold-light transition-all"
            >
              +49 30 9876 5432
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

