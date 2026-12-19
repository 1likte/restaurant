'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  Sparkles,
  Gift,
  ShieldCheck,
  BellRing,
  Instagram,
  Facebook,
  Linkedin,
  MessageCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Navbar from '@/components/Navbar';
import { useSiteData } from '@/lib/use-site-data';

export default function ContactPage() {
  const { content, settings } = useSiteData();

  const normalizeWhatsApp = (raw?: string) => {
    const v = (raw || '').trim();
    if (!v) return '';
    if (v.startsWith('http://') || v.startsWith('https://')) return v;
    const digits = v.replace(/[^\d]/g, '');
    return digits ? `https://wa.me/${digits}` : '';
  };

  const normalizeTelegram = (raw?: string) => {
    const v = (raw || '').trim();
    if (!v) return '';
    if (v.startsWith('http://') || v.startsWith('https://')) return v;
    return `https://t.me/${v.replace(/^@/, '')}`;
  };

  const socialChannels = [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: normalizeWhatsApp(content?.whatsappUrl),
      icon: MessageCircle,
    },
    {
      id: 'telegram',
      label: 'Telegram',
      href: normalizeTelegram(content?.telegramUrl),
      icon: Send,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: (content?.instagramUrl || '').trim(),
      icon: Instagram,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: (content?.linkedinUrl || '').trim(),
      icon: Linkedin,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: (content?.facebookUrl || '').trim(),
      icon: Facebook,
    },
  ].filter((item) => Boolean(item.href));
  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('Allgemeine Anfrage');
  const [contactMessage, setContactMessage] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState('');

  // VIP Newsletter Form State
  const [vipName, setVipName] = useState('');
  const [vipEmail, setVipEmail] = useState('');
  const [vipPhone, setVipPhone] = useState('');
  const [agreeEmail, setAgreeEmail] = useState(true);
  const [agreeSms, setAgreeSms] = useState(false);
  const [vipSubmitting, setVipSubmitting] = useState(false);
  const [vipSuccess, setVipSuccess] = useState(false);
  const [vipVoucher, setVipVoucher] = useState('');
  const [vipError, setVipError] = useState('');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');

    if (!contactConsent) {
      setContactError('Bitte bestätigen Sie die Datenschutzerklärung.');
      return;
    }

    setContactSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          subject: contactSubject,
          message: contactMessage,
          consent: contactConsent,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler beim Senden');

      setContactSuccess(true);
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
      setContactConsent(false);
    } catch (err: any) {
      setContactError(err.message || 'Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleVipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVipError('');

    if (!agreeEmail && !agreeSms) {
      setVipError('Bitte wählen Sie mindestens eine Option (E-Mail oder SMS) aus.');
      return;
    }

    if (agreeSms && !vipPhone.trim()) {
      setVipError('Für SMS-Benachrichtigungen ist die Angabe einer Mobilfunknummer erforderlich.');
      return;
    }

    setVipSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: vipName,
          email: vipEmail,
          phone: vipPhone,
          subscribedEmail: agreeEmail,
          subscribedSms: agreeSms,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler bei der Anmeldung');

      setVipSuccess(true);
      setVipVoucher(data.voucherCode || 'KALKAN20');
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setVipError(err.message || 'Anmeldung fehlgeschlagen.');
    } finally {
      setVipSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#171310] text-[#FFF1DC] selection:bg-[#C5A46D] selection:text-[#171310]">
      {/* Unified Main Site Header */}
      <Navbar />

      {/* Main Content Area */}
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-10 max-w-[1440px] mx-auto space-y-16">
        
        {/* Page Title */}
        <div className="text-center space-y-3 pt-4">
          <div className="inline-flex items-center gap-2 text-xs font-serif uppercase tracking-[0.3em] text-[#d6ad65] font-semibold">
            <span>KALKAN RESTAURANT</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Kontakt &amp; VIP-Club
          </h1>
          <p className="text-sm text-gray-400 max-w-xl mx-auto font-light leading-relaxed">
            Haben Sie Fragen, Reservierungswünsche oder möchten Sie exklusive Angebote erhalten? Wir sind persönlich für Sie da.
          </p>
        </div>

        {/* 2-Column Grid: Left Contact Form / Right VIP Offers Registration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          
          {/* COLUMN 1: DIRECT CONTACT FORM */}
          <div className="bg-[#12121a]/85 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="border-b border-white/10 pb-4">
              <span className="text-[11px] font-serif uppercase tracking-[0.25em] text-[#d6ad65] font-semibold block mb-1">
                Persönliche Nachricht
              </span>
              <h2 className="font-serif text-2xl font-bold text-white">
                Kontaktieren Sie uns
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Für Tischreservierungen, Catering-Anfragen, Feedback oder allgemeine Fragen.
              </p>
            </div>

            {contactSuccess ? (
              <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-6 text-center space-y-3 animate-in fade-in">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="font-serif text-lg font-bold text-white">Nachricht erfolgreich gesendet!</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Vielen Dank für Ihre Nachricht. Unser Team vom Kalkan Restaurant meldet sich in Kürze bei Ihnen.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSuccess(false)}
                  className="mt-2 px-6 py-2 rounded-full border border-emerald-400/50 text-xs text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer"
                >
                  Weitere Nachricht senden
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                {contactError && (
                  <div className="p-3 rounded-xl bg-[#b51f32]/20 border border-[#b51f32]/40 text-xs text-red-200">
                    {contactError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">Name *</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ihr vollständiger Name"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">E-Mail-Adresse *</label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="name@beispiel.de"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">Telefonnummer (optional)</label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+49 170 1234567"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">Anliegen</label>
                    <select
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#1b1b24] border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors cursor-pointer"
                    >
                      <option value="Allgemeine Anfrage">Allgemeine Anfrage</option>
                      <option value="Tischreservierung">Tischreservierung</option>
                      <option value="Catering & Events">Catering &amp; Events</option>
                      <option value="Feedback">Feedback</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">Ihre Nachricht *</label>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Wie können wir Ihnen weiterhelfen?"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors resize-none"
                  />
                </div>

                {/* DSGVO Compliance Checkbox */}
                <div className="flex items-start gap-3 pt-1">
                  <input
                    type="checkbox"
                    id="contactConsent"
                    required
                    checked={contactConsent}
                    onChange={(e) => setContactConsent(e.target.checked)}
                    className="mt-0.5 rounded border-white/20 bg-black/40 text-[#d6ad65] focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="contactConsent" className="text-[11px] text-gray-400 leading-normal cursor-pointer">
                    Ich willige ein, dass meine Angaben zur Kontaktaufnahme und Zuordnung für eventuelle Rückfragen gemäß der{' '}
                    <Link href="/datenschutz" className="text-[#d6ad65] underline hover:text-white">
                      Datenschutzerklärung
                    </Link>
                    {' '}verarbeitet werden. Diese Einwilligung kann jederzeit für die Zukunft widerrufen werden.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#d6ad65] via-[#ead196] to-[#c79a4a] text-black font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{contactSubmitting ? 'Wird gesendet...' : 'Nachricht absenden'}</span>
                </button>
              </form>
            )}
          </div>

          {/* COLUMN 2: VIP CLUB / CURRENT OFFERS & RECOMMENDATIONS (LEGALLY AUDITED DSGVO COPY) */}
          <div className="bg-[#12121a]/85 backdrop-blur-xl border border-[#d6ad65]/35 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(ellipse_at_top_right,rgba(214,173,101,0.2),transparent_70%)] pointer-events-none" />

            <div className="border-b border-white/10 pb-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#b51f32]/25 border border-[#b51f32]/40 text-[10px] font-bold text-[#f5a3ae] uppercase tracking-wider mb-2">
                <Gift className="w-3 h-3 text-[#f5a3ae]" />
                <span>20% Willkommens-Rabatt</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-white">
                Anmeldung für aktuelle Angebote &amp; Empfehlungen
              </h2>
              <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                Willkommen im Kalkan Restaurant VIP-Club! Bleiben Sie stets über exklusive Menü-Aktionen, saisonale Kreationen und besondere Vorteile informiert.
              </p>
            </div>

            {vipSuccess ? (
              <div className="bg-[#d6ad65]/10 border border-[#d6ad65] rounded-2xl p-6 text-center space-y-4 animate-in zoom-in-95">
                <Sparkles className="w-12 h-12 text-[#d6ad65] mx-auto animate-pulse" />
                <h3 className="font-serif text-lg font-bold text-white">Willkommen im Kalkan VIP-Club!</h3>
                <p className="text-xs text-gray-300">
                  Ihre Anmeldung war erfolgreich. Nutzen Sie Ihren persönlichen 20% Willkommens-Gutscheincode:
                </p>
                <div className="p-3 bg-black/60 rounded-xl border border-dashed border-[#d6ad65] text-lg font-mono font-bold text-[#d6ad65]">
                  {vipVoucher}
                </div>
                <Link
                  href="/#full"
                  className="inline-block mt-2 px-8 py-3 rounded-full bg-gradient-to-r from-[#d6ad65] to-[#c79a4a] text-black font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition-all"
                >
                  Speisekarte öffnen &amp; jetzt einlösen
                </Link>
              </div>
            ) : (
              <form onSubmit={handleVipSubmit} className="space-y-4">
                {vipError && (
                  <div className="p-3 rounded-xl bg-[#b51f32]/20 border border-[#b51f32]/40 text-xs text-red-200">
                    {vipError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">Vor- &amp; Nachname (optional)</label>
                  <input
                    type="text"
                    value={vipName}
                    onChange={(e) => setVipName(e.target.value)}
                    placeholder="Für Ihre persönliche Anrede"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">E-Mail-Adresse *</label>
                  <input
                    type="email"
                    required
                    value={vipEmail}
                    onChange={(e) => setVipEmail(e.target.value)}
                    placeholder="ihre-adresse@beispiel.de"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">
                    Mobiltelefonnummer {agreeSms ? '*' : '(optional für SMS-Benachrichtigungen)'}
                  </label>
                  <input
                    type="tel"
                    required={agreeSms}
                    value={vipPhone}
                    onChange={(e) => setVipPhone(e.target.value)}
                    placeholder="+49 170 9876543"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-[#d6ad65] text-white text-xs outline-none transition-colors"
                  />
                </div>

                {/* Legally Compliant Opt-In Checkboxes */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="agreeEmail"
                      checked={agreeEmail}
                      onChange={(e) => setAgreeEmail(e.target.checked)}
                      className="mt-0.5 rounded border-white/20 bg-black/40 text-[#d6ad65] focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="agreeEmail" className="text-xs text-gray-200 cursor-pointer">
                      <strong>E-Mail Newsletter:</strong> Ich möchte wöchentlich per E-Mail über aktuelle Angebote, saisonale Menü-Highlights und exklusive Rabattaktionen informiert werden.
                    </label>
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="agreeSms"
                      checked={agreeSms}
                      onChange={(e) => setAgreeSms(e.target.checked)}
                      className="mt-0.5 rounded border-white/20 bg-black/40 text-[#d6ad65] focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="agreeSms" className="text-xs text-gray-200 cursor-pointer">
                      <strong>SMS Flash-Deals (optional):</strong> Ich erkläre mich einverstanden, per SMS über besonders relevante Angebote und kurzfristige Tischaktionen benachrichtigt zu werden.
                    </label>
                  </div>
                </div>

                {/* Legal Transparency & Revocation Notice */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 text-[11px] text-gray-400 space-y-1.5 leading-relaxed">
                  <div className="flex items-center gap-1.5 text-[#d6ad65] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Ihre Zustimmung & Datenschutzgarantie</span>
                  </div>
                  <p>
                    Diese Zustimmung ist <strong>freiwillig</strong> und kann <strong>jederzeit ohne Angabe von Gründen widerrufen werden</strong>.
                    Ein Widerruf hat zur Folge, dass wir Ihre Daten für diesen Zweck nicht weiterverarbeiten. Sie können die Abmeldung ganz einfach per Klick auf den Abmelde-Link am Ende jeder E-Mail oder per formloser Mitteilung an uns erklären.
                  </p>
                  <p>
                    Detaillierte Informationen zur Verarbeitung Ihrer Daten finden Sie in unserer{' '}
                    <Link href="/datenschutz" className="text-[#d6ad65] underline hover:text-white">
                      Datenschutzerklärung
                    </Link>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={vipSubmitting}
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#d6ad65] via-[#ead196] to-[#c79a4a] text-black font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>{vipSubmitting ? 'Wird angemeldet...' : 'Jetzt kostenlos anmelden & 20% sichern'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 3. RESTAURANT INFORMATION & OPENING HOURS */}
        <div className="bg-[#101016]/80 backdrop-blur-md border border-[#d6ad65]/20 rounded-3xl p-8 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/10">
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#d6ad65]/15 text-[#d6ad65] flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-base font-bold text-white">Standort & Anfahrt</h4>
                <p className="text-xs text-gray-300 leading-relaxed font-light">
                  Kalkan Restaurant GmbH<br />
                  Friedrichstraße 142<br />
                  10117 Berlin Mitte, Deutschland<br />
                  Direkt am Bahnhof Friedrichstraße (S+U)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 pt-6 md:pt-0 md:pl-8">
              <div className="w-12 h-12 rounded-2xl bg-[#b51f32]/15 text-[#b51f32] flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-base font-bold text-white">Öffnungszeiten</h4>
                <p className="text-xs text-gray-300 leading-relaxed font-light">
                  Montag – Sonntag: 11:30 – 23:00 Uhr<br />
                  Warme Küche durchgehend bis 22:30 Uhr<br />
                  Keine Ruhetage (365 Tage geöffnet)<br />
                  Take-Away & Lieferung täglich aktiv
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 pt-6 md:pt-0 md:pl-8">
              <div className="w-12 h-12 rounded-2xl bg-[#d6ad65]/15 text-[#d6ad65] flex items-center justify-center flex-shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-base font-bold text-white">Direktkontakt</h4>
                <p className="text-xs text-gray-300 leading-relaxed font-light">
                  Telefon: <a href="tel:+493098765432" className="text-[#d6ad65] hover:underline">+49 30 9876 5432</a><br />
                  E-Mail: <a href="mailto:kontakt@kalkan-restaurant.de" className="text-[#d6ad65] hover:underline">kontakt@kalkan-restaurant.de</a><br />
                  Tischreservierungen online oder telefonisch
                </p>
              </div>
            </div>

          </div>

          {socialChannels.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#d6ad65] font-semibold block">
                  Social Media &amp; Direktkanäle
                </span>
                <p className="text-xs text-gray-400 mt-0.5">
                  Folgen Sie uns oder schreiben Sie uns direkt über Ihren bevorzugten Kanal.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {socialChannels.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-[#d6ad65] border border-[#d6ad65]/35 text-xs font-semibold text-[#FFF1DC] hover:text-[#171310] transition-all"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#060608] py-8 text-center text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Kalkan Restaurant GmbH. Alle Preise inkl. 19% MwSt.</p>
        <div className="flex items-center justify-center gap-6 mt-2">
          <Link href="/impressum" className="hover:text-[#d6ad65]">Impressum</Link>
          <Link href="/datenschutz" className="hover:text-[#d6ad65]">Datenschutz</Link>
          <Link href="/agb" className="hover:text-[#d6ad65]">AGB & Bestellbedingungen</Link>
        </div>
      </footer>

    </div>
  );
}

