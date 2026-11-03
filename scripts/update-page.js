const fs = require('fs');
const file = 'c:/Users/yunus/Desktop/restaurant/src/app/page.tsx';
let s = fs.readFileSync(file, 'utf8');

// 1. Remove scroll-linked shade hook from top
const oldHook = `  const [shade, setShade] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setShade(Math.min(0.8, (window.scrollY / 650) * 0.8)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);`;

if (s.includes(oldHook)) {
  s = s.replace(oldHook, '');
}

// 2. Replace root div and hero + categories block with the exact original color showcase
const startMarker = '<div className="relative isolate min-h-screen text-[#f5f1e9] selection:bg-[#d6ad65] selection:text-black">';
const endMarker = '      {/* 5. INTERACTIVE ONLINE ORDERING PLATFORM (#menu) */}';

const startIndex = s.indexOf(startMarker);
const endIndex = s.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  throw new Error(`Markers not found: start=${startIndex}, end=${endIndex}`);
}

const newShowcaseBlock = `<div className="min-h-screen bg-[#070709] bg-[url('/images/page-bg-seamless.jpg')] bg-repeat-y bg-top text-[#f5f1e9] selection:bg-[#d6ad65] selection:text-black relative">
      
      {/* 1. CRYSTAL-CLEAR TOP NAVIGATION */}
      <Navbar
        onSearchClick={() => setSearchModalOpen(true)}
        onOrderNowClick={() => scrollToMenu()}
        onOffersClick={() => setDealsModalOpen(true)}
      />

      {/* 2. THE AUTHENTIC CINEMATIC MASTER SHOWCASE (100% ORIGINAL COLORS) */}
      <section className="relative w-full pt-20 overflow-hidden">
        {/* High-Resolution Master Artwork in Full Original HDR Glory */}
        <div className="relative w-full max-w-[2048px] mx-auto aspect-[16/9] shadow-2xl">
          <img
            src="/images/master-mockup-exact.jpg"
            alt="KAIRO FUSION – A Fusion of Flavor"
            className="w-full h-full object-cover object-top filter brightness-[1.03] contrast-[1.02]"
          />

          {/* Interactive Button Hotspots placed with pixel precision */}
          {/* Button 1: Unsere Speisekarte -> */}
          <button
            type="button"
            onClick={() => scrollToMenu()}
            className="absolute left-[5.4%] top-[40.5%] w-[13.5%] h-[5.2%] rounded-full opacity-0 hover:opacity-100 bg-[#d6ad65]/20 border border-[#d6ad65] shadow-[0_0_25px_rgba(214,173,101,0.6)] transition-all cursor-pointer"
            title="Unsere Speisekarte entdecken"
          >
            <span className="sr-only">Unsere Speisekarte</span>
          </button>

          {/* Button 2: Video ansehen */}
          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            className="absolute left-[20.2%] top-[40.5%] w-[10%] h-[5.2%] rounded-full opacity-0 hover:opacity-100 bg-white/15 border border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all cursor-pointer"
            title="Video ansehen"
          >
            <span className="sr-only">Video ansehen</span>
          </button>

          {/* Category Card 1: Burgers */}
          <div
            onClick={() => scrollToMenu('burgers')}
            className="absolute left-[28.5%] top-[70%] w-[19%] h-[25%] rounded-3xl opacity-0 hover:opacity-100 bg-[#d6ad65]/10 border-2 border-[#d6ad65] shadow-[0_0_30px_rgba(214,173,101,0.5)] transition-all cursor-pointer"
            title="Gourmet Burgers entdecken"
          >
            <span className="sr-only">Burgers</span>
          </div>

          {/* Category Card 2: Sushi */}
          <div
            onClick={() => scrollToMenu('sushi')}
            className="absolute left-[50.5%] top-[70%] w-[19%] h-[25%] rounded-3xl opacity-0 hover:opacity-100 bg-[#b51f32]/10 border-2 border-[#b51f32] shadow-[0_0_30px_rgba(181,31,50,0.5)] transition-all cursor-pointer"
            title="Sushi & Rolls entdecken"
          >
            <span className="sr-only">Sushi</span>
          </div>

          {/* Category Card 3: Salads */}
          <div
            onClick={() => scrollToMenu('salads')}
            className="absolute left-[72.5%] top-[70%] w-[19%] h-[25%] rounded-3xl opacity-0 hover:opacity-100 bg-emerald-500/10 border-2 border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.5)] transition-all cursor-pointer"
            title="Fresh Salads entdecken"
          >
            <span className="sr-only">Salads</span>
          </div>

          {/* Alle Gerichte entdecken Button */}
          <button
            type="button"
            onClick={() => scrollToMenu('all')}
            className="absolute left-[6.5%] top-[87%] w-[14%] h-[5.2%] rounded-full opacity-0 hover:opacity-100 bg-white/10 border border-[#d6ad65] shadow-[0_0_20px_rgba(214,173,101,0.5)] transition-all cursor-pointer"
            title="Alle Gerichte anzeigen"
          >
            <span className="sr-only">Alle Gerichte entdecken</span>
          </button>
        </div>
      </section>

`;

s = s.slice(0, startIndex) + newShowcaseBlock + s.slice(endIndex);

// 3. Update the Footer to be completely unified and extend the background
const oldFooterStart = '<footer id="contact"';
const oldFooterEnd = '</footer>';
const footerStartIndex = s.indexOf(oldFooterStart);
const footerEndIndex = s.indexOf(oldFooterEnd, footerStartIndex);

if (footerStartIndex !== -1 && footerEndIndex !== -1) {
  const newFooter = `<footer id="contact" className="relative overflow-hidden border-t border-[#d6ad65]/30 bg-gradient-to-b from-black/60 via-black/85 to-[#040406] py-16 text-xs text-gray-300">
        {/* Subtle decorative gold Seigaiha waves in footer */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-[radial-gradient(ellipse_at_bottom,rgba(214,173,101,0.1),transparent_70%)] pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12 relative z-10">
          
          {/* Centered Masterpiece 3D Logo */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 pb-6 border-b border-white/10">
            <img
              src="/images/logo-full.png"
              alt="KAIRO FUSION"
              className="w-72 sm:w-80 h-auto object-contain mix-blend-screen filter drop-shadow-[0_4px_30px_rgba(214,173,101,0.4)] transition-transform duration-300 hover:scale-105"
            />
            <p className="text-xs text-[#d6ad65] font-serif tracking-[0.25em] uppercase font-semibold">
              Burgers • Sushi • Fresh Salads — Berlin Mitte
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-white/10">
            <div className="space-y-2">
              <span className="font-serif text-base font-bold text-white tracking-wider block">
                KAIRO FUSION RESTAURANT
              </span>
              <p className="text-xs text-gray-300 leading-relaxed font-light">
                Friedrichstraße 142<br />
                10117 Berlin Mitte, Deutschland<br />
                Direkt am S+U Bahnhof Friedrichstraße
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-serif text-sm font-bold text-[#d6ad65] uppercase tracking-wider block">
                Öffnungszeiten
              </span>
              <p className="text-xs text-gray-300 leading-relaxed font-light">
                Montag – Sonntag: 11:30 – 23:00 Uhr<br />
                Warme Küche durchgehend bis 22:30 Uhr<br />
                Keine Ruhetage (365 Tage im Jahr geöffnet)
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-serif text-sm font-bold text-[#d6ad65] uppercase tracking-wider block">
                Kontakt & Reservierung
              </span>
              <p className="text-xs text-gray-300 leading-relaxed font-light">
                Telefon: +49 30 9876 5432<br />
                E-Mail: kontakt@kairo-fusion.de<br />
                Online-Bestellung & Lieferservice täglich verfügbar
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-400">
            <p>© {new Date().getFullYear()} KAIRO FUSION Gastronomie GmbH. Alle Rechte vorbehalten. Alle Preise inkl. 19% MwSt.</p>
            <div className="flex items-center gap-6">
              <Link href="/impressum" className="hover:text-[#d6ad65] transition-colors">
                Impressum
              </Link>
              <Link href="/datenschutz" className="hover:text-[#d6ad65] transition-colors">
                Datenschutz (DSGVO)
              </Link>
              <Link href="/agb" className="hover:text-[#d6ad65] transition-colors">
                AGB
              </Link>
              <Link href="/admin" className="text-gray-400 hover:text-[#d6ad65] transition-colors">
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
      </footer>`;

  s = s.slice(0, footerStartIndex) + newFooter + s.slice(footerEndIndex + oldFooterEnd.length);
}

fs.writeFileSync(file, s, 'utf8');
console.log('src/app/page.tsx updated successfully');

