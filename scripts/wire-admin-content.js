const fs = require('fs');
const f = 'src/app/page.tsx';
let s = fs.readFileSync(f, 'utf8');

// 1. Category cards -> admin data
const start = s.indexOf("            {[\n              {\n                id: 'burgers',\n                title: 'Burgers',");
const endMarker = '            ].map((cat) => (';
const end = s.indexOf(endMarker, start);
if (start < 0 || end < 0) {
  console.log('cards NOT FOUND', start, end);
} else {
  s =
    s.slice(0, start) +
    '            {categoryCards.map((c) => ({\n              ...c,\n              count: `${products.filter((p) => p.categoryId === c.id).length} Gerichte`,\n            })).map((cat) => (' +
    s.slice(end + endMarker.length);
}

// 2. Footer logo
s = s.replace('src="/images/exact-header-logo-transparent.png"', 'src={siteContent?.logoImage || DEFAULT_LOGO}');
s = s.replace(
  'className="h-14 w-auto object-contain filter drop-shadow-[0_2px_14px_rgba(214,173,101,0.4)]"',
  'className="h-14 w-auto object-contain"'
);

// 3. Footer address / hours / phone / text
s = s.replace(
  /(<div className="text-\[11px\] text-\[#d6ad65\]">\s*)Friedrichstraße 142, 10117 Berlin Mitte(\s*<\/div>)/,
  "$1{settings ? `${settings.address}, ${settings.zipCode} ${settings.city}` : 'Friedrichstraße 142, 10117 Berlin Mitte'}$2"
);
s = s.replace(
  '<p className="text-gray-300">Mo – So: 11:30 – 23:00 Uhr</p>',
  "<p className=\"text-gray-300\">{settings?.openingHours || 'Mo – So: 11:30 – 23:00 Uhr'}</p>"
);
s = s.replace(
  '<p className="text-base font-bold text-[#d6ad65] font-mono">+49 30 9876 5432</p>',
  "<p className=\"text-base font-bold text-[#d6ad65] font-mono\">{settings?.phone || '+49 30 9876 5432'}</p>"
);
s = s.replace(
  /(<p className="text-xs text-gray-400 leading-relaxed">\s*)KAIRO FUSION – Die perfekte Verschmelzung aus traditioneller japanischer Handwerkskunst und modernen Gourmet-Burgern in Berlin Mitte\.(\s*<\/p>)/,
  "$1{siteContent?.footerText || 'KAIRO FUSION – Die perfekte Verschmelzung aus traditioneller japanischer Handwerkskunst und modernen Gourmet-Burgern in Berlin Mitte.'}$2"
);

fs.writeFileSync(f, s, 'utf8');
console.log({
  cards: s.includes('categoryCards.map'),
  logo: s.includes('siteContent?.logoImage'),
  address: s.includes('settings.zipCode'),
  hours: s.includes('settings?.openingHours'),
  phone: s.includes('settings?.phone'),
  footerText: s.includes('siteContent?.footerText'),
});

