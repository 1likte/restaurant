'use client';

import React, { useEffect, useState, useRef } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  Check,
  X,
  AlertCircle,
  Sparkles,
  Flame,
  Leaf,
  Layers,
  Euro,
  Image as ImageIcon,
  Film,
  Play,
} from 'lucide-react';
import { Product, Category, ProductExtra, ProductOptionGroup } from '@/lib/types';
import { uploadMediaFile } from '@/lib/upload-media';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadPct, setVideoUploadPct] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [form, setForm] = useState({
    name: '',
    nameEn: '',
    nameTr: '',
    description: '',
    descriptionEn: '',
    descriptionTr: '',
    price: '',
    discountPrice: '',
    categoryId: 'burgers',
    image: '',
    videoUrl: '',
    weight: '300g',
    isAvailable: true,
    isFeatured: false,
    tags: [] as string[],
    allergens: [] as string[],
    optionGroups: [] as ProductOptionGroup[],
    extras: [] as ProductExtra[],
  });

  const ALLERGEN_OPTIONS = [
    'Gluten',
    'Fische',
    'Krebstiere',
    'Sojabohnen',
    'Milch',
    'Eier',
    'Sesamsamen',
    'Senf',
    'Schalenfrüchte',
    'Erdnüsse',
    'Sellerie',
    'Weichtiere',
  ];

  const fetchData = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
      ]);
      const dataProd = await resProd.json();
      const dataCat = await resCat.json();
      setProducts(dataProd.products || []);
      setCategories(dataCat.categories || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      name: '',
      nameEn: '',
      nameTr: '',
      description: '',
      descriptionEn: '',
      descriptionTr: '',
      price: '',
      discountPrice: '',
      categoryId: categories[0]?.id || 'burgers',
      image: '',
      videoUrl: '',
      weight: '300g',
      isAvailable: true,
      isFeatured: false,
      tags: [],
      allergens: [],
      optionGroups: [],
      extras: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setForm({
      name: prod.name,
      nameEn: prod.nameEn || '',
      nameTr: prod.nameTr || '',
      description: prod.description,
      descriptionEn: prod.descriptionEn || '',
      descriptionTr: prod.descriptionTr || '',
      price: prod.price.toString(),
      discountPrice: prod.discountPrice ? prod.discountPrice.toString() : '',
      categoryId: prod.categoryId,
      image: prod.image,
      videoUrl: prod.videoUrl || '',
      weight: prod.weight || '',
      isAvailable: prod.isAvailable,
      isFeatured: prod.isFeatured,
      tags: prod.tags || [],
      allergens: prod.allergens || [],
      optionGroups: (prod.optionGroups || []).map((g) => ({
        ...g,
        options: (g.options || []).map((o) => ({ ...o })),
      })),
      extras: (prod.extras || []).map((ex) => ({ ...ex })),
    });
    setModalOpen(true);
  };

  // Direct image upload from PC or phone
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
      } else {
        alert(data.error || 'Upload fehlgeschlagen');
      }
    } catch {
      alert('Upload-Fehler');
    } finally {
      setIsUploading(false);
    }
  };

  // Direct chunked video upload (supports up to 30 MB MP4 / WebM on Vercel!)
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    setVideoUploadPct(0);

    try {
      const res = await uploadMediaFile(file, (pct) => setVideoUploadPct(pct));
      if (res.url) {
        setForm((prev) => ({ ...prev, videoUrl: res.url! }));
      } else {
        alert(res.error || 'Video-Upload fehlgeschlagen');
      }
    } catch {
      alert('Video-Upload-Fehler');
    } finally {
      setIsUploadingVideo(false);
      setVideoUploadPct(0);
      e.target.value = '';
    }
  };

  const handleToggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  const handleToggleAllergen = (all: string) => {
    setForm((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(all)
        ? prev.allergens.filter((a) => a !== all)
        : [...prev.allergens, all],
    }));
  };

  const handleAddOptionGroup = () => {
    setForm((prev) => ({
      ...prev,
      optionGroups: [
        ...prev.optionGroups,
        {
          id: `grp-${Date.now()}`,
          title: 'Neue Auswahl',
          required: true,
          options: [{ id: `opt-${Date.now()}`, name: 'Standard', priceDelta: 0 }],
        },
      ],
    }));
  };

  const handleUpdateGroupTitle = (groupId: string, title: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId ? { ...g, title } : g
      ),
    }));
  };

  const handleRemoveOptionGroup = (groupId: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.filter((g) => g.id !== groupId),
    }));
  };

  const handleAddOptionToGroup = (groupId: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              options: [
                ...g.options,
                { id: `opt-${Date.now()}`, name: '', priceDelta: 0 },
              ],
            }
          : g
      ),
    }));
  };

  const handleUpdateOption = (
    groupId: string,
    optionId: string,
    field: 'name' | 'priceDelta',
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              options: g.options.map((o) =>
                o.id === optionId
                  ? {
                      ...o,
                      [field]:
                        field === 'priceDelta'
                          ? parseFloat(value.replace(',', '.')) || 0
                          : value,
                    }
                  : o
              ),
            }
          : g
      ),
    }));
  };

  const handleRemoveOption = (groupId: string, optionId: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId
          ? { ...g, options: g.options.filter((o) => o.id !== optionId) }
          : g
      ),
    }));
  };

  const handleAddExtra = () => {
    setForm((prev) => ({
      ...prev,
      extras: [...prev.extras, { id: `ext-${Date.now()}`, name: '', price: 1.5 }],
    }));
  };

  const handleUpdateExtra = (id: string, field: 'name' | 'price', value: string) => {
    setForm((prev) => ({
      ...prev,
      extras: prev.extras.map((ex) =>
        ex.id === id
          ? {
              ...ex,
              [field]:
                field === 'price'
                  ? parseFloat(value.replace(',', '.')) || 0
                  : value,
            }
          : ex
      ),
    }));
  };

  const handleRemoveExtra = (id: string) => {
    setForm((prev) => ({
      ...prev,
      extras: prev.extras.filter((e) => e.id !== id),
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (editingProduct) {
        // Update product
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (res.ok) {
          fetchData();
          setModalOpen(false);
        }
      } else {
        // Create product
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (res.ok) {
          fetchData();
          setModalOpen(false);
        }
      }
    } catch {
      alert('Speichern fehlgeschlagen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Möchten Sie dieses Gericht wirklich löschen?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      }
    } catch {
      alert('Löschen fehlgeschlagen');
    }
  };

  const handleToggleActive = async (prod: Product) => {
    try {
      await fetch(`/api/products/${prod.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !prod.isAvailable }),
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
            Produkt- & Speisekarten-Verwaltung
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Verwalten Sie alle Gerichte, Preise, Fotos und Zutaten direkt in der Datenbank
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-gradient-to-r from-brand-gold to-brand-gold-light text-black font-bold text-xs rounded-xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Neues Gericht hinzufügen</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#121217] border border-white/5 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Gericht nach Name oder Zutat durchsuchen..."
            className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-gold"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-48 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-gold"
          >
            <option value="all">Alle Kategorien</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product List Table / Cards */}
      <div className="bg-[#121217] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] tracking-wider bg-black/20">
                <th className="py-3.5 px-4 font-semibold">Foto</th>
                <th className="py-3.5 px-4 font-semibold">Gericht</th>
                <th className="py-3.5 px-4 font-semibold">Kategorie</th>
                <th className="py-3.5 px-4 font-semibold">Preis (€)</th>
                <th className="py-3.5 px-4 font-semibold">Tags</th>
                <th className="py-3.5 px-4 font-semibold">Verfügbar</th>
                <th className="py-3.5 px-4 font-semibold text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4">
                    <div className="relative w-12 h-12">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-12 h-12 rounded-xl object-cover bg-black/40 border border-white/10"
                      />
                      {prod.videoUrl && (
                        <span
                          title="Hat Video"
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-brand-red text-white flex items-center justify-center border border-brand-gold shadow"
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-white text-sm">{prod.name}</div>
                    <div className="text-gray-400 text-[11px] line-clamp-1 max-w-xs">
                      {prod.description}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 rounded-lg bg-white/5 text-gray-300 font-medium text-[10px] uppercase">
                      {prod.categoryId}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-brand-gold">
                    €{prod.price.toFixed(2)}
                    {prod.discountPrice && (
                      <span className="block text-[10px] text-green-400">
                        Aktion: €{prod.discountPrice.toFixed(2)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 max-w-[150px]">
                      {prod.tags.includes('bestseller') && (
                        <span className="px-1.5 py-0.5 rounded bg-brand-gold/20 text-brand-gold text-[9px] font-bold">
                          Top
                        </span>
                      )}
                      {prod.tags.includes('spicy') && (
                        <span className="px-1.5 py-0.5 rounded bg-brand-red/20 text-brand-red-hover text-[9px] font-bold">
                          Spicy
                        </span>
                      )}
                      {prod.tags.includes('vegan') && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">
                          Vegan
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleToggleActive(prod)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                        prod.isAvailable
                          ? 'bg-green-500/20 text-green-300 border border-green-500/40'
                          : 'bg-red-500/20 text-red-300 border border-red-500/40'
                      }`}
                    >
                      {prod.isAvailable ? 'Aktiv' : 'Pausiert'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 text-gray-400 hover:text-brand-gold rounded-lg hover:bg-white/5 transition-colors"
                        title="Bearbeiten"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="p-1.5 text-gray-400 hover:text-brand-red rounded-lg hover:bg-white/5 transition-colors"
                        title="Löschen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create / Edit Product */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative bg-[#111116] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl z-10 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#15151c]">
              <h3 className="font-serif text-lg font-bold text-white">
                {editingProduct ? 'Gericht bearbeiten' : 'Neues Gericht anlegen'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              
              {/* Product Names (DE, EN, TR) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Name (Deutsch) *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Tokyo Wagyu Truffle Burger"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Name (Englisch)</label>
                  <input
                    type="text"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    placeholder="Tokyo Wagyu Truffle Burger"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Name (Türkisch)</label>
                  <input
                    type="text"
                    value={form.nameTr}
                    onChange={(e) => setForm({ ...form, nameTr: e.target.value })}
                    placeholder="Tokyo Wagyu Trüflü Burger"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              {/* Category, Price, Discount Price */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Kategorie *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Regulärer Preis (€) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="18.90"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-300">Aktionspreis (€) (optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                    placeholder="16.90"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              {/* Description (German) */}
              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Beschreibung (Deutsch) *</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Zutaten, Zubereitung, Geschmackserlebnis..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              {/* Image Upload System */}
              <div className="space-y-2 p-4 bg-black/30 border border-white/10 rounded-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-brand-gold" />
                    Produktfoto (Vom Computer hochladen oder URL eingeben)
                  </span>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-3 py-1.5 bg-brand-gold text-black font-bold rounded-xl text-xs hover:bg-brand-gold-light flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Wird hochgeladen...' : 'Vom PC / Handy wählen'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://... oder /uploads/..."
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                  />
                  {form.image && (
                    <img
                      src={form.image}
                      alt="Vorschau"
                      className="w-10 h-10 rounded-lg object-cover border border-white/20"
                    />
                  )}
                </div>
              </div>

              {/* Dish Video Upload / URL */}
              <div className="space-y-2 p-4 bg-black/30 border border-brand-gold/25 rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Film className="w-4 h-4 text-brand-gold" />
                    Yemek Videosu (MP4 / WebM — Full Menu &amp; Signatures Play Butonu)
                  </span>
                  <input
                    type="file"
                    ref={videoInputRef}
                    onChange={handleVideoUpload}
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      disabled={isUploadingVideo}
                      className="px-3 py-1.5 bg-brand-gold/20 hover:bg-brand-gold/30 border border-brand-gold/50 text-brand-gold font-bold rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {isUploadingVideo
                          ? `Yükleniyor %${videoUploadPct}...`
                          : 'Video Yükle'}
                      </span>
                    </button>
                    {form.videoUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, videoUrl: '' })}
                        className="px-2.5 py-1.5 rounded-xl bg-red-500/15 text-red-300 hover:bg-red-500/25 text-xs"
                      >
                        Kaldır
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://...mp4 veya /videos/... veya yukarıdan MP4 yükleyin"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
                />
                {form.videoUrl && (
                  <video
                    src={form.videoUrl}
                    muted
                    playsInline
                    controls
                    className="w-full max-h-36 rounded-xl bg-black border border-white/10 object-cover"
                  />
                )}
              </div>

              {/* Tags & Badges */}
              <div className="space-y-2">
                <span className="font-semibold text-gray-300 block">Etiketten / Auszeichnungen</span>
                <div className="flex flex-wrap gap-2">
                  {['bestseller', 'spicy', 'vegan', 'chef-choice'].map((tag) => {
                    const isChecked = form.tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold capitalize transition-all ${
                          isChecked
                            ? 'bg-brand-gold text-black border-brand-gold shadow-sm'
                            : 'bg-black/30 border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Allergens Selection */}
              <div className="space-y-2">
                <span className="font-semibold text-gray-300 block">
                  Allergene (Pflichtangabe nach EU-Recht)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ALLERGEN_OPTIONS.map((allergen) => {
                    const isChecked = form.allergens.includes(allergen);
                    return (
                      <button
                        key={allergen}
                        type="button"
                        onClick={() => handleToggleAllergen(allergen)}
                        className={`p-2 rounded-xl border text-left flex items-center justify-between text-[11px] transition-all ${
                          isChecked
                            ? 'bg-brand-red/15 border-brand-red text-white'
                            : 'bg-black/30 border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        <span>{allergen}</span>
                        {isChecked && <Check className="w-3 h-3 text-brand-red" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Option Groups (e.g. Fleisch-Portion, Bun-Auswahl) */}
              <div className="space-y-3 p-4 bg-black/30 border border-white/10 rounded-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    Optionsgruppen / Auswahl ({form.optionGroups.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddOptionGroup}
                    className="text-xs text-brand-gold hover:underline font-bold"
                  >
                    + Gruppe hinzufügen
                  </button>
                </div>

                {form.optionGroups.length === 0 ? (
                  <p className="text-[11px] text-gray-500">
                    Keine Auswahl-Gruppen (z. B. Fleisch-Portion, Bun-Auswahl).
                  </p>
                ) : (
                  <div className="space-y-3">
                    {form.optionGroups.map((group) => (
                      <div
                        key={group.id}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={group.title}
                            onChange={(e) => handleUpdateGroupTitle(group.id, e.target.value)}
                            placeholder="Gruppentitel (z. B. Fleisch-Portion)"
                            className="flex-1 bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-gold focus:outline-none focus:border-brand-gold"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddOptionToGroup(group.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-brand-gold/15 hover:bg-brand-gold/25 text-brand-gold text-[11px] font-semibold"
                          >
                            + Option
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveOptionGroup(group.id)}
                            className="px-2 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-[11px]"
                          >
                            Gruppe löschen
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {group.options.map((opt) => (
                            <div key={opt.id} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={opt.name}
                                onChange={(e) =>
                                  handleUpdateOption(group.id, opt.id, 'name', e.target.value)
                                }
                                placeholder="Option (z. B. Single Beef 180g)"
                                className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                              />
                              <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1.5 w-24">
                                <span className="text-[11px] text-gray-400">+€</span>
                                <input
                                  type="number"
                                  step="0.10"
                                  min="0"
                                  value={opt.priceDelta}
                                  onChange={(e) =>
                                    handleUpdateOption(
                                      group.id,
                                      opt.id,
                                      'priceDelta',
                                      e.target.value
                                    )
                                  }
                                  className="w-full bg-transparent text-xs text-white outline-none"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveOption(group.id, opt.id)}
                                className="p-1.5 text-gray-400 hover:text-brand-red"
                                title="Option löschen"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Extras & Toppings */}
              <div className="space-y-2 p-4 bg-black/30 border border-white/10 rounded-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    Zusatzoptionen & Dips ({form.extras.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddExtra}
                    className="text-xs text-brand-gold hover:underline font-bold"
                  >
                    + Extra hinzufügen
                  </button>
                </div>
                <div className="space-y-1.5">
                  {form.extras.map((extra) => (
                    <div
                      key={extra.id}
                      className="flex items-center gap-2 bg-white/5 p-2 rounded-lg text-xs"
                    >
                      <input
                        type="text"
                        value={extra.name}
                        onChange={(e) => handleUpdateExtra(extra.id, 'name', e.target.value)}
                        placeholder="Extra Name (z. B. Trüffel Mayo Dip)"
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-gold"
                      />
                      <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1.5 w-24">
                        <span className="text-[11px] text-gray-400">+€</span>
                        <input
                          type="number"
                          step="0.10"
                          min="0"
                          value={extra.price}
                          onChange={(e) => handleUpdateExtra(extra.id, 'price', e.target.value)}
                          className="w-full bg-transparent text-xs text-white outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExtra(extra.id)}
                        className="text-brand-red hover:underline shrink-0"
                      >
                        Löschen
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:text-white"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-gradient-to-r from-brand-gold to-brand-gold-light text-black font-bold rounded-xl shadow-gold hover:brightness-110 active:scale-95 transition-all"
                >
                  {isSaving ? 'Speichern...' : 'Gericht Speichern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

