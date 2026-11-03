const fs = require('fs');
const path = require('path');

const pageFile = path.join(__dirname, '..', 'src', 'app', 'page.tsx');
let s = fs.readFileSync(pageFile, 'utf8');

// Replace the top showcase section with the exact previous hero block that the user loved
const heroBlock = fs.readFileSync('C:/Users/yunus/.gemini/antigravity/brain/060b9530-8995-4fd6-9ae7-135d962195cc/scratch/hero-block.tsx', 'utf8');

const startTarget = '<div className="min-h-screen bg-[#070709] bg-[url(\'/images/page-bg-seamless.jpg\')]';
const endTarget = '{/* 5. INTERACTIVE ONLINE ORDERING PLATFORM (#menu) */}';

const startIndex = s.indexOf(startTarget);
const endIndex = s.indexOf(endTarget);

if (startIndex === -1 || endIndex === -1) {
  throw new Error(`Failed to find markers: start=${startIndex}, end=${endIndex}`);
}

const cleanUpper = `<div className="min-h-screen bg-[#060607] text-[#f5f1e9] selection:bg-[#d6ad65] selection:text-black relative">
      
      {/* 1. CRYSTAL-CLEAR TOP NAVIGATION */}
      <Navbar
        onSearchClick={() => setSearchModalOpen(true)}
        onOrderNowClick={() => scrollToMenu()}
        onOffersClick={() => setDealsModalOpen(true)}
      />

${heroBlock}
      `;

s = s.slice(0, startIndex) + cleanUpper + s.slice(endIndex);

// Make sure hero-bg uses the graded image with object-[65%_30%]
s = s.replace("src=\"/images/hero-bg.jpg\"\n            alt=\"\"\n            className=\"w-full h-full object-cover object-[70%_center]\"", "src=\"/images/hero-bg.jpg\"\n            alt=\"KAIRO FUSION\"\n            className=\"w-full h-full object-cover object-[65%_30%]\"");

// Update the Footer so the image extends to the footer and makes the site unified
const footerStart = '<footer id="contact"';
const footerEnd = '</footer>';
const fStartIndex = s.indexOf(footerStart);
const fEndIndex = s.indexOf(footerEnd, fStartIndex);

if (fStartIndex !== -1 && fEndIndex !== -1) {
  const unifiedFooter = `<footer id="contact" className="relative overflow-hidden border-t border-[#d6ad65]/30 bg-[#060608] py-16 text-xs text-gray-300">
        {/* Seamless background extension down into the footer */}
        <div className="absolute inset-0 z-0 opacity-25 pointer-events-none">
          <img
            src="/images/hero-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-bottom filter blur-[0.5px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-[#060608]/70 to-[#060608]/90" />
        </div>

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

  s = s.slice(0, fStartIndex) + unifiedFooter + s.slice(fEndIndex + footerEnd.length);
}

fs.writeFileSync(pageFile, s, 'utf8');
console.log('Restored perfect page.tsx successfully');
