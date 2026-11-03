'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Layers, Check, X, ArrowUpDown } from 'lucide-react';
import { Category } from '@/lib/types';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [form, setForm] = useState({
    id: '',
    name: '',
    nameEn: '',
    nameTr: '',
    slug: '',
    isActive: true,
  });

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories', { cache: 'no-store' });
      const data = await res.json();
      setCategories(data.categories || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm({
      id: `cat-${Date.now()}`,
      name: '',
      nameEn: '',
      nameTr: '',
      slug: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setForm({
      id: cat.id,
      name: cat.name,
      nameEn: cat.nameEn || '',
      nameTr: cat.nameTr || '',
      slug: cat.slug,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editingCategory ? 'PUT' : 'POST';
      const res = await fetch('/api/categories', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        fetchCategories();
        setModalOpen(false);
      }
    } catch {
      alert('Fehler beim Speichern der Kategorie');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Kategorie wirklich löschen?')) return;
    try {
      const res = await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchCategories();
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
            Kategorie-Verwaltung
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Erstellen und strukturieren Sie die Speisekarten-Abteilungen
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-gradient-to-r from-brand-gold to-brand-gold-light text-black font-bold text-xs rounded-xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Neue Kategorie</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="p-5 rounded-3xl bg-[#121217] border border-white/5 hover:border-brand-gold/30 transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-brand-gold font-bold">#{idx + 1}</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  cat.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                }`}
              >
                {cat.isActive ? 'Aktiv' : 'Inaktiv'}
              </span>
            </div>

            <div>
              <h3 className="font-serif text-lg font-bold text-white">{cat.name}</h3>
              <p className="text-[11px] text-gray-400">
                TR: {cat.nameTr || '-'} | EN: {cat.nameEn || '-'}
              </p>
              <div className="text-[10px] text-gray-500 font-mono mt-1">Slug: {cat.slug}</div>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-end gap-2">
              <button
                onClick={() => openEditModal(cat)}
                className="p-1.5 text-gray-400 hover:text-brand-gold rounded-lg hover:bg-white/5"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                className="p-1.5 text-gray-400 hover:text-brand-red rounded-lg hover:bg-white/5"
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
              <h3 className="font-serif font-bold text-white text-lg">
                {editingCategory ? 'Kategorie bearbeiten' : 'Kategorie anlegen'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Name (Deutsch) *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Gourmet Burgers"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Name (Englisch)</label>
                <input
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  placeholder="Gourmet Burgers"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Name (Türkisch)</label>
                <input
                  type="text"
                  value={form.nameTr}
                  onChange={(e) => setForm({ ...form, nameTr: e.target.value })}
                  placeholder="Gurme Burgerler"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="burgers"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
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
                  Speichern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

