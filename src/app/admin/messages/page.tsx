'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  Inbox,
  BellRing,
  ArrowLeft,
  Sparkles,
  Users
} from 'lucide-react';
import { ContactMessage, NewsletterSubscriber } from '@/lib/types';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [activeTab, setActiveTab] = useState<'messages' | 'subscribers'>('messages');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [resMsg, resSub] = await Promise.all([
        fetch('/api/contact'),
        fetch('/api/newsletter'),
      ]);
      const dataMsg = await resMsg.json();
      const dataSub = await resSub.json();
      setMessages(dataMsg.messages || []);
      setSubscribers(dataSub.subscribers || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#09090b] text-gray-200 p-6 sm:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-brand-gold hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Zurück zum Dashboard
            </Link>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-wide">
              Nachrichten & VIP-Abonnenten
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Verwaltung von Kontaktanfragen und Newsletter-/SMS-Empfängern
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('messages')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'messages'
                  ? 'bg-brand-gold text-black shadow-lg shadow-brand-gold/20'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Kontaktanfragen ({messages.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('subscribers')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'subscribers'
                  ? 'bg-brand-gold text-black shadow-lg shadow-brand-gold/20'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>VIP Club Abonnenten ({subscribers.length})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Contact Messages */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="bg-[#141418] border border-white/10 rounded-2xl p-12 text-center space-y-3">
                <Inbox className="w-12 h-12 text-gray-600 mx-auto" />
                <h3 className="font-serif text-lg font-bold text-white">Keine neuen Anfragen</h3>
                <p className="text-xs text-gray-400">
                  Über das Kontaktformular auf der Website wurden noch keine Nachrichten eingereicht.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="bg-[#141418] border border-white/10 hover:border-brand-gold/40 rounded-2xl p-5 space-y-3 transition-colors shadow-lg"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-white text-sm">{m.name}</span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/30">
                            {m.subject}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5 text-gray-500" />
                            <a href={`mailto:${m.email}`} className="hover:text-brand-gold hover:underline">
                              {m.email}
                            </a>
                          </span>
                          {m.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5 text-gray-500" />
                              <a href={`tel:${m.phone}`} className="hover:text-brand-gold hover:underline">
                                {m.phone}
                              </a>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(m.createdAt).toLocaleString('de-DE')}</span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-gray-300 whitespace-pre-wrap leading-relaxed font-light">
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: VIP Club Newsletter & SMS Subscribers */}
        {activeTab === 'subscribers' && (
          <div className="space-y-4">
            {subscribers.length === 0 ? (
              <div className="bg-[#141418] border border-white/10 rounded-2xl p-12 text-center space-y-3">
                <Users className="w-12 h-12 text-gray-600 mx-auto" />
                <h3 className="font-serif text-lg font-bold text-white">Noch keine VIP-Abonnenten</h3>
                <p className="text-xs text-gray-400">
                  Sobald sich Kunden über das VIP-Club-Formular anmelden, erscheinen sie hier.
                </p>
              </div>
            ) : (
              <div className="bg-[#141418] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-300">
                    <thead className="bg-white/5 uppercase text-[10px] text-gray-400 font-semibold tracking-wider border-b border-white/10">
                      <tr>
                        <th className="p-4">Name</th>
                        <th className="p-4">E-Mail</th>
                        <th className="p-4">Mobilfunk (SMS)</th>
                        <th className="p-4">Kanäle</th>
                        <th className="p-4">Anmeldedatum</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {subscribers.map((s) => (
                        <tr key={s.id} className="hover:bg-white/[0.02]">
                          <td className="p-4 font-semibold text-white">{s.name || '—'}</td>
                          <td className="p-4 text-brand-gold font-mono">{s.email}</td>
                          <td className="p-4 font-mono text-gray-400">{s.phone || '—'}</td>
                          <td className="p-4 space-x-1">
                            {s.subscribedEmail && (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                                E-Mail
                              </span>
                            )}
                            {s.subscribedSms && (
                              <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                                SMS
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-gray-400">
                            {new Date(s.consentTimestamp).toLocaleDateString('de-DE')}
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] font-semibold">
                              <CheckCircle className="w-3.5 h-3.5" /> Aktiv (DOI)
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

