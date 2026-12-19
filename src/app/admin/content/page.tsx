'use client';

import React, { useEffect, useState } from 'react';
import {
  Save,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  UtensilsCrossed,
  Layers,
  Globe,
  Megaphone,
  X,
  Search,
  Check,
  Film,
} from 'lucide-react';
import {
  SiteContent,
  SignatureDishConfig,
  Product,
  SiteSectionsConfig,
} from '@/lib/types';
import { SIGNATURE_DISHES } from '@/lib/kalkan-plates';
import KalkanPlateVisual from '@/components/KalkanPlateVisual';
import { uploadMediaFile } from '@/lib/upload-media';

async function uploadFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string | null> {
  const res = await uploadMediaFile(file, onProgress);
  if (res.error || !res.url) {
    alert(res.error || 'Yükleme başarısız oldu');
    return null;
  }
  return res.url;
}

const DEFAULT_SECTIONS: Required<SiteSectionsConfig> = {
  loader: true,
  tour: true,
  assembly: true,
  signatures: true,
  fullMenu: true,
  rollBuilder: true,
  finale: true,
};

export default function AdminContentPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Active dish list tab: 'hero' (Hero Conveyor) vs 'signatures' (Horizontal Signatures section)
  const [activeListTab, setActiveListTab] = useState<'hero' | 'signatures'>('hero');

  // Menu picker modal state: 'add' appends a new dish from menu; number replaces dish at index
  const [pickerMode, setPickerMode] = useState<'add' | number | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [uploadingVideoIdx, setUploadingVideoIdx] = useState<number | null>(null);
  const [videoUploadPct, setVideoUploadPct] = useState<number>(0);

  const listField: 'signatureDishes' | 'horizontalDishes' =
    activeListTab === 'hero' ? 'signatureDishes' : 'horizontalDishes';

  const PALETTES: [string, string, string][] = [
    ['#C84C32', '#FF9671', '#FFE2CE'],
    ['#480C19', '#A5223D', '#F0A4AE'],
    ['#183D27', '#72994D', '#D9E9B8'],
    ['#99501D', '#E9A43C', '#FFE5AD'],
    ['#121212', '#38343C', '#D8CEE0'],
    ['#721D22', '#C5A46D', '#F5E9D5'],
  ];

  const productToSignatureDish = (prod: Product, paletteIdx: number): SignatureDishConfig => ({
    id: `menu-sig-${prod.id}-${Date.now()}`,
    name: prod.name,
    jp: prod.categoryId.toUpperCase(),
    description: prod.description,
    ingredients:
      prod.allergens && prod.allergens.length > 0
        ? prod.allergens.slice(0, 4)
        : ['Chef Special', 'Freshly Prepared'],
    colors: PALETTES[paletteIdx % PALETTES.length],
    price: prod.discountPrice ?? prod.price,
    profile: { umami: 92, freshness: 94, richness: 86 },
    calories: prod.weight || 'Signature',
    pieces: prod.weight || '1 portion',
    image: prod.image,
    videoUrl: prod.videoUrl || '',
  });

  const addProductFromMenu = (prod: Product) => {
    if (dishes.length >= 10) {
      alert('En fazla 10 tabak sergileyebilirsiniz.');
      return;
    }
    const newDish = productToSignatureDish(prod, dishes.length);
    setContent((prev) => {
      if (!prev) return prev;
      const currentList = prev[listField] || SIGNATURE_DISHES;
      return { ...prev, [listField]: [...currentList, newDish] };
    });
  };

  const populateFromMenu = () => {
    if (products.length < 2) {
      alert('Menüde yeterli ürün bulunamadı.');
      return;
    }
    const chosen = products.filter((p) => p.isAvailable).slice(0, 6);
    const mapped = chosen.map((p, i) => productToSignatureDish(p, i));
    setContent((prev) => (prev ? { ...prev, [listField]: mapped } : prev));
  };

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [resC, resP] = await Promise.all([
          fetch('/api/content', { cache: 'no-store' }),
          fetch('/api/products', { cache: 'no-store' }),
        ]);
        const [dataC, dataP] = await Promise.all([resC.json(), resP.json()]);
        const loaded: SiteContent = dataC.content || {};
        setContent({
          ...loaded,
          brandName: loaded.brandName || 'KALKAN RESTAURANT',
          brandTagline: loaded.brandTagline || 'Every Bite. A Different World.',
          brandSubtitle: loaded.brandSubtitle || 'The Art of Japanese Cuisine',
          assemblyTitle: loaded.assemblyTitle || 'PRECISION IN EVERY LAYER',
          fullMenuTitle: loaded.fullMenuTitle || 'Full Menu',
          rollBuilderTitle: loaded.rollBuilderTitle || 'Build Your Own Sushi Roll',
          finaleTitle:
            loaded.finaleTitle || 'SIX SIGNATURES. ONE EXTRAORDINARY EXPERIENCE.',
          sections: { ...DEFAULT_SECTIONS, ...(loaded.sections || {}) },
          signatureDishes:
            loaded.signatureDishes && loaded.signatureDishes.length >= 2
              ? loaded.signatureDishes
              : structuredClone(SIGNATURE_DISHES),
          horizontalDishes:
            loaded.horizontalDishes && loaded.horizontalDishes.length >= 2
              ? loaded.horizontalDishes
              : loaded.signatureDishes && loaded.signatureDishes.length >= 2
                ? structuredClone(loaded.signatureDishes)
                : structuredClone(SIGNATURE_DISHES),
        });
        setProducts(dataP.products || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const heroDishes = content?.signatureDishes || SIGNATURE_DISHES;
  const horizontalDishesList = content?.horizontalDishes || heroDishes;
  const dishes = activeListTab === 'hero' ? heroDishes : horizontalDishesList;
  const sections = { ...DEFAULT_SECTIONS, ...(content?.sections || {}) };

  const updateDish = (index: number, patch: Partial<SignatureDishConfig>) => {
    setContent((prev) => {
      if (!prev) return prev;
      const currentList = prev[listField] || SIGNATURE_DISHES;
      const next = [...currentList];
      next[index] = { ...next[index], ...patch };
      return { ...prev, [listField]: next };
    });
  };

  const moveDish = (index: number, dir: -1 | 1) => {
    setContent((prev) => {
      if (!prev) return prev;
      const currentList = prev[listField] || SIGNATURE_DISHES;
      const next = [...currentList];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, [listField]: next };
    });
  };

  const removeDish = (index: number) => {
    if (dishes.length <= 2) {
      alert('Bu bölüm için en az 2 tabak gereklidir.');
      return;
    }
    setContent((prev) => {
      if (!prev) return prev;
      const currentList = prev[listField] || SIGNATURE_DISHES;
      const next = [...currentList];
      next.splice(index, 1);
      return { ...prev, [listField]: next };
    });
  };

  const addDish = () => {
    if (dishes.length >= 10) {
      alert('En fazla 10 tabak ekleyebilirsiniz.');
      return;
    }
    const fresh: SignatureDishConfig = {
      id: `kalkan-${activeListTab}-${Date.now()}`,
      name: 'Yeni İmza Tabak',
      jp: '特選',
      description: 'Şefimizin özel seçimi.',
      ingredients: ['Somon', 'Pirinç', 'Susam'],
      colors: ['#721D22', '#C5A46D', '#FFF1DC'],
      price: 18.9,
      profile: { umami: 90, freshness: 92, richness: 85 },
      calories: '320 kcal',
      pieces: '8 pcs',
      image: '',
    };
    setContent((prev) => {
      if (!prev) return prev;
      const currentList = prev[listField] || SIGNATURE_DISHES;
      return { ...prev, [listField]: [...currentList, fresh] };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    setSaving(true);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3500);
      } else {
        alert('Kaydetme sırasında hata oluştu.');
      }
    } catch {
      alert('Kaydetme başarısız oldu.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !content) {
    return (
      <div className="flex items-center justify-center min-h-[320px]">
        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const filteredPickerProducts = products.filter((p) => {
    const q = pickerSearch.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-6xl pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 bg-[#0b0b0f]/90 backdrop-blur-xl py-3 border-b border-white/10">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
            Site Yönetimi &amp; İmza Tabakları
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Ana sayfadaki dönen tabak görsellerini menüden seçin, tüm başlıkları ve bölümleri tek yerden yönetin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedSuccess && (
            <div className="flex items-center gap-1.5 px-3 py-2 bg-green-500/20 text-green-300 text-xs font-bold rounded-xl border border-green-500/40">
              <CheckCircle2 className="w-4 h-4" />
              <span>Canlı siteye kaydedildi!</span>
            </div>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gold hover:bg-yellow-500 text-black font-bold text-xs uppercase tracking-wider shadow-lg transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Kaydediliyor…' : 'Kaydet ve Yayınla'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8 text-xs">
        {/* 1. KONVEYÖR & SIGNATURES BAĞIMSIZ TABAK YÖNETİMİ */}
        <section className="p-6 bg-[#121217] border border-brand-gold/25 rounded-3xl space-y-5">
          {/* Independent Section Switcher */}
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/10">
            <button
              type="button"
              onClick={() => setActiveListTab('hero')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all border ${
                activeListTab === 'hero'
                  ? 'bg-brand-gold text-black border-brand-gold shadow-lg'
                  : 'bg-[#0c0c10] text-gray-300 border-white/15 hover:border-brand-gold/50'
              }`}
            >
              1 · Hero Konveyör Tabakları ({heroDishes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveListTab('signatures')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all border ${
                activeListTab === 'signatures'
                  ? 'bg-brand-gold text-black border-brand-gold shadow-lg'
                  : 'bg-[#0c0c10] text-gray-300 border-white/15 hover:border-brand-gold/50'
              }`}
            >
              2 · Signatures / Yatay Menü ({horizontalDishesList.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm uppercase tracking-wider font-bold text-brand-gold flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4" />
                {activeListTab === 'hero'
                  ? `Hero Konveyör & Final Masası (${dishes.length} Tabak)`
                  : `Signatures — Yatay İmza Menü (${dishes.length} Tabak)`}
              </h2>
              <p className="text-[11px] text-gray-400 mt-1">
                {activeListTab === 'hero'
                  ? 'Üstteki dönen konveyör ve final masasında görünen tabaklar. Signatures bölümünden tamamen bağımsızdır.'
                  : 'Yatay kaydırmalı Signatures bölümünde görünen tabaklar. Hero konveyörden bağımsız olarak yeni resimler yükleyebilir veya menüden ürün ekleyebilirsiniz.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPickerSearch('');
                  setPickerMode('add');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-gold hover:bg-yellow-400 text-black font-bold transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Menüden Vitrine Ekle</span>
              </button>
              <button
                type="button"
                onClick={populateFromMenu}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold transition-all"
                title="Menüdeki ilk 6 ürünü fotoğraf ve bilgileriyle otomatik olarak konveyöre yerleştirir"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                <span>Menüden 6 Ürün Doldur</span>
              </button>
              <button
                type="button"
                onClick={addDish}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-gold/15 hover:bg-brand-gold/25 border border-brand-gold/40 text-brand-gold font-bold transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Boş Tabak Ekle</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {dishes.map((dish, idx) => (
              <div
                key={dish.id}
                className="p-5 rounded-2xl bg-[#0c0c10] border border-white/10 space-y-4"
              >
                {/* Top Row: Plate Preview + Controls */}
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-28 h-28 shrink-0">
                    <KalkanPlateVisual dish={dish} uid={`adm${idx}`} />
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-brand-gold">
                        #{idx + 1} · {dish.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveDish(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-gray-300"
                          title="Yukarı taşı"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDish(idx, 1)}
                          disabled={idx === dishes.length - 1}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-gray-300"
                          title="Aşağı taşı"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDish(idx)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-400"
                          title="Tabağı sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Image Action Buttons */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPickerSearch('');
                          setPickerMode(idx);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-gold text-black font-bold hover:bg-yellow-400 transition-all"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Menüden Değiştir</span>
                      </button>

                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold transition-all">
                        <Upload className="w-3.5 h-3.5 text-brand-gold" />
                        <span>{uploadingIdx === idx ? 'Yükleniyor…' : 'Fotoğraf Yükle'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingIdx === idx}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadingIdx(idx);
                            const url = await uploadFile(file);
                            setUploadingIdx(null);
                            if (url) updateDish(idx, { image: url });
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {dish.image && (
                        <button
                          type="button"
                          onClick={() => updateDish(idx, { image: '' })}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-white/15 text-gray-400 hover:text-white"
                          title="Özel fotoğrafı kaldırıp vektör çizime dön"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>SVG’ye Dön</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Dish Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-gray-400">Tabak Adı</span>
                    <input
                      type="text"
                      value={dish.name}
                      onChange={(e) => updateDish(idx, { name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#16161d] border border-white/10 text-white outline-none focus:border-brand-gold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-gray-400">Japonca Alt Başlık</span>
                    <input
                      type="text"
                      value={dish.jp}
                      onChange={(e) => updateDish(idx, { jp: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#16161d] border border-white/10 text-white outline-none focus:border-brand-gold"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-gray-400">Açıklama</span>
                  <textarea
                    rows={2}
                    value={dish.description}
                    onChange={(e) => updateDish(idx, { description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#16161d] border border-white/10 text-white outline-none focus:border-brand-gold"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-gray-400">Malzemeler (virgülle)</span>
                    <input
                      type="text"
                      value={dish.ingredients.join(', ')}
                      onChange={(e) =>
                        updateDish(idx, {
                          ingredients: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#16161d] border border-white/10 text-white outline-none focus:border-brand-gold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-gray-400">Fiyat (€)</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={dish.price}
                      onChange={(e) =>
                        updateDish(idx, { price: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#16161d] border border-white/10 text-white outline-none focus:border-brand-gold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-gray-400">Porsiyon</span>
                    <input
                      type="text"
                      value={dish.pieces}
                      onChange={(e) => updateDish(idx, { pieces: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#16161d] border border-white/10 text-white outline-none focus:border-brand-gold"
                    />
                  </label>
                </div>

                {/* Dish Video URL / Upload (Shows Play button in Signatures!) */}
                <div className="pt-2 border-t border-white/5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-300 font-semibold flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 text-brand-gold" />
                      Yemek Videosu (Signatures Play Butonu)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-gold/15 hover:bg-brand-gold/25 border border-brand-gold/40 text-brand-gold text-[11px] font-bold">
                        <Upload className="w-3 h-3" />
                        <span>
                          {uploadingVideoIdx === idx
                            ? `Yükleniyor %${videoUploadPct}…`
                            : 'MP4 Yükle'}
                        </span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          className="hidden"
                          disabled={uploadingVideoIdx === idx}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadingVideoIdx(idx);
                            setVideoUploadPct(0);
                            const url = await uploadFile(file, (pct) => setVideoUploadPct(pct));
                            setUploadingVideoIdx(null);
                            setVideoUploadPct(0);
                            if (url) updateDish(idx, { videoUrl: url });
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {dish.videoUrl && (
                        <button
                          type="button"
                          onClick={() => updateDish(idx, { videoUrl: '' })}
                          className="px-2 py-1 rounded-lg bg-red-500/15 text-red-300 text-[11px]"
                        >
                          Sil
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={dish.videoUrl || ''}
                    onChange={(e) => updateDish(idx, { videoUrl: e.target.value })}
                    placeholder="Video URL (https://...mp4 veya /videos/...mp4)"
                    className="w-full px-3 py-1.5 rounded-xl bg-[#16161d] border border-white/10 text-white text-[11px] outline-none focus:border-brand-gold"
                  />
                </div>

                {/* Colors & Taste Profile */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400">Arka Plan Renkleri:</span>
                    {(['Koyu', 'Orta', 'Açık'] as const).map((lbl, ci) => (
                      <label key={lbl} className="flex items-center gap-1.5 text-[11px] text-gray-300">
                        <input
                          type="color"
                          value={dish.colors[ci] || '#171310'}
                          onChange={(e) => {
                            const nextCols: [string, string, string] = [...dish.colors];
                            nextCols[ci] = e.target.value;
                            updateDish(idx, { colors: nextCols });
                          }}
                          className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0"
                        />
                        <span>{lbl}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. BÖLÜM GÖRÜNÜRLÜĞÜ (AÇ / KAPAT) */}
        <section className="p-6 bg-[#121217] border border-white/10 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-bold text-brand-gold flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Site Bölümlerini Aç / Kapat
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              [
                ['loader', 'Güneşli Açılış Ekranı'],
                ['tour', 'Tapınak & Bahçe Turu'],
                ['assembly', 'Sushi Katman Montajı'],
                ['signatures', 'Yatay İmza Menü'],
                ['fullMenu', 'Tam Menü (Katalog)'],
                ['rollBuilder', 'Kendi Sushini Yap'],
                ['finale', 'Dönen Masa Finali'],
              ] as [keyof SiteSectionsConfig, string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className={`flex items-center justify-between gap-2 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  sections[key]
                    ? 'bg-brand-gold/10 border-brand-gold/40 text-white'
                    : 'bg-[#0c0c10] border-white/10 text-gray-400'
                }`}
              >
                <span className="font-semibold">{label}</span>
                <input
                  type="checkbox"
                  checked={!!sections[key]}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      sections: { ...sections, [key]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-[#C5A46D]"
                />
              </label>
            ))}
          </div>
        </section>

        {/* 3. TÜM SİTE BAŞLIKLARI & MARKA METİNLERİ */}
        <section className="p-6 bg-[#121217] border border-white/10 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-bold text-brand-gold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Marka &amp; Bölüm Başlıkları
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-gray-400">Marka Adı (Header, Açılış, Final)</span>
              <input
                type="text"
                value={content.brandName || ''}
                onChange={(e) => setContent({ ...content, brandName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-gray-400">Alt Başlık (Subtitle)</span>
              <input
                type="text"
                value={content.brandSubtitle || ''}
                onChange={(e) => setContent({ ...content, brandSubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-gray-400">Hero Üst Slogan</span>
              <input
                type="text"
                value={content.brandTagline || ''}
                onChange={(e) => setContent({ ...content, brandTagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-gray-400">Sushi Montaj Bölümü Başlığı</span>
              <input
                type="text"
                value={content.assemblyTitle || ''}
                onChange={(e) => setContent({ ...content, assemblyTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-gray-400">Tam Menü Başlığı</span>
              <input
                type="text"
                value={content.fullMenuTitle || ''}
                onChange={(e) => setContent({ ...content, fullMenuTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-gray-400">Kendi Sushini Yap Başlığı</span>
              <input
                type="text"
                value={content.rollBuilderTitle || ''}
                onChange={(e) => setContent({ ...content, rollBuilderTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-gray-400">Final Bölümü Başlığı</span>
              <input
                type="text"
                value={content.finaleTitle || ''}
                onChange={(e) => setContent({ ...content, finaleTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-gray-400">Alt Bilgi (Footer Metni)</span>
              <input
                type="text"
                value={content.footerText || ''}
                placeholder="© 2026 KALKAN RESTAURANT — The Art of Japanese Cuisine"
                onChange={(e) => setContent({ ...content, footerText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
              />
            </label>
          </div>
        </section>

        {/* 4. DUYURU & SOSYAL MEDYA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="p-6 bg-[#121217] border border-white/10 rounded-3xl space-y-4">
            <h2 className="text-sm uppercase tracking-wider font-bold text-brand-gold flex items-center gap-2">
              <Megaphone className="w-4 h-4" />
              Duyuru &amp; Hakkımızda
            </h2>
            <label className="flex items-center gap-2 text-gray-300">
              <input
                type="checkbox"
                checked={!!content.announcementActive}
                onChange={(e) =>
                  setContent({ ...content, announcementActive: e.target.checked })
                }
                className="w-4 h-4 accent-[#C5A46D]"
              />
              <span>Duyuru aktif</span>
            </label>
            <input
              type="text"
              value={content.announcementText || ''}
              onChange={(e) => setContent({ ...content, announcementText: e.target.value })}
              placeholder="Duyuru metni..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
            />
            <textarea
              rows={3}
              value={content.aboutText || ''}
              onChange={(e) => setContent({ ...content, aboutText: e.target.value })}
              placeholder="Hakkımızda metni..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
            />
          </section>

          <section className="p-6 bg-[#121217] border border-white/10 rounded-3xl space-y-3.5">
            <h2 className="text-sm uppercase tracking-wider font-bold text-brand-gold flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Sosyal Medya &amp; İletişim Hesapları (Header &amp; Kontakt)
            </h2>
            <p className="text-[11px] text-gray-400">
              Doldurduğunuz hesaplar otomatik olarak üst menüde (Header) ve Kontakt sayfasında görünür.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-gray-400">WhatsApp (Numara veya https://wa.me/...)</span>
                <input
                  type="text"
                  placeholder="https://wa.me/4915204481954 veya +49 15204481954"
                  value={content.whatsappUrl || ''}
                  onChange={(e) => setContent({ ...content, whatsappUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-gray-400">Telegram (https://t.me/... veya @kullanici)</span>
                <input
                  type="text"
                  placeholder="https://t.me/kalkanrestaurant"
                  value={content.telegramUrl || ''}
                  onChange={(e) => setContent({ ...content, telegramUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-gray-400">Instagram URL</span>
                <input
                  type="text"
                  placeholder="https://instagram.com/..."
                  value={content.instagramUrl || ''}
                  onChange={(e) => setContent({ ...content, instagramUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-gray-400">LinkedIn URL</span>
                <input
                  type="text"
                  placeholder="https://linkedin.com/company/..."
                  value={content.linkedinUrl || ''}
                  onChange={(e) => setContent({ ...content, linkedinUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-gray-400">Facebook URL</span>
                <input
                  type="text"
                  placeholder="https://facebook.com/..."
                  value={content.facebookUrl || ''}
                  onChange={(e) => setContent({ ...content, facebookUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-gray-400">TikTok URL (Opsiyonel)</span>
                <input
                  type="text"
                  placeholder="https://tiktok.com/@..."
                  value={content.tiktokUrl || ''}
                  onChange={(e) => setContent({ ...content, tiktokUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c10] border border-white/10 text-white outline-none focus:border-brand-gold"
                />
              </label>
            </div>
          </section>
        </div>
      </form>

      {/* MENU PRODUCT PICKER MODAL (Add new to showcase OR replace existing plate) */}
      {pickerMode !== null && (
        <div
          onClick={() => setPickerMode(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[86vh] bg-[#14141b] border border-brand-gold/40 rounded-3xl p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 shrink-0">
              <div>
                <h3 className="font-serif text-lg font-bold text-white">
                  {pickerMode === 'add'
                    ? 'Menüden Ana Sayfa Vitrinine Ürün Ekle'
                    : `Menüden Ürün Seç (#${pickerMode + 1})`}
                </h3>
                <p className="text-xs text-gray-400">
                  {pickerMode === 'add'
                    ? 'Menünüzdeki herhangi bir yemeği (sushi, burger, salata, içecek vb.) fotoğrafı, adı, açıklaması ve fiyatıyla doğrudan dönen vitrine ekleyin.'
                    : 'İster sadece fotoğrafı tabağa ekleyin, ister ürünün adını, açıklamasını ve fiyatını da aktarın.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerMode(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative shrink-0">
              <Search className="w-4 h-4 text-brand-gold absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Menü ürünlerinde ara..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0c0c10] border border-white/15 text-xs text-white outline-none focus:border-brand-gold"
              />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
                {filteredPickerProducts.map((prod) => {
                  const alreadyInShowcase = dishes.some((d) => d.name === prod.name);
                  return (
                    <div
                      key={prod.id}
                      className="bg-[#0c0c10] border border-white/10 hover:border-brand-gold/60 rounded-2xl overflow-hidden flex flex-col"
                    >
                      <div className="h-44 w-full shrink-0 bg-black overflow-hidden relative">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover object-center"
                        />
                        {alreadyInShowcase && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-green-600 text-white text-[10px] font-bold">
                            Vitrinde ✓
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col gap-2.5">
                        <div>
                          <p className="font-bold text-xs text-white line-clamp-1">{prod.name}</p>
                          <p className="text-[11px] text-brand-gold font-semibold">
                            €{(prod.discountPrice ?? prod.price).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5 mt-auto">
                          {pickerMode === 'add' ? (
                            <button
                              type="button"
                              onClick={() => {
                                addProductFromMenu(prod);
                                setPickerMode(null);
                              }}
                              className="w-full py-2 px-2.5 rounded-lg bg-brand-gold text-black font-bold text-[11px] hover:bg-yellow-400 flex items-center justify-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Vitrine Ekle</span>
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  updateDish(pickerMode, {
                                    image: prod.image,
                                    videoUrl: prod.videoUrl || '',
                                    name: prod.name,
                                    description: prod.description,
                                    price: prod.discountPrice ?? prod.price,
                                    pieces: prod.weight || '1 portion',
                                  });
                                  setPickerMode(null);
                                }}
                                className="w-full py-1.5 px-2.5 rounded-lg bg-brand-gold text-black font-bold text-[11px] hover:bg-yellow-400 flex items-center justify-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Resim + Bilgiyi Aktar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateDish(pickerMode, { image: prod.image });
                                  setPickerMode(null);
                                }}
                                className="w-full py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-[11px]"
                              >
                                Sadece Resmi Kullan
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
