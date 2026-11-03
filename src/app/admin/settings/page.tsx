'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle2, ShieldCheck, Power, Store, Truck } from 'lucide-react';
import { RestaurantSettings } from '@/lib/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      const data = await res.json();
      setSettings(data.settings);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      alert('Speichern fehlgeschlagen');
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
            Betriebs- & Restaurant-Einstellungen
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Öffnungszeiten, Mindestbestellwerte, Liefergebühren und Filialstatus
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 text-green-300 text-xs font-bold rounded-xl border border-green-500/40">
            <CheckCircle2 className="w-4 h-4" />
            <span>Einstellungen erfolgreich gespeichert!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        
        {/* Store Open / Closed Switch */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <Power className={`w-4 h-4 ${settings.isOpen ? 'text-green-400' : 'text-red-400'}`} />
                Online-Bestellstatus
              </span>
              <p className="text-gray-400 text-[11px]">
                {settings.isOpen
                  ? 'Restaurant nimmt aktuell online Bestellungen entgegen'
                  : 'Online-Bestellungen sind vorübergehend pausiert'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSettings({ ...settings, isOpen: !settings.isOpen })}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                settings.isOpen
                  ? 'bg-green-500/20 text-green-300 border border-green-500/40'
                  : 'bg-red-500/20 text-red-300 border border-red-500/40'
              }`}
            >
              {settings.isOpen ? 'ONLINE (Aktiv)' : 'GESCHLOSSEN (Pausiert)'}
            </button>
          </div>
        </div>

        {/* Financial & Delivery Thresholds */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <Truck className="w-4 h-4" />
            Liefer- & Finanzkonditionen
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Mindestbestellwert (€)</label>
              <input
                type="number"
                step="0.01"
                value={settings.minOrderAmount}
                onChange={(e) => setSettings({ ...settings, minOrderAmount: parseFloat(e.target.value) || 0 })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Standard Liefergebühr (€)</label>
              <input
                type="number"
                step="0.01"
                value={settings.deliveryFee}
                onChange={(e) => setSettings({ ...settings, deliveryFee: parseFloat(e.target.value) || 0 })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Kostenlose Lieferung ab (€)</label>
              <input
                type="number"
                step="0.01"
                value={settings.freeDeliveryThreshold}
                onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: parseFloat(e.target.value) || 0 })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="flex gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowDelivery}
                onChange={(e) => setSettings({ ...settings, allowDelivery: e.target.checked })}
                className="w-4 h-4 rounded text-brand-gold"
              />
              <span className="text-gray-300">Lieferdienst aktivieren</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowPickup}
                onChange={(e) => setSettings({ ...settings, allowPickup: e.target.checked })}
                className="w-4 h-4 rounded text-brand-gold"
              />
              <span className="text-gray-300">Selbstabholung aktivieren</span>
            </label>
          </div>
        </div>

        {/* Restaurant Contact & Address */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <Store className="w-4 h-4" />
            Standort & Kontaktdaten
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Restaurant Name</label>
              <input
                type="text"
                value={settings.restaurantName}
                onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Slogan</label>
              <input
                type="text"
                value={settings.slogan}
                onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Telefonnummer</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">E-Mail</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="font-semibold text-gray-300">Straße & Nr.</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">PLZ & Stadt</label>
              <input
                type="text"
                value={`${settings.zipCode} ${settings.city}`}
                onChange={(e) => {
                  const parts = e.target.value.split(' ');
                  setSettings({ ...settings, zipCode: parts[0] || '', city: parts.slice(1).join(' ') || '' });
                }}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Öffnungszeiten</label>
            <input
              type="text"
              value={settings.openingHours}
              onChange={(e) => setSettings({ ...settings, openingHours: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-gradient-to-r from-brand-gold to-brand-gold-light text-black font-bold rounded-xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Einstellungen Speichern</span>
        </button>
      </form>
    </div>
  );
}

