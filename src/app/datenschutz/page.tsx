import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Lock, Eye, Mail, Phone, MapPin, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function DatenschutzPage() {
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
            <ShieldCheck className="w-8 h-8 text-[#d6ad65]" />
            <div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white tracking-wide">
                Datenschutzerklärung (DSGVO)
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                Kalkan Restaurant GmbH • Gültig ab {new Date().getFullYear()} • Konform mit DSGVO, TDDDG & UWG
              </p>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-[#181824] border border-[#d6ad65]/20 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-gray-300">
          <Lock className="w-5 h-5 text-[#d6ad65] shrink-0 mt-0.5" />
          <p>
            Wir behandeln Ihre personenbezogenen Daten vertraulich und entsprechend den gesetzlichen Datenschutzvorschriften der Europäischen Datenschutz-Grundverordnung (DSGVO), des Bundesdatenschutzgesetzes (BDSG) sowie des Telekommunikation-Digitale-Dienste-Datenschutz-Gesetzes (TDDDG).
          </p>
        </div>

        {/* Legal Text Sections */}
        <div className="space-y-8 text-xs sm:text-sm leading-relaxed text-gray-300">
          
          {/* 1. Verantwortliche Stelle */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>1.</span> Verantwortliche Stelle
            </h2>
            <p>
              Verantwortlicher im Sinne der Datenschutzgesetze, insbesondere der EU-Datenschutz-Grundverordnung (DSGVO), für den Betrieb dieser Website und des Bestellservices ist:
            </p>
            <div className="bg-[#181824] border border-white/10 rounded-xl p-4 text-xs space-y-1 text-gray-200">
              <p className="font-bold text-white text-sm">Kalkan Restaurant GmbH</p>
              <p>Friedrichstraße 142, 10117 Berlin Mitte, Deutschland</p>
              <p>Vertreten durch die Geschäftsführung: Kalkan Restaurant Management</p>
              <p>Registergericht: Amtsgericht Charlottenburg (Berlin) • HRB 248912 B</p>
              <p>Telefon: +49 30 9876 5432</p>
              <p>E-Mail für allgemeine Anfragen: <a href="mailto:kontakt@kalkan-restaurant.de" className="text-[#d6ad65] underline">kontakt@kalkan-restaurant.de</a></p>
              <p>E-Mail für Datenschutzbelange: <a href="mailto:datenschutz@kalkan-restaurant.de" className="text-[#d6ad65] underline">datenschutz@kalkan-restaurant.de</a></p>
              <p>Website: <a href="https://www.kalkan-restaurant.de" className="text-[#d6ad65] underline">www.kalkan-restaurant.de</a></p>
            </div>
          </section>

          {/* 2. Ihre Betroffenenrechte */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>2.</span> Ihre Betroffenenrechte nach der DSGVO
            </h2>
            <p>
              Sie können unter den oben angegebenen Kontaktdaten jederzeit unentgeltlich folgende gesetzliche Rechte ausüben:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 marker:text-[#d6ad65]">
              <li><strong>Recht auf Auskunft (Art. 15 DSGVO):</strong> Auskunft über Ihre bei uns gespeicherten personenbezogenen Daten und deren Verarbeitung.</li>
              <li><strong>Recht auf Berichtigung (Art. 16 DSGVO):</strong> Unverzügliche Berichtigung unrichtiger oder Vervollständigung unvollständiger Daten.</li>
              <li><strong>Recht auf Löschung (Art. 17 DSGVO):</strong> Löschung Ihrer bei uns gespeicherten Daten („Recht auf Vergessenwerden“), sofern keine gesetzlichen Aufbewahrungspflichten (z.B. nach HGB oder AO) entgegenstehen.</li>
              <li><strong>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO):</strong> Einschränkung der Datenverarbeitung, falls wir Ihre Daten aus rechtlichen Gründen noch nicht löschen dürfen.</li>
              <li><strong>Recht auf Datenübertragbarkeit (Art. 20 DSGVO):</strong> Erhalt Ihrer Daten in einem strukturierten, gängigen und maschinenlesbaren Format, sofern Sie in die Verarbeitung eingewilligt haben oder ein Vertrag besteht.</li>
              <li><strong>Widerspruchsrecht (Art. 21 DSGVO):</strong> Widerspruch gegen die Verarbeitung Ihrer Daten, die auf Grundlage unseres berechtigten Interesses (Art. 6 Abs. 1 lit. f DSGVO) erfolgt, insbesondere bei Direktwerbung.</li>
              <li><strong>Widerruf von Einwilligungen (Art. 7 Abs. 3 DSGVO):</strong> Sofern Sie uns eine Einwilligung erteilt haben (z.B. für den Kalkan VIP Club Newsletter oder SMS), können Sie diese jederzeit mit Wirkung für die Zukunft formlos widerrufen.</li>
            </ul>
            <div className="bg-[#181824] border border-white/5 rounded-xl p-4 mt-2">
              <h3 className="text-xs font-bold text-white mb-1">Beschwerderecht bei der zuständigen Aufsichtsbehörde (Art. 77 DSGVO)</h3>
              <p className="text-xs text-gray-400">
                Sie haben das Recht, sich bei Beschwerden an die für uns zuständige Landesdatenschutzbehörde zu wenden:
              </p>
              <p className="text-xs text-white font-medium mt-1">
                Berliner Beauftragte für Datenschutz und Informationsfreiheit<br />
                Alt-Moabit 59-61, 10555 Berlin<br />
                Telefon: +49 (0)30 13889-0 • E-Mail: mailbox@datenschutz-berlin.de • Web: <a href="https://www.datenschutz-berlin.de" target="_blank" rel="noreferrer" className="text-[#d6ad65] underline">www.datenschutz-berlin.de</a>
              </p>
            </div>
          </section>

          {/* 3. Server-Logfiles beim Besuch der Website */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>3.</span> Erfassung von Zugriffsdaten & Server-Logfiles
            </h2>
            <p>
              Beim reinen informatorischen Besuch unserer Website erfassen unsere Webserver automatisch Informationen allgemeiner Natur, die Ihr Browser an uns übermittelt (Server-Logfiles). Hierzu zählen:
            </p>
            <ul className="list-disc pl-5 space-y-1 marker:text-[#d6ad65]">
              <li>Browsertyp und Browserversion</li>
              <li>Verwendetes Betriebssystem Ihres Endgeräts</li>
              <li>Referrer URL (die zuvor besuchte Seite)</li>
              <li>Hostname des zugreifenden Rechners bzw. IP-Adresse (in der Regel anonymisiert/gekürzt)</li>
              <li>Datum und Uhrzeit der Serveranfrage und übertragene Datenmenge</li>
            </ul>
            <p>
              <strong>Zweck & Rechtsgrundlage:</strong> Die Verarbeitung erfolgt gemäß <strong>Art. 6 Abs. 1 lit. f DSGVO</strong> auf Basis unseres berechtigten Interesses an der Stabilität, Funktionsfähigkeit und Abwehr von Cyber-Angriffen (z.B. DDoS-Schutz). Wir ziehen aus diesen Protokolldaten keine Rückschlüsse auf Ihre Person. Die Logfiles werden nach spätestens 7 bis 14 Tagen automatisch gelöscht.
            </p>
          </section>

          {/* 4. Cookies & Lokale Speicherung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>4.</span> Cookies und lokaler Speicher (§ 25 TDDDG & DSGVO)
            </h2>
            <p>
              Unsere Website verwendet Cookies und lokale Speichertechnologien (Local Storage). Cookies sind kleine Textdateien, die Ihr Webbrowser auf Ihrem Endgerät speichert. Sie dienen dazu, Ihren Warenkorb während des Bestellprozesses aufrechtzuerhalten und unser Angebot nutzerfreundlich zu gestalten.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="bg-[#181824] border border-white/10 rounded-xl p-3 space-y-1">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Technisch notwendige Cookies
                </span>
                <p className="text-xs text-gray-400">
                  Unbedingt erforderlich für den Warenkorb, den Checkout, die Sitzungssicherheit und die Sprachauswahl. Rechtsgrundlage: <strong>§ 25 Abs. 2 Nr. 2 TDDDG</strong> i.V.m. <strong>Art. 6 Abs. 1 lit. b bzw. f DSGVO</strong>. Hierfür ist keine gesonderte Einwilligung erforderlich.
                </p>
              </div>
              <div className="bg-[#181824] border border-white/10 rounded-xl p-3 space-y-1">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#d6ad65]" /> Analyse- & Komfort-Funktionen
                </span>
                <p className="text-xs text-gray-400">
                  Werden nur mit Ihrer ausdrücklichen und freiwilligen Einwilligung geladen (Rechtsgrundlage: <strong>§ 25 Abs. 1 TDDDG</strong> i.V.m. <strong>Art. 6 Abs. 1 lit. a DSGVO</strong>). Sie können Cookies jederzeit in Ihren Browsereinstellungen löschen oder deaktivieren.
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              <em>Hinweis: Implizite Einwilligungen (wie „durch Weitersurfen stimmen Sie zu“) wenden wir ausdrücklich nicht an, da sie gegen deutsches und europäisches Recht verstoßen (EuGH Planet49 / BGH Cookie-Urteil).</em>
            </p>
          </section>

          {/* 5. Online-Bestellungen & Essenslieferung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>5.</span> Abwicklung von Essenslieferungen & Take Away Bestellungen
            </h2>
            <p>
              Wenn Sie über unseren Webshop Speisen oder Getränke zur Lieferung oder Abholung bestellen, erfassen und verarbeiten wir die im Bestellformular angegebenen Daten:
            </p>
            <ul className="list-disc pl-5 space-y-1 marker:text-[#d6ad65]">
              <li>Vor- und Nachname des Bestellers</li>
              <li>Vollständige Lieferadresse (Straße, Hausnummer, PLZ, Ort, ggf. Etage/Anmerkung)</li>
              <li>E-Mail-Adresse (zum Versand der rechtlich vorgeschriebenen Bestell- und Eingangsbestätigung sowie Rechnung)</li>
              <li>Mobilfunk- bzw. Telefonnummer (ausschließlich zur Benachrichtigung des Lieferstatus, bei Lieferverzögerungen oder zur Abstimmung des Lieferzeitfensters durch den Kurier)</li>
              <li>Bestellte Speisen, Sonderwünsche (Allergene) und Zahlungsdaten</li>
            </ul>
            <p>
              <strong>Rechtsgrundlage:</strong> Die Verarbeitung erfolgt auf Basis von <strong>Art. 6 Abs. 1 lit. b DSGVO</strong> (Vertragserfüllung und Durchführung vorvertraglicher Maßnahmen).
            </p>
            <p>
              <strong>Empfänger der Daten:</strong> Eine Übermittlung Ihrer Daten erfolgt ausschließlich an von uns eingesetzte eigene Lieferkuriere bzw. vertrauenswürdige Auslieferungspartner, soweit dies zur Übergabe der Speisen erforderlich ist, sowie an Steuerberater zur Erfüllung steuerlicher Aufbewahrungspflichten (§ 147 AO, § 257 HGB).
            </p>
          </section>

          {/* 6. Liefergebiet-Prüfung & Google Maps */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>6.</span> Liefergebiet-Ermittlung & Kartendienste (Google Maps)
            </h2>
            <p>
              Um Ihnen vor Abgabe einer Bestellung anzuzeigen, ob Ihre Anschrift innerhalb unseres Liefergebiets (Berlin Mitte und angrenzende Bezirke) liegt, und um Lieferzeiten und Anfahrtsrouten unserer Kuriere optimal zu berechnen, binden wir Kartendienste und Geocoding-Schnittstellen (Google Maps / Google Places API) ein. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland.
            </p>
            <p>
              Hierbei kann die IP-Adresse und die von Ihnen eingegebene Adresse an Server von Google übermittelt werden. Die Einbindung erfolgt gemäß <strong>Art. 6 Abs. 1 lit. f DSGVO</strong> auf Grundlage unseres berechtigten Interesses an einer präzisen Adressvalidierung und transparenten Information über Lieferzeiten und -kosten. Google ist nach dem <em>EU-U.S. Data Privacy Framework (DPF)</em> zertifiziert, sodass ein angemessenes Datenschutzniveau gewährleistet ist. Weitere Informationen finden Sie in den <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noreferrer" className="text-[#d6ad65] underline">Datenschutzbestimmungen von Google</a>.
            </p>
          </section>

          {/* 7. Zahlungsarten & Bonitätsprüfung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>7.</span> Zahlungsabwicklung & Zahlungsmethoden
            </h2>
            <p>
              Zur Bezahlung Ihrer Bestellung bieten wir moderne, sichere Zahlungsmethoden an:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 marker:text-[#d6ad65]">
              <li><strong>Barzahlung (bei Lieferung oder Take Away):</strong> Es werden keine elektronischen Zahlungsdaten erhoben. Eine Bonitätsauskunft (z.B. SCHUFA) findet bei Barzahlung grundsätzlich nicht statt.</li>
              <li><strong>Online-Zahlung (Kreditkarte, Apple Pay, PayPal):</strong> Die Zahlungsabwicklung erfolgt verschlüsselt über zertifizierte Zahlungsdienstleister (z.B. Stripe Inc., PayPal Europe). Kalkan Restaurant speichert zu keinem Zeitpunkt vollständige Kreditkarten- oder Bankkontodaten auf eigenen Servern. Rechtsgrundlage ist <strong>Art. 6 Abs. 1 lit. b DSGVO</strong>.</li>
            </ul>
            <div className="bg-[#181824] border border-white/10 rounded-xl p-3 text-xs text-gray-400">
              <strong className="text-white">Transparenzhinweis zu Bonitätsprüfungen:</strong> Da wir bei Lieferungen keine ungesicherten Rechnungs- oder Lastschriftkäufe mit Zahlungsziel nach Lieferung anbieten, führen wir keine anlasslose Bonitätsabfrage bei Auskunfteien wie der SCHUFA Holding AG durch. Sollten künftig Zahlungsarten mit Kreditrisiko angeboten werden, erfolgt eine solche Auskunft nur nach vorheriger Information und auf Basis von Art. 6 Abs. 1 lit. f DSGVO.
            </div>
          </section>

          {/* 8. Betrugsprävention & Missbrauchsschutz */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>8.</span> Betrugsprävention & Schutz vor Scherzbestellungen
            </h2>
            <p>
              Zur Verhinderung von betrügerischen Aktivitäten, massenhaften Scherzbestellungen (Fake Orders) und Zahlungsausfällen behalten wir uns vor, bei ungewöhnlichen Vorgängen (z.B. auffällige Mehrfachbestellungen unter wechselnden Namen oder fingierten Adressen) eine Verifikation durchzuführen und ggf. einzelne Zahlungsarten einzuschränken.
            </p>
            <p>
              <strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO (Wahrnehmung berechtigter geschäftlicher Interessen zur Schadensabwendung und Missbrauchsbekämpfung).
            </p>
          </section>

          {/* 9. Lebensmittelsicherheit & Gesetzliche Rückverfolgbarkeit (Produktrückruf) */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>9.</span> Lebensmittelsicherheit & Gesetzliche Rückrufpflichten
            </h2>
            <p>
              Als gastronomischer Betrieb unterliegen wir strengen lebensmittelrechtlichen Vorgaben der Europäischen Union und der Bundesrepublik Deutschland, insbesondere der <strong>Verordnung (EG) Nr. 178/2002 (Basis-Lebensmittel-Verordnung)</strong>.
            </p>
            <p>
              Gemäß Art. 18 und Art. 19 VO (EG) Nr. 178/2002 sind wir gesetzlich verpflichtet, die Rückverfolgbarkeit von Lebensmitteln zu gewährleisten. Sollte es bei einer Charge von Rohwaren (z.B. Sushi-Fisch, Fleisch oder Frischezutaten) zu einem unvorhergesehenen Qualitätsmangel oder Produktrückruf kommen, verwenden wir die Bestelldaten (Name, Telefonnummer, E-Mail-Adresse), um betroffene Kunden unverzüglich und zielgerichtet zu warnen.
            </p>
            <p>
              <strong>Rechtsgrundlage:</strong> <strong>Art. 6 Abs. 1 lit. c DSGVO</strong> (Erfüllung einer rechtlichen Verpflichtung, der das Restaurant unterliegt) sowie <strong>Art. 6 Abs. 1 lit. d DSGVO</strong> (Schutz lebenswichtiger Interessen der betroffenen Personen).
            </p>
          </section>

          {/* 10. Werbung & Kalkan VIP Club (Newsletter / SMS) */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>10.</span> Direktwerbung & Kalkan VIP Club (Newsletter / SMS)
            </h2>
            <div className="space-y-3">
              <div>
                <h3 className="text-xs font-bold text-white mb-1">A. Freiwillige Anmeldung zum Kalkan VIP Club (Newsletter / SMS)</h3>
                <p>
                  Auf unserer Website und Kontaktseite können Sie sich für unseren exklusiven Kalkan VIP Club anmelden, um über Gourmet-Aktionen, Sonderangebote und Rabattcodes informiert zu werden. Die Anmeldung erfolgt über ein sicheres <strong>Double-Opt-In-Verfahren</strong>: Sie erhalten nach Eingabe Ihrer Daten eine Bestätigungsnachricht, in der Sie Ihre Einwilligung aktiv bestätigen müssen.
                </p>
                <p className="mt-1">
                  <strong>Rechtsgrundlage:</strong> <strong>Art. 6 Abs. 1 lit. a DSGVO</strong> i.V.m. <strong>§ 7 Abs. 2 Nr. 2 & 3 UWG</strong>. Die Einwilligung für E-Mail- und SMS-Benachrichtigungen wird getrennt und unabhängig voneinander abgefragt.
                </p>
                <p className="mt-1 text-xs text-[#d6ad65]">
                  <strong>Widerrufsrecht:</strong> Sie können Ihre Einwilligung zum Erhalt des Newsletters oder der SMS jederzeit mit Wirkung für die Zukunft widerrufen – beispielsweise über den Abmelde-Link am Ende jeder Werbe-E-Mail, per SMS-Stopp-Befehl oder formlos per E-Mail an <a href="mailto:kontakt@kalkan-restaurant.de" className="underline">kontakt@kalkan-restaurant.de</a>.
                </p>
              </div>

              <div className="pt-2 border-t border-white/5">
                <h3 className="text-xs font-bold text-white mb-1">B. Direktwerbung für bestehende Kunden (§ 7 Abs. 3 UWG)</h3>
                <p>
                  Wenn Sie bei uns Speisen bestellen und hierbei Ihre E-Mail-Adresse angeben, können wir diese verwenden, um Ihnen Informationen über eigene ähnliche Speisenangebote oder Neuheiten unseres Menüs zukommen zu lassen.
                </p>
                <p className="mt-1">
                  <strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO i.V.m. § 7 Abs. 3 UWG (Berechtigtes Interesse an Kundenbindung). Sie haben das Recht, dieser Verwendung Ihrer E-Mail-Adresse jederzeit ohne Angabe von Gründen zu widersprechen, ohne dass hierfür andere als die Übermittlungskosten nach den Basistarifen entstehen.
                </p>
              </div>
            </div>
          </section>

          {/* 11. Kontaktformular & Reservierungen */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>11.</span> Kontaktformular, Reservierungen & Feedback
            </h2>
            <p>
              Wenn Sie uns per Kontaktformular, E-Mail oder telefonisch Anfragen (z.B. Tischreservierung, Catering-Anfragen, Event-Buchungen oder Feedback) zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert.
            </p>
            <p>
              <strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. b DSGVO (sofern die Anfrage auf den Abschluss eines Vertrages abzielt) oder Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der schnellen und professionellen Beantwortung von Kundenanfragen).
            </p>
          </section>

          {/* 12. Bot-Schutz & Spam-Prävention (reCAPTCHA) */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>12.</span> Bot-Schutz & Spam-Prävention (Google reCAPTCHA)
            </h2>
            <p>
              Um unsere Webformulare (Kontakt, VIP-Club-Anmeldung, Checkout) vor missbräuchlicher automatisierter Spambot-Nutzung zu schützen, setzen wir Google reCAPTCHA ein (Anbieter: Google Ireland Limited, Dublin, Irland).
            </p>
            <p>
              Hierbei analysiert das System anhand von Verhaltensparametern (wie Mausbewegungen, Verweildauer, Browsereigenschaften und IP-Adresse), ob eine Eingabe durch einen menschlichen Nutzer oder einen Bot erfolgt.
            </p>
            <p>
              <strong>Rechtsgrundlage:</strong> <strong>Art. 6 Abs. 1 lit. f DSGVO</strong> (Berechtigtes Interesse an der Gewährleistung der IT-Sicherheit und der Abwehr von Spam und Denial-of-Service-Angriffen). Die Datenverarbeitung erfolgt unter Beachtung des EU-U.S. Data Privacy Frameworks.
            </p>
          </section>

          {/* 13. SSL-/TLS-Verschlüsselung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>13.</span> Datensicherheit & SSL-/TLS-Verschlüsselung
            </h2>
            <p>
              Diese Seite nutzt aus Sicherheitsgründen und zum Schutz der Übertragung vertraulicher Inhalte, wie zum Beispiel Bestellungen, Reservierungen oder Anfragen, die Sie an uns als Seitenbetreiber senden, eine <strong>256-Bit SSL/TLS-Verschlüsselung</strong>.
            </p>
            <p>
              Eine verschlüsselte Verbindung erkennen Sie daran, dass die Adresszeile des Browsers von „http://“ auf „https://“ wechselt und an dem Schloss-Symbol in Ihrer Browserzeile. Wenn die SSL- bzw. TLS-Verschlüsselung aktiviert ist, können die Daten, die Sie an uns übermitteln, nicht von Dritten mitgelesen werden.
            </p>
          </section>

          {/* 14. Dauer der Datenspeicherung */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>14.</span> Dauer der Speicherung personenbezogener Daten
            </h2>
            <p>
              Wir speichern Ihre personenbezogenen Daten nur so lange, wie dies zur Erreichung der hier genannten Zwecke erforderlich ist oder wie es die vom Gesetzgeber vorgesehenen vielfältigen Speicherfristen vorsehen:
            </p>
            <ul className="list-disc pl-5 space-y-1 marker:text-[#d6ad65]">
              <li>Bestell- und Abrechnungsdaten: Gemäß § 147 Abs. 3 AO und § 257 Abs. 4 HGB <strong>10 Jahre</strong> (steuerrechtliche und handelsrechtliche Aufbewahrungspflicht).</li>
              <li>Anfragen über das Kontaktformular: Bis zur endgültigen Erledigung des Anliegens, längstens jedoch 6 Monate nach Abschluss.</li>
              <li>Newsletter- & VIP-Club-Daten: Bis zum Widerruf Ihrer Einwilligung.</li>
            </ul>
          </section>

          {/* 15. Aktualität & Änderung dieser Datenschutzerklärung */}
          <section className="space-y-3 border-t border-white/10 pt-6">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#d6ad65] flex items-center gap-2">
              <span>15.</span> Aktualität und Änderung dieser Datenschutzerklärung
            </h2>
            <p>
              Durch die Weiterentwicklung unserer Website und Angebote oder aufgrund geänderter gesetzlicher beziehungsweise behördlicher Vorgaben kann es notwendig werden, diese Datenschutzerklärung anzupassen. Die jeweils aktuelle Datenschutzerklärung kann jederzeit auf dieser Website von Ihnen abgerufen und ausgedruckt werden.
            </p>
            <p className="text-xs text-gray-400">
              Stand: November {new Date().getFullYear()} • Kalkan Restaurant GmbH
            </p>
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
            <Link href="/impressum" className="hover:text-white transition-colors">
              Impressum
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
