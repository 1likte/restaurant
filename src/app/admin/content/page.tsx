'use client';

import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2, FileText, Megaphone, Globe, Sparkles, Image as ImageIcon, Upload, RotateCcw, LayoutGrid } from 'lucide-react';
import { SiteContent, HomeCategoryCard } from '@/lib/types';
import { DEFAULT_LOGO, DEFAULT_HERO, DEFAULT_HERO_2, DEFAULT_CATEGORY_CARDS } from '@/lib/use-site-data';

/** Upload helper: sends file to /api/upload and returns the public URL. */
async function uploadFile(file: File): Promise<string | null> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok || !data.url) {
    alert(data.error || 'Upload fehlgeschlagen');
    return null;
  }
  return data.url as string;
}

function ImageField({
  label,
  hint,
  value,
  fallback,
  onChange,
  previewClass = 'h-24',
}: {
  label: string;
  hint?: string;
  value?: string;
  fallback: string;
  onChange: (url: string) => void;
  previewClass?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <label className="font-semibold text-gray-300 block">{label}</label>
      {hint && <p className="text-[11px] text-gray-500">{hint}</p>}
      <div className="rounded-xl border border-white/10 bg-black/40 p-2 flex items-center justify-center">
        <img src={value || fallback} alt={label} className={`${previewClass} w-auto max-w-full object-contain`} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-gold/15 border border-brand-gold/40 text-brand-gold font-semibold hover:bg-brand-gold/25">
          <Upload className="w-3.5 h-3.5" />
          <span>{busy ? 'Lädt hoch…' : 'Neues Bild hochladen'}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              const url = await uploadFile(file);
              setBusy(false);
              if (url) onChange(url);
              e.target.value = '';
            }}
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 text-gray-400 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Standard wiederherstellen</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminContentPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchContent = async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      const data = await res.json();
      setContent(data.content);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;

    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });

      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      alert('Speichern fehlgeschlagen');
    }
  };

  if (loading || !content) {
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
            Website-Inhalte & Texte
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Ändern Sie Texte, Banner und Ankündigungen direkt – ohne Programmieraufwand
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 text-green-300 text-xs font-bold rounded-xl border border-green-500/40">
            <CheckCircle2 className="w-4 h-4" />
            <span>Erfolgreich auf der Live-Website aktualisiert!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Logo & Hero Images */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-5">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            Header, Footer &amp; Startseiten-Bilder
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ImageField
              label="Header Logo (Üst Menü)"
              hint="Header alanında görünen logo (Şeffaf PNG önerilir)."
              value={content.headerLogo || content.logoImage}
              fallback={DEFAULT_LOGO}
              previewClass="h-16"
              onChange={(url) => setContent({ ...content, headerLogo: url })}
            />
            <ImageField
              label="Footer Logo (Alt Bilgi)"
              hint="Footer alanında görünen logo (Şeffaf PNG önerilir)."
              value={content.footerLogo || content.logoImage}
              fallback={DEFAULT_LOGO}
              previewClass="h-16"
              onChange={(url) => setContent({ ...content, footerLogo: url })}
            />
            <ImageField
              label="1. Banner (Gece / Luxury)"
              hint="Ana sayfadaki 1. slayt fotoğrafı."
              value={content.heroImage}
              fallback={DEFAULT_HERO}
              previewClass="h-20"
              onChange={(url) => setContent({ ...content, heroImage: url })}
            />
            <ImageField
              label="2. Banner (Gündüz / Sakura)"
              hint="Ana sayfadaki 2. slayt fotoğrafı."
              value={content.heroImage2}
              fallback={DEFAULT_HERO_2}
              previewClass="h-20"
              onChange={(url) => setContent({ ...content, heroImage2: url })}
            />
          </div>
        </div>

        {/* Homepage Category Cards */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-5">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <LayoutGrid className="w-4 h-4" />
            Startseite: „Unsere Spezialitäten“
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Kleine Überschrift</label>
              <input
                type="text"
                value={content.specialtiesBadge || ''}
                placeholder="UNSERE SPEZIALITÄTEN"
                onChange={(e) => setContent({ ...content, specialtiesBadge: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Titel</label>
              <input
                type="text"
                value={content.specialtiesTitle || ''}
                placeholder="Entdecke unsere Vielfalt"
                onChange={(e) => setContent({ ...content, specialtiesTitle: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Text</label>
              <input
                type="text"
                value={content.specialtiesText || ''}
                placeholder="Genieße die perfekte Kombination…"
                onChange={(e) => setContent({ ...content, specialtiesText: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(content.categoryCards && content.categoryCards.length > 0
              ? content.categoryCards
              : DEFAULT_CATEGORY_CARDS
            ).map((card, idx, arr) => {
              const updateCard = (patch: Partial<HomeCategoryCard>) => {
                const next = arr.map((c, i) => (i === idx ? { ...c, ...patch } : c));
                setContent({ ...content, categoryCards: next });
              };
              return (
                <div key={idx} className="p-3 rounded-2xl border border-white/10 bg-black/30 space-y-2">
                  <ImageField
                    label={`Karte ${idx + 1}`}
                    value={card.image}
                    fallback={DEFAULT_CATEGORY_CARDS[idx]?.image || DEFAULT_CATEGORY_CARDS[0].image}
                    previewClass="h-20"
                    onChange={(url) => updateCard({ image: url || DEFAULT_CATEGORY_CARDS[idx]?.image || '' })}
                  />
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => updateCard({ title: e.target.value })}
                    placeholder="Titel"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2 text-white focus:outline-none focus:border-brand-gold"
                  />
                  <input
                    type="text"
                    value={card.id}
                    onChange={(e) => updateCard({ id: e.target.value })}
                    placeholder="Kategorie-ID (z. B. burgers)"
                    title="Kategorie-ID, zu der beim Klick gesprungen wird"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-2 text-gray-400 focus:outline-none focus:border-brand-gold"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer text */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-2">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Footer-Beschreibung
          </h2>
          <textarea
            rows={2}
            value={content.footerText || ''}
            placeholder="KAIRO FUSION – Die perfekte Verschmelzung…"
            onChange={(e) => setContent({ ...content, footerText: e.target.value })}
            className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
          />
          <p className="text-[11px] text-gray-500">Adresse, Telefon und Öffnungszeiten werden unter „Einstellungen“ gepflegt.</p>
        </div>
        {/* Hero Section Texts */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Startseiten-Hero (3D Bereich)
          </h2>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Hero Badge / Kleiner Tag</label>
            <input
              type="text"
              value={content.heroBadge}
              onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Hauptüberschrift (Hero Title)</label>
            <input
              type="text"
              value={content.heroTitle}
              onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Hero Untertitel / Philosophie</label>
            <textarea
              rows={3}
              value={content.heroSubtitle}
              onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>

        {/* Top Announcement Bar */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
              <Megaphone className="w-4 h-4" />
              Obere Ankündigungs-Leiste (Banner)
            </h2>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={content.announcementActive}
                onChange={(e) => setContent({ ...content, announcementActive: e.target.checked })}
                className="w-4 h-4 rounded text-brand-gold"
              />
              <span className="text-xs text-gray-300">Banner anzeigen</span>
            </label>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Banner-Text</label>
            <input
              type="text"
              value={content.announcementText}
              onChange={(e) => setContent({ ...content, announcementText: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>

        {/* About Us Section */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Über Uns (Philosophie)
          </h2>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Titel</label>
            <input
              type="text"
              value={content.aboutTitle}
              onChange={(e) => setContent({ ...content, aboutTitle: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Geschichte / Vorstellungstext</label>
            <textarea
              rows={4}
              value={content.aboutText}
              onChange={(e) => setContent({ ...content, aboutText: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Qualitätsversprechen / Highlight</label>
            <input
              type="text"
              value={content.aboutHighlight}
              onChange={(e) => setContent({ ...content, aboutHighlight: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>

        {/* Social Links */}
        <div className="p-6 bg-[#121217] border border-white/5 rounded-3xl space-y-4">
          <h2 className="text-sm uppercase tracking-wider font-semibold text-brand-gold flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Social Media Verknüpfungen
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Instagram</label>
              <input
                type="text"
                value={content.instagramUrl}
                onChange={(e) => setContent({ ...content, instagramUrl: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">Facebook</label>
              <input
                type="text"
                value={content.facebookUrl}
                onChange={(e) => setContent({ ...content, facebookUrl: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-gray-300">TikTok</label>
              <input
                type="text"
                value={content.tiktokUrl}
                onChange={(e) => setContent({ ...content, tiktokUrl: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-gradient-to-r from-brand-gold to-brand-gold-light text-black font-bold rounded-xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Änderungen Veröffentlichen</span>
        </button>
      </form>
    </div>
  );
}

