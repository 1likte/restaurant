'use client';

import React, { useEffect, useState } from 'react';
import {
  Printer,
  Search,
  Filter,
  CheckCircle,
  Clock,
  ChefHat,
  Truck,
  RotateCw,
  X,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { Order, OrderStatus } from '@/lib/types';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Möchten Sie diese Bestellung wirklich archivieren/löschen?')) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchOrders();
        setSelectedOrder(null);
      }
    } catch {
      alert('Fehler beim Löschen');
    }
  };

  // Kitchen Thermal Receipt Print Trigger
  const handlePrintReceipt = () => {
    window.print();
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.phone.includes(search);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
            Bestellungs-Management & Küchen-Monitor
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Live-Bestellungen verfolgen, Status anpassen und Mutfak-Bons drucken
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs text-gray-300 transition-colors border border-white/5 self-start sm:self-auto"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Aktualisieren</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#121217] border border-white/5 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Bestellnummer (#KF-...), Kunde oder Telefon suchen..."
            className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-gold"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-56 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-gold"
          >
            <option value="all">Alle Status</option>
            <option value="Neue Bestellung">Neue Bestellung</option>
            <option value="Bestätigt">Bestätigt</option>
            <option value="In Zubereitung">In Zubereitung</option>
            <option value="Unterwegs">Unterwegs</option>
            <option value="Abgeschlossen">Abgeschlossen</option>
            <option value="Storniert">Storniert</option>
          </select>
        </div>
      </div>

      {/* Orders Grid / Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Orders Table List (7 Cols) */}
        <div className="lg:col-span-7 bg-[#121217] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] tracking-wider bg-black/20">
                  <th className="py-3 px-4 font-semibold">Bestell-Nr.</th>
                  <th className="py-3 px-4 font-semibold">Kunde</th>
                  <th className="py-3 px-4 font-semibold">Betrag</th>
                  <th className="py-3 px-4 font-semibold">Typ</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredOrders.map((ord) => {
                  const isSelected = selectedOrder?.id === ord.id;
                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-brand-gold/15' : 'hover:bg-white/5'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-brand-gold">
                        #{ord.orderNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{ord.customer.name}</div>
                        <div className="text-[10px] text-gray-400">{ord.customer.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">€{ord.total.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-gray-300">
                        {ord.deliveryType === 'delivery' ? 'Lieferung' : 'Abholung'}
                      </td>
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        {ord.status === 'Neue Bestellung' || ord.status === 'Bestätigt' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(ord.id, 'In Zubereitung')}
                            title="Klicken um Mutfak / Zubereitung zu starten"
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.85)] border border-red-400 flex items-center gap-1.5 transition-all hover:scale-102"
                          >
                            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                            <span>🔴 Neu (Mutfak Başlat)</span>
                          </button>
                        ) : ord.status === 'In Zubereitung' || ord.status === 'Unterwegs' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(ord.id, 'Abgeschlossen')}
                            title="Klicken um als geliefert / abgeschlossen zu markieren"
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.6)] border border-emerald-400 flex items-center gap-1.5 transition-all hover:scale-102"
                          >
                            <span>🟢 Mutfakta (Teslim Et)</span>
                          </button>
                        ) : ord.status === 'Abgeschlossen' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(ord.id, 'In Zubereitung')}
                            title="Status zurücksetzen"
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-700/80 hover:bg-zinc-700 text-gray-300 border border-zinc-600 flex items-center gap-1.5 transition-all"
                          >
                            <span>⚪ Geliefert (Teslim Edildi)</span>
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-red-950/40 text-red-400 border border-red-900/40">
                            {ord.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Order Details & Kitchen Slip (5 Cols) */}
        <div className="lg:col-span-5">
          {selectedOrder ? (
            <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-6 sticky top-28 shadow-2xl">
              
              {/* Header Action */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-brand-gold font-serif">
                    Bestelldetails
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    #{selectedOrder.orderNumber}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintReceipt}
                    className="p-2 bg-brand-gold text-black rounded-xl hover:bg-brand-gold-light transition-all shadow-gold"
                    title="Mutfak / Küchenbon drucken"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteOrder(selectedOrder.id)}
                    className="p-2 bg-brand-red/20 text-brand-red rounded-xl hover:bg-brand-red/30 transition-all"
                    title="Bestellung löschen"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Status Action Buttons (Red Pulse -> Green Kitchen -> Gray Delivered) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400">Schnell-Status ändern:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, 'Neue Bestellung')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                      selectedOrder.status === 'Neue Bestellung'
                        ? 'bg-red-600 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.8)] border border-red-400'
                        : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-red-400" />
                    <span>🔴 Neu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, 'In Zubereitung')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                      selectedOrder.status === 'In Zubereitung'
                        ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.7)] border border-emerald-400'
                        : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>🟢 Mutfak</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, 'Abgeschlossen')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                      selectedOrder.status === 'Abgeschlossen'
                        ? 'bg-zinc-700 text-white border border-zinc-500'
                        : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-gray-400" />
                    <span>⚪ Teslim</span>
                  </button>
                </div>
              </div>

              {/* Status Selector Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Manueller Status:</label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                  className="w-full bg-black/40 border border-brand-gold/40 rounded-xl p-2.5 text-xs text-brand-gold font-bold focus:outline-none"
                >
                  <option value="Neue Bestellung">Neue Bestellung</option>
                  <option value="Bestätigt">Bestätigt</option>
                  <option value="In Zubereitung">In Zubereitung</option>
                  <option value="Unterwegs">Unterwegs</option>
                  <option value="Abgeschlossen">Abgeschlossen</option>
                  <option value="Storniert">Storniert</option>
                </select>
              </div>

              {/* Customer Info */}
              <div className="p-3.5 bg-black/30 rounded-2xl border border-white/5 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-white">
                  <span>{selectedOrder.customer.name}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-3.5 h-3.5 text-brand-gold" />
                  <a href={`tel:${selectedOrder.customer.phone}`} className="hover:underline text-gray-200">
                    {selectedOrder.customer.phone}
                  </a>
                </div>
                {selectedOrder.deliveryType === 'delivery' && (
                  <div className="flex items-start gap-2 text-gray-400">
                    <MapPin className="w-3.5 h-3.5 text-brand-gold flex-shrink-0 mt-0.5" />
                    <span>
                      {selectedOrder.customer.street} {selectedOrder.customer.houseNumber},{' '}
                      {selectedOrder.customer.zipCode} {selectedOrder.customer.city}
                    </span>
                  </div>
                )}
                {selectedOrder.customer.notes && (
                  <div className="text-[11px] italic text-brand-gold bg-brand-gold/5 p-2 rounded-lg">
                    Hinweis: &quot;{selectedOrder.customer.notes}&quot;
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Gerichte ({selectedOrder.items.length})
                </span>
                <div className="max-h-52 overflow-y-auto space-y-2 pr-1 text-xs">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-white/5 rounded-xl border border-white/5 flex justify-between items-start"
                    >
                      <div>
                        <div className="font-bold text-white">
                          {item.quantity}x {item.product.name}
                        </div>
                        {item.selectedOptions.length > 0 && (
                          <div className="text-[10px] text-gray-400">
                            {item.selectedOptions.map((o) => o.optionName).join(', ')}
                          </div>
                        )}
                        {item.selectedExtras.length > 0 && (
                          <div className="text-[10px] text-brand-gold">
                            + {item.selectedExtras.map((e) => e.name).join(', ')}
                          </div>
                        )}
                        {item.notes && (
                          <div className="text-[10px] italic text-gray-400">&quot;{item.notes}&quot;</div>
                        )}
                      </div>
                      <span className="font-mono font-bold text-gray-200">
                        €{item.itemTotal.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary Totals */}
              <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs text-gray-300">
                <div className="flex justify-between">
                  <span>Zwischensumme</span>
                  <span>€{selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Rabatt ({selectedOrder.couponCode})</span>
                    <span>-€{selectedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Liefergebühr</span>
                  <span>€{selectedOrder.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-white pt-2 border-t border-white/10">
                  <span>Gesamtbetrag</span>
                  <span className="font-serif text-brand-gold text-lg">
                    €{selectedOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-[#121217] border border-white/5 text-center text-gray-500">
              Wählen Sie eine Bestellung aus der Liste aus, um Details anzuzeigen oder den Bon zu drucken.
            </div>
          )}
        </div>
      </div>

      {/* --- PRINTABLE KITCHEN SLIP / MUTFAK BONU (CSS PRINT ONLY) --- */}
      {selectedOrder && (
        <div className="hidden print:block text-black bg-white p-6 font-mono text-sm max-w-[80mm] mx-auto">
          <div className="text-center pb-2 border-b-2 border-black border-dashed">
            <h1 className="text-xl font-bold tracking-wider">Kalkan Restaurant</h1>
            <p className="text-xs">Friedrichstr. 142, 10117 Berlin</p>
            <p className="text-xs">Tel: +49 30 9876 5432</p>
            <h2 className="text-lg font-extrabold mt-2">KÜCHEN-BON #{selectedOrder.orderNumber}</h2>
            <p className="text-xs">
              {new Date(selectedOrder.createdAt).toLocaleString('de-DE')}
            </p>
            <p className="text-sm font-bold uppercase mt-1">
              *** {selectedOrder.deliveryType === 'delivery' ? 'LIEFERUNG' : 'SELBSTABHOLUNG'} ***
            </p>
          </div>

          {/* Customer */}
          <div className="py-2 border-b border-black border-dashed text-xs space-y-1">
            <p><strong>Kunde:</strong> {selectedOrder.customer.name}</p>
            <p><strong>Tel:</strong> {selectedOrder.customer.phone}</p>
            {selectedOrder.deliveryType === 'delivery' && (
              <p>
                <strong>Adresse:</strong> {selectedOrder.customer.street} {selectedOrder.customer.houseNumber},{' '}
                {selectedOrder.customer.zipCode} {selectedOrder.customer.city}
              </p>
            )}
            {selectedOrder.customer.notes && (
              <p className="font-bold underline">HINWEIS: {selectedOrder.customer.notes}</p>
            )}
          </div>

          {/* Items */}
          <div className="py-3 border-b-2 border-black border-dashed space-y-2">
            {selectedOrder.items.map((item, idx) => (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between font-bold">
                  <span>{item.quantity}x {item.product.name}</span>
                  <span>€{item.itemTotal.toFixed(2)}</span>
                </div>
                {item.selectedOptions.map((o) => (
                  <div key={o.optionId} className="text-xs pl-3">-- {o.optionName}</div>
                ))}
                {item.selectedExtras.map((e) => (
                  <div key={e.id} className="text-xs pl-3">+ {e.name}</div>
                ))}
                {item.notes && <div className="text-xs italic pl-3">Extrawunsch: {item.notes}</div>}
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="py-2 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Zwischensumme:</span>
              <span>€{selectedOrder.subtotal.toFixed(2)}</span>
            </div>
            {selectedOrder.discount > 0 && (
              <div className="flex justify-between">
                <span>Rabatt ({selectedOrder.couponCode}):</span>
                <span>-€{selectedOrder.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Liefergebühr:</span>
              <span>€{selectedOrder.deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-base pt-1 border-t border-black">
              <span>GESAMT (inkl. MwSt):</span>
              <span>€{selectedOrder.total.toFixed(2)}</span>
            </div>
            <div className="pt-2 text-[10px] text-center">
              Zahlungsart: {selectedOrder.paymentMethod.toUpperCase()} ({selectedOrder.paymentStatus})
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

