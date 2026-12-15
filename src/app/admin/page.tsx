'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  Euro,
  ArrowUpRight,
  Utensils,
  CheckCircle2,
  AlertCircle,
  Truck,
  RotateCw,
  Eye,
} from 'lucide-react';
import { Order, Product } from '@/lib/types';

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [resOrders, resProducts] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/products'),
      ]);
      const dataOrders = await resOrders.json();
      const dataProducts = await resProducts.json();

      setOrders(dataOrders.orders || []);
      setProducts(dataProducts.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Compute live metrics
  const totalOrdersCount = orders.length;
  const totalRevenue = orders.reduce((sum, o) => (o.status !== 'Storniert' ? sum + o.total : sum), 0);
  const pendingOrders = orders.filter((o) => ['Neue Bestellung', 'In Zubereitung'].includes(o.status));
  const completedOrders = orders.filter((o) => o.status === 'Abgeschlossen');

  // Today's orders
  const today = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter((o) => o.createdAt.startsWith(today));
  const todayRevenue = todayOrders.reduce((sum, o) => (o.status !== 'Storniert' ? sum + o.total : sum), 0);

  // Status counters
  const statusCounts = {
    'Neue Bestellung': orders.filter((o) => o.status === 'Neue Bestellung').length,
    'In Zubereitung': orders.filter((o) => o.status === 'In Zubereitung').length,
    'Unterwegs': orders.filter((o) => o.status === 'Unterwegs').length,
    'Abgeschlossen': orders.filter((o) => o.status === 'Abgeschlossen').length,
  };

  const handleQuickStatusChange = async (orderId: string, nextStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Welcome & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
            Dashboard Übersicht
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Echtzeit-Statistiken für Kalkan Restaurant Berlin
          </p>
        </div>

        <div className="flex items-center gap-3">
          {pendingOrders.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-red/20 border border-brand-red text-brand-red-hover text-xs font-bold animate-pulse">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              {pendingOrders.length} offene Bestellung(en)!
            </div>
          )}

          <button
            onClick={fetchData}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs text-gray-300 transition-colors border border-white/5"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Aktualisieren</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Revenue */}
        <div className="p-5 rounded-3xl bg-[#13131a] border border-white/5 hover:border-brand-gold/30 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Gesamt-Umsatz
            </span>
            <div className="w-9 h-9 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center">
              <Euro className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-bold text-white">
              €{totalRevenue.toFixed(2)}
            </div>
            <div className="text-[11px] text-green-400 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              <span>Inklusive 19% MwSt.</span>
            </div>
          </div>
        </div>

        {/* Today's Sales */}
        <div className="p-5 rounded-3xl bg-[#13131a] border border-white/5 hover:border-brand-gold/30 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Heutiger Umsatz
            </span>
            <div className="w-9 h-9 rounded-xl bg-green-500/15 text-green-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-bold text-white">
              €{todayRevenue.toFixed(2)}
            </div>
            <div className="text-[11px] text-gray-400 mt-1">
              {todayOrders.length} Bestellung(en) heute
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="p-5 rounded-3xl bg-[#13131a] border border-white/5 hover:border-brand-gold/30 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Bestellungen
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-bold text-white">
              {totalOrdersCount}
            </div>
            <div className="text-[11px] text-gray-400 mt-1">
              {completedOrders.length} erfolgreich geliefert
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="p-5 rounded-3xl bg-[#13131a] border border-white/5 hover:border-brand-gold/30 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Aktive Speisekarte
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-bold text-white">
              {products.length} Gerichte
            </div>
            <div className="text-[11px] text-brand-gold mt-1">
              {products.filter((p) => p.isAvailable).length} sofort bestellbar
            </div>
          </div>
        </div>
      </div>

      {/* Status Pipeline Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
          <span className="text-[11px] text-amber-300 uppercase font-semibold">Neu eingegangen</span>
          <div className="font-serif text-2xl font-bold text-white mt-1">
            {statusCounts['Neue Bestellung']}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-center">
          <span className="text-[11px] text-blue-300 uppercase font-semibold">In Zubereitung</span>
          <div className="font-serif text-2xl font-bold text-white mt-1">
            {statusCounts['In Zubereitung']}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-center">
          <span className="text-[11px] text-purple-300 uppercase font-semibold">Unterwegs</span>
          <div className="font-serif text-2xl font-bold text-white mt-1">
            {statusCounts['Unterwegs']}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <span className="text-[11px] text-emerald-300 uppercase font-semibold">Abgeschlossen</span>
          <div className="font-serif text-2xl font-bold text-white mt-1">
            {statusCounts['Abgeschlossen']}
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="p-6 rounded-3xl bg-[#121217] border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-white">Letzte Bestellungen</h2>
            <p className="text-xs text-gray-400">Klicken Sie zum Ändern des Status oder Drucken des Bons</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs text-brand-gold hover:underline flex items-center gap-1"
          >
            Alle anzeigen <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Bestell-Nr.</th>
                <th className="pb-3 font-semibold">Kunde</th>
                <th className="pb-3 font-semibold">Artikel</th>
                <th className="pb-3 font-semibold">Betrag</th>
                <th className="pb-3 font-semibold">Zahlung</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 font-mono font-bold text-brand-gold">
                    #{order.orderNumber}
                  </td>
                  <td className="py-3">
                    <div className="font-semibold text-white">{order.customer.name}</div>
                    <div className="text-[10px] text-gray-400">{order.customer.phone}</div>
                  </td>
                  <td className="py-3 text-gray-300 max-w-xs truncate">
                    {order.items.map((i) => `${i.quantity}x ${i.product.name}`).join(', ')}
                  </td>
                  <td className="py-3 font-bold text-white">€{order.total.toFixed(2)}</td>
                  <td className="py-3 uppercase text-[10px] text-gray-400">
                    {order.paymentMethod} ({order.paymentStatus})
                  </td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        order.status === 'Neue Bestellung'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                          : order.status === 'In Zubereitung'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : order.status === 'Unterwegs'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : order.status === 'Abgeschlossen'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {order.status === 'Neue Bestellung' && (
                        <button
                          onClick={() => handleQuickStatusChange(order.id, 'In Zubereitung')}
                          className="px-2.5 py-1 bg-brand-gold text-black font-bold rounded-lg text-[10px] hover:bg-brand-gold-light"
                        >
                          Küche starten
                        </button>
                      )}
                      {order.status === 'In Zubereitung' && (
                        <button
                          onClick={() => handleQuickStatusChange(order.id, 'Unterwegs')}
                          className="px-2.5 py-1 bg-purple-600 text-white font-bold rounded-lg text-[10px] hover:bg-purple-500"
                        >
                          Kurier los
                        </button>
                      )}
                      {order.status === 'Unterwegs' && (
                        <button
                          onClick={() => handleQuickStatusChange(order.id, 'Abgeschlossen')}
                          className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded-lg text-[10px] hover:bg-emerald-500"
                        >
                          Zugestellt
                        </button>
                      )}
                      <Link
                        href={`/admin/orders?highlight=${order.id}`}
                        className="p-1 text-gray-400 hover:text-white"
                        title="Bon drucken & Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

