'use client';

import React, { useEffect, useState } from 'react';
import { Plus, TicketPercent, Trash2, Check, X, Pencil } from 'lucide-react';
import { Coupon } from '@/lib/types';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    code: '',
    type: 'percent',
    value: '20',
    minOrder: '30',
    validUntil: '2027-12-31',
    isActive: true,
  });

  const fetchCoupons = async () => {
    try {
      const res = await fetch('/api/coupons', { cache: 'no-store' });
      const data = await res.json();
      setCoupons(data.coupons || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const [isEditing, setIsEditing] = useState(false);

  const openCreate = () => {
    setIsEditing(false);
    setForm({ code: '', type: 'percent', value: '20', minOrder: '30', validUntil: '2027-12-31', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (c: Coupon) => {
    setIsEditing(true);
    setForm({
      code: c.code,
      type: c.type,
      value: String(c.value),
      minOrder: String(c.minOrder),
      validUntil: c.validUntil,
      isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const toggleActive = async (c: Coupon) => {
    await fetch('/api/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...c, isActive: !c.isActive }),
    });
    fetchCoupons();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        fetchCoupons();
        setModalOpen(false);
      }
    } catch {
      alert('Fehler beim Speichern');
    }
  };

  const handleDelete = async (code: string) => {
    if (!confirm(`Gutschein ${code} wirklich löschen?`)) return;
    try {
      const res = await fetch(`/api/coupons?code=${code}`, { method: 'DELETE' });
      if (res.ok) {
        fetchCoupons();
      }
    } catch {
      alert('Löschen fehlgeschlagen');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
            Gutschein- & Kampagnen-Verwaltung
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Erstellen Sie prozentuale oder feste Rabatt-Codes für Ihre Kunden
          </p>
        </div>

        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-gradient-to-r from-brand-gold to-brand-gold-light text-black font-bold text-xs rounded-xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Neuen Gutschein anlegen</span>
        </button>
      </div>

      {/* Coupons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div
            key={c.code}
            className="p-5 rounded-3xl bg-[#121217] border border-white/5 hover:border-brand-gold/30 transition-all space-y-3 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="font-mono text-base font-extrabold text-brand-gold tracking-wider flex items-center gap-1.5">
                <TicketPercent className="w-4 h-4" />
                <span>{c.code}</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  c.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                }`}
              >
                {c.isActive ? 'Aktiv' : 'Pausiert'}
              </span>
            </div>

            <div className="space-y-1 text-xs text-gray-300">
              <div className="text-xl font-serif font-bold text-white">
                {c.type === 'percent' ? `${c.value}% Rabatt` : `€${c.value.toFixed(2)} Rabatt`}
              </div>
              <p className="text-gray-400">
                Mindestbestellwert: <strong>€{c.minOrder.toFixed(2)}</strong>
              </p>
              <p className="text-gray-400">
                Gültig bis: <strong>{c.validUntil}</strong>
              </p>
              <p className="text-[11px] text-brand-gold font-mono">
                Bereits {c.usageCount || 0} Mal eingelöst
              </p>
            </div>

            <div className="pt-3 border-t border-white/5 flex justify-end gap-1">
              <button
                onClick={() => toggleActive(c)}
                className="px-2 py-1 text-[11px] text-gray-300 hover:text-white rounded-lg hover:bg-white/5"
                title={c.isActive ? 'Pausieren' : 'Aktivieren'}
              >
                {c.isActive ? 'Pausieren' : 'Aktivieren'}
              </button>
              <button
                onClick={() => openEdit(c)}
                className="p-1.5 text-gray-400 hover:text-brand-gold rounded-lg hover:bg-white/5"
                title="Gutschein bearbeiten"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(c.code)}
                className="p-1.5 text-gray-400 hover:text-brand-red rounded-lg hover:bg-white/5"
                title="Gutschein löschen"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setModalOpen(false)} className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
          <div className="relative bg-[#111116] border border-white/10 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl z-10">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-serif font-bold text-white text-lg">{isEditing ? 'Gutschein bearbeiten' : 'Neuen Gutscheincode anlegen'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Code (z.B. SOMMER25) *</label>
                <input
                  type="text"
                  required
                  readOnly={isEditing}
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="KALKAN20"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white uppercase focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Rabattart</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  >
                    <option value="percent">Prozentual (%)</option>
                    <option value="fixed">Fester Betrag (€)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Wert *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    placeholder="20"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Mindestbestellwert (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.minOrder}
                    onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                    placeholder="30.00"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Gültig bis</label>
                  <input
                    type="date"
                    value={form.validUntil}
                    onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-white/10 rounded-xl text-gray-400 hover:text-white"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-gold text-black font-bold rounded-xl shadow-gold hover:bg-brand-gold-light"
                >
                  Gutschein Aktivieren
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

