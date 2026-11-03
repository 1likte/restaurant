import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, FileText, Scale } from 'lucide-react';

export default function AgbPage() {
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
            <Scale className="w-8 h-8 text-[#d6ad65]" />
            <div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white tracking-wide">
                Allgemeine Geschäftsbedingungen & Bestellbedingungen (AGB)
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                KAIRO FUSION Gastronomie GmbH • Stand: {new Date().getFullYear()}
              </p>
            </div>
          </div>
        </div>

        {/* Legal Text Sections */}
        <div className="space-y-8 text-xs sm:text-sm leading-relaxed text-gray-300">
          
          {/* I. Einführung & Geltungsbereich */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>I.</span> Einführung & Geltungsbereich
            </h2>
            <p>
              (1) Die folgenden Bestellbedingungen gelten für sämtliche Bestellungen von Speisen, Getränken und sonstigen Waren, die über den Online-Bestellservice der <strong>KAIRO FUSION Gastronomie GmbH</strong> (Friedrichstraße 142, 10117 Berlin Mitte, im Folgenden „Anbieterin“ genannt) aufgegeben werden.
            </p>
            <p>
              (2) Dies umfasst Bestellungen außerhalb der Geschäftsräume zur <strong>Lieferung an die vom Kunden angegebene Lieferadresse</strong> sowie zur <strong>Selbstabholung (Take Away)</strong> in den Geschäftsräumen unseres Restaurants.
            </p>
            <p>
              (3) Abweichende, entgegenstehende oder ergänzende Allgemeine Geschäftsbedingungen des Kunden werden nicht Vertragsbestandteil, es sei denn, ihrer Geltung wird ausdrücklich schriftlich zugestimmt.
            </p>
          </section>

          {/* II. Liefergebiete, Lieferzeit und Bereitstellung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>II.</span> Liefergebiete, Lieferzeit & Bereitstellung
            </h2>
            <p>
              (1) <strong>Liefergebiet:</strong> Die Lieferung erfolgt ausschließlich innerhalb der im Bestellprozess definierten Liefergebiete (u. a. Berlin Mitte und angrenzende Postleitzahlengebiete). Etwaige Lieferbeschränkungen oder Mindestbestellwerte werden dem Kunden im Bestellprozess vor Abgabe der Bestellung klar und deutlich angezeigt.
            </p>
            <p>
              (2) <strong>Lieferzeiten:</strong> Die durchschnittliche Lieferzeit beträgt circa 30 bis 60 Minuten. Die tatsächliche Lieferzeit hängt von externen Faktoren wie Verkehrsaufkommen, Witterungsverhältnissen sowie dem aktuellen Küchenaufkommen ab und beträgt in der Regel nicht mehr als 90 Minuten ab Bestellbestätigung.
            </p>
            <p>
              (3) <strong>Frische & Verderblichkeit:</strong> Kunden werden ausdrücklich darauf hingewiesen, dass es sich bei unseren Produkten um frisch zubereitete, leicht verderbliche Speisen (u. a. Sushi, Gourmet-Burgers, frische Salate) handelt, die für den sofortigen Verzehr bestimmt sind.
            </p>
            <p>
              (4) <strong>Take Away (Selbstabholung):</strong> Bei Bestellungen zur Selbstabholung wird die voraussichtliche Bereitstellungszeit (in der Regel ca. 15 bis 25 Minuten) in der Bestellübersicht angegeben. Der Kunde verpflichtet sich, die Ware pünktlich in unseren Geschäftsräumen in Empfang zu nehmen.
            </p>
          </section>

          {/* III. Vertragsschluss & Bestellvorgang */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>III.</span> Bereitstellung & Vertragsschluss
            </h2>
            <p>
              (1) <strong>Kein verbindliches Angebot:</strong> Das Einstellen von Waren auf der Webseite stellt kein verbindliches Angebot der Anbieterin im rechtlichen Sinne dar, sondern eine unverbindliche Aufforderung an den Kunden, eine Bestellung aufzugeben (invitatio ad offerendum).
            </p>
            <p>
              (2) <strong>Button-Lösung gemäß § 312j Abs. 3 BGB:</strong> Ein verbindliches Kaufangebot gibt der Kunde erst ab, indem er im abschließenden Bestellschritt auf die deutlich gekennzeichnete Schaltfläche <strong>„Zahlungspflichtig bestellen“</strong> klickt. Dieses Angebot umfasst alle zu diesem Zeitpunkt im virtuellen Warenkorb befindlichen Artikel.
            </p>
            <p>
              (3) <strong>Korrekturmöglichkeit:</strong> Der Kunde hat vor Absenden der Bestellung jederzeit die Möglichkeit, seine Angaben (Name, Anschrift, Zahlungsart, Artikelmenge, Notizen) zu überprüfen, zu ändern oder den Vorgang abzubrechen. Sämtliche Angaben müssen wahrheitsgemäß und vollständig sein.
            </p>
            <p>
              (4) <strong>Bestellbestätigung:</strong> Nach Eingang der Bestellung versendet die Anbieterin eine automatisierte Empfangsbestätigung per E-Mail bzw. zeigt einen Bestätigungsbildschirm mit Bestellnummer und Live-Tracker an. Der Kaufvertrag kommt zustande, sobald die Anbieterin die Annahme erklärt, mit der Zubereitung beginnt oder die Speisen zur Lieferung bzw. Abholung bereitstellt.
            </p>
            <p>
              (5) <strong>Ablehnungsvorbehalt:</strong> Die Anbieterin behält sich das Recht vor, Angebote im Einzelfall abzulehnen (z. B. bei Verdacht auf Missbrauch, Scherzbestellungen, unzutreffenden Kontaktdaten oder Nicht-Erreichbarkeit des Kunden).
            </p>
            <p>
              (6) <strong>Jugendschutz (§ 9 JuSchG):</strong> Bei Bestellungen, die alkoholische Getränke umfassen, versichert der Kunde, das gesetzlich vorgeschriebene Mindestalter (16 bzw. 18 Jahre) vollendet zu haben. Das Restaurant sowie die Lieferkurieren sind berechtigt, bei Übergabe eine Altersverifikation mittels amtlichem Lichtbildausweis zu fordern und die Übergabe bei Nichterfüllung ersatzlos zu verweigern.
            </p>
          </section>

          {/* IV. Preise, Versandkosten & Zahlung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>IV.</span> Preise, Lieferkosten & Zahlungsbedingungen
            </h2>
            <p>
              (1) Alle genannten Preise verstehen sich in Euro (€) und enthalten die jeweils gesetzlich gültige Mehrwertsteuer (19% bzw. ermäßigter Steuersatz für Speisen).
            </p>
            <p>
              (2) Etwaige Liefergebühren, Mindestbestellmengen oder Rabatte (z. B. durch Gutscheincodes wie KAIRO20) werden vor Abgabe der Bestellung transparent im Warenkorb ausgewiesen. Ab Erreichen des kostenfreien Lieferschwellenwerts entfallen die Lieferkosten.
            </p>
            <p>
              (3) <strong>Zahlungsmethoden:</strong> Dem Kunden stehen je nach Auswahl im Checkout verschiedene Zahlungsmethoden zur Verfügung:
            </p>
            <ul className="list-disc pl-6 space-y-1 text-gray-300">
              <li>Online-Zahlung: Kreditkarte (Visa, Mastercard, Amex), PayPal, Apple Pay, Google Pay.</li>
              <li>Barzahlung bei Lieferung (an den Kurier) oder bei Abholung im Restaurant.</li>
            </ul>
          </section>

          {/* V. Gesetzliches Widerrufsrecht & Ausschluss */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>V.</span> Gesetzliches Widerrufsrecht & Ausschluss nach § 312g BGB
            </h2>
            <div className="p-4 rounded-2xl bg-black/40 border border-[#d6ad65]/30 space-y-2">
              <p className="font-semibold text-white">
                Wichtiger rechtlicher Hinweis zum Ausschluss des Widerrufsrechts:
              </p>
              <p>
                Gemäß <strong>§ 312g Abs. 2 Nr. 2 BGB</strong> besteht das gesetzliche Widerrufsrecht <strong>nicht</strong> bei Verträgen zur Lieferung von Waren, die schnell verderben können oder deren Verfallsdatum schnell überschritten würde. Hierzu zählen frisch und individuell zubereitete Speisen und offene Getränke der KAIRO FUSION Gastronomie GmbH.
              </p>
              <p>
                Ein Widerrufsrecht besteht ferner gemäß <strong>§ 312g Abs. 2 Nr. 3 BGB</strong> nicht bei versiegelten Waren, die aus Gründen des Gesundheitsschutzes oder der Hygiene nicht zur Rückgabe geeignet sind, wenn ihre Versiegelung nach der Lieferung entfernt wurde.
              </p>
            </div>
            <p>
              <strong>Stornierung aus Kulanz:</strong> Eine kostenfreie Stornierung durch den Kunden ist nur solange möglich, wie in der Restaurantküche noch nicht mit der Zubereitung der Speisen begonnen wurde. Bitte kontaktieren Sie uns hierfür unverzüglich telefonisch unter +49 30 9876 5432.
            </p>
          </section>

          {/* VI. Gewährleistung & Haftung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>VI.</span> Mängelrechte & Haftung
            </h2>
            <p>
              (1) Es gelten die gesetzlichen Mängelgewährleistungsrechte. Sollte eine gelieferte Speise mangelhaft sein (z. B. unvollständig, falsch oder beschädigt), bitten wir um unverzügliche Kontaktaufnahme zur schnellen Nachlieferung oder Gutschrift.
            </p>
            <p>
              (2) Die Anbieterin haftet unbeschränkt für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit, die auf einer vorsätzlichen oder fahrlässigen Pflichtverletzung beruhen.
            </p>
          </section>

          {/* VII. Streitbeilegung & Schlussbestimmungen */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>VII.</span> Online-Streitbeilegung & Gerichtsstand
            </h2>
            <p>
              (1) Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit, die Sie unter{' '}
              <a
                href="https://ec.europa.eu/consumers/odr"
                target="_blank"
                rel="noreferrer"
                className="text-[#d6ad65] underline hover:text-white"
              >
                https://ec.europa.eu/consumers/odr
              </a>{' '}
              finden. Wir sind weder verpflichtet noch bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
            </p>
            <p>
              (2) Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts. Erfüllungsort und Gerichtsstand für alle Streitigkeiten ist Berlin Mitte, soweit gesetzlich zulässig.
            </p>
          </section>

        </div>

        {/* Back button */}
        <div className="pt-6 border-t border-white/10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#d6ad65] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all"
          >
            Zurück zum Restaurant
          </Link>
          <Link
            href="/contact"
            className="text-xs text-[#d6ad65] hover:underline"
          >
            Fragen zu den AGB? Kontaktieren Sie uns
          </Link>
        </div>

      </div>
    </div>
  );
}
