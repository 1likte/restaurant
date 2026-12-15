import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, ShieldCheck, Scale, FileText, Image as ImageIcon, ExternalLink, HelpCircle } from 'lucide-react';

export default function ImpressumPage() {
  return (
    <div className="min-h-screen bg-[#070709] bg-[url('/images/page-bg-seamless.jpg')] bg-repeat-y bg-top text-gray-300 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-[#12121a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-14 space-y-10 shadow-2xl">
        
        {/* Navigation & Header */}
        <div className="space-y-4 border-b border-white/10 pb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#d6ad65] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Zurück zur Startseite
          </Link>

          <div className="flex items-center gap-3">
            <Building2 className="w-8 h-8 text-[#d6ad65]" />
            <div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white tracking-wide">
                Impressum
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                Kalkan Restaurant GmbH • Gesetzliche Anbieterkennzeichnung gemäß § 5 Digitale-Dienste-Gesetz (DDG)
              </p>
            </div>
          </div>
        </div>

        {/* Legal Text Sections */}
        <div className="space-y-8 text-xs sm:text-sm leading-relaxed text-gray-300">
          
          {/* 1. Anbieter & Anschrift */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>1.</span> Angaben gemäß § 5 DDG (ehemals TMG)
            </h2>
            <div className="bg-[#181824] border border-white/10 rounded-2xl p-5 space-y-2 text-gray-200">
              <p className="text-base font-bold text-white tracking-wide">Kalkan Restaurant GmbH</p>
              <p>Friedrichstraße 142</p>
              <p>10117 Berlin Mitte, Deutschland</p>
              <p className="pt-2 text-xs text-gray-400">
                Betreiberin des Restaurants <em>Kalkan Restaurant</em> und des angeschlossenen Online-Bestell- & Lieferservices.
              </p>
            </div>
          </section>

          {/* 2. Vertretungsberechtigte & Handelsregister */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>2.</span> Vertretung & Registereintrag
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-1">
                <span className="text-xs font-bold text-white">Vertreten durch</span>
                <p className="text-xs text-gray-300">Geschäftsführung: Kalkan Restaurant Management</p>
              </div>
              <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-1">
                <span className="text-xs font-bold text-white">Handelsregister</span>
                <p className="text-xs text-gray-300">Registergericht: Amtsgericht Charlottenburg (Berlin)</p>
                <p className="text-xs font-mono text-[#d6ad65]">Registernummer: HRB 248912 B</p>
              </div>
            </div>
          </section>

          {/* 3. Kontakt & Kommunikation */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>3.</span> Kontakt
            </h2>
            <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-1 text-xs">
              <p><strong className="text-white">Telefon:</strong> +49 30 9876 5432</p>
              <p><strong className="text-white">E-Mail:</strong> <a href="mailto:kontakt@kalkan-restaurant.de" className="text-[#d6ad65] underline">kontakt@kalkan-restaurant.de</a></p>
              <p><strong className="text-white">Website:</strong> <a href="https://www.kalkan-restaurant.de" className="text-[#d6ad65] underline">www.kalkan-restaurant.de</a></p>
            </div>
          </section>

          {/* 4. Umsatzsteuer & Aufsichtsbehörde */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>4.</span> Steuer-ID & Zuständige Aufsichtsbehörde
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-1">
                <span className="text-xs font-bold text-white">Umsatzsteuer-Identifikationsnummer</span>
                <p className="text-xs text-gray-300">gemäß § 27 a Umsatzsteuergesetz (UStG):</p>
                <p className="text-xs font-mono text-[#d6ad65]">DE 349 812 765</p>
              </div>
              <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-1">
                <span className="text-xs font-bold text-white">Zuständige Aufsichtsbehörde</span>
                <p className="text-xs text-gray-300">
                  Bezirksamt Mitte von Berlin<br />
                  Ordnungsamt / Fachbereich Gewerbe & Lebensmittelaufsicht<br />
                  Karl-Marx-Allee 31, 10178 Berlin
                </p>
              </div>
            </div>
          </section>

          {/* 5. Verbraucherstreitbeilegung (§ 36 VSBG) & EU-Streitschlichtung */}
          <section className="space-y-3 border-t border-white/10 pt-6">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#d6ad65]" />
              <span>5.</span> Verbraucherstreitbeilegung (§ 36 VSBG) & EU-Streitschlichtung
            </h2>
            <div className="space-y-3">
              <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-bold text-white">Information gemäß § 36 VSBG (Verbraucherstreitbeilegungsgesetz)</h3>
                <p className="text-xs text-gray-300">
                  Die Kalkan Restaurant GmbH ist <strong>weder bereit noch verpflichtet</strong>, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
                </p>
              </div>

              <div className="bg-[#181824] border border-white/10 rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-bold text-white">Online-Streitbeilegung (OS-Plattform)</h3>
                <p className="text-xs text-gray-300">
                  Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit, die Sie unter folgendem Link finden:{' '}
                  <a
                    href="https://ec.europa.eu/consumers/odr/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#d6ad65] underline inline-flex items-center gap-1"
                  >
                    https://ec.europa.eu/consumers/odr/ <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
                <p className="text-xs text-gray-400">
                  Unsere Kontakt-E-Mail-Adresse lautet: <a href="mailto:kontakt@kalkan-restaurant.de" className="text-[#d6ad65] underline">kontakt@kalkan-restaurant.de</a>
                </p>
              </div>
            </div>
          </section>

          {/* 6. Haftung für Inhalte (Disclaimer nach DDG & DSA) */}
          <section className="space-y-3 border-t border-white/10 pt-6">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>6.</span> Haftung für Inhalte
            </h2>
            <p>
              Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach den Regelungen des Digital Services Act (DSA, VO (EU) 2022/2065) sowie §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen permanent zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
            </p>
            <p>
              Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
            </p>
          </section>

          {/* 7. Haftung für Links */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>7.</span> Haftung für externe Links
            </h2>
            <p>
              Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich.
            </p>
            <p>
              Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar. Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links unverzüglich entfernen.
            </p>
          </section>

          {/* 8. Urheberrecht */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>8.</span> Urheberrecht & Geistiges Eigentum
            </h2>
            <p>
              Die durch die Kalkan Restaurant GmbH erstellten Inhalte, Marken, Logos, Texte, Grafiken und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der vorherigen schriftlichen Zustimmung des jeweiligen Rechteinhabers.
            </p>
            <p>
              Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter gewahrt und als solche kenntlich gemacht. Sollten Sie trotzdem auf eine potenzielle Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis an <a href="mailto:kontakt@kalkan-restaurant.de" className="text-[#d6ad65] underline">kontakt@kalkan-restaurant.de</a>. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte unverzüglich entfernen.
            </p>
          </section>

          {/* 9. Bildnachweise & Lizenzen */}
          <section className="space-y-3 border-t border-white/10 pt-6">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#d6ad65]" />
              <span>9.</span> Bildnachweise & Lizenzangaben (§ 13 UrhG)
            </h2>
            <p>
              Gemäß § 13 Urheberrechtsgesetz (UrhG) weisen wir auf die Urheberschaft der auf dieser Webpräsenz verwendeten Bild- und Grafikmaterialien hin:
            </p>
            <div className="bg-[#181824] border border-white/10 rounded-2xl p-5 space-y-3 text-xs">
              <div>
                <strong className="text-white block mb-0.5">Kalkan Restaurant Brand & Hero Visuals:</strong>
                <p className="text-gray-400">
                  Logo-Design, Torii-Emblem und 3D-Präsentationswelten sind urheberrechtlich geschützte Eigengestaltungen der Kalkan Restaurant GmbH.
                </p>
              </div>

              <div className="border-t border-white/5 pt-2">
                <strong className="text-white block mb-0.5">Kulinarische Speisenfotografie (Gourmet Burgers, Sushi & Bowls):</strong>
                <ul className="list-disc pl-5 space-y-1 text-gray-400 marker:text-[#d6ad65]">
                  <li>Gourmet Wagyu & Truffle Burger Fotografie: Eigenerstellung & lizenziert via Unsplash / Pexels (CC0 / Pexels License).</li>
                  <li>Handcrafted Sushi & Dragon Rolls: Eigenerstellung & lizenziert via Unsplash / Pexels.</li>
                  <li>Fresh Fusion Salads & Bowls: Eigenerstellung & lizenziert via Unsplash / Pexels.</li>
                </ul>
              </div>

              <div className="border-t border-white/5 pt-2">
                <strong className="text-white block mb-0.5">Icons & Webgrafiken:</strong>
                <p className="text-gray-400">
                  Lucide Icons (lizenziert unter ISC License) • UI-Komponenten und Vektorgrafiken lizenziert über die jeweiligen Rechteinhaber.
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#d6ad65] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Zurück zur Startseite
          </Link>

          <div className="flex items-center gap-4 text-xs text-gray-400">
            <Link href="/datenschutz" className="hover:text-white transition-colors">
              Datenschutzerklärung
            </Link>
            <span>•</span>
            <Link href="/agb" className="hover:text-white transition-colors">
              AGB & Bestellbedingungen
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-white transition-colors">
              Kontakt & VIP Club
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
