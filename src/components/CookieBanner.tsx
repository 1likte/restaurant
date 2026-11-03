'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie, Check, X } from 'lucide-react';
import { useLang } from '@/lib/lang-context';

export default function CookieBanner() {
  const { t } = useLang();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('kairo_cookie_consent');
    if (!consent) {
      setShow(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('kairo_cookie_consent', 'accepted');
    setShow(false);
  };

  const decline = () => {
    localStorage.setItem('kairo_cookie_consent', 'essential_only');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 p-5 rounded-2xl bg-[#14141c]/95 backdrop-blur-xl border border-brand-gold/30 shadow-2xl animate-in slide-in-from-bottom-5">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center flex-shrink-0">
          <Cookie className="w-5 h-5" />
        </div>
        <div className="flex-1 text-xs text-gray-300 space-y-2">
          <p className="font-semibold text-white">Privatsphäre & Cookies (DSGVO)</p>
          <p className="leading-relaxed text-gray-400">
            Wir nutzen essentielle Cookies, um Ihren Warenkorb und Ihre Bestellung zu verwalten. Weitere Informationen finden Sie in unserer{' '}
            <Link href="/datenschutz" className="text-brand-gold underline hover:text-white">
              Datenschutzerklärung
            </Link>.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={accept}
              className="flex-1 py-2 px-3 bg-brand-gold text-black font-bold text-xs rounded-xl hover:bg-brand-gold-light transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Check className="w-3.5 h-3.5" /> {t('acceptAll')}
            </button>
            <button
              onClick={decline}
              className="py-2 px-3 border border-white/10 hover:border-white/20 text-gray-400 hover:text-white text-xs rounded-xl transition-all"
            >
              Nur Essenziell
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

