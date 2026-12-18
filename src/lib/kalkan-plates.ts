import { Product } from './types';

export interface SignatureDish {
  id: string;
  name: string;
  jp: string;
  description: string;
  ingredients: string[];
  colors: [string, string, string];
  price: number;
  profile: {
    umami: number;
    freshness: number;
    richness: number;
  };
  calories: string;
  pieces: string;
  image?: string;
  videoUrl?: string;
}

export const SIGNATURE_DISHES: SignatureDish[] = [
  {
    id: 'kalkan-sig-salmon',
    name: 'Salmon Sensation',
    jp: 'サーモン極',
    description:
      'Seidige norwegische Lachsscheiben auf warmem Koshihikari-Reis, verfeinert mit geröstetem Sesam und knackigen Frühlingszwiebeln.',
    ingredients: ['Lachs', 'Shari-Reis', 'Gerösteter Sesam', 'Frühlingszwiebeln'],
    colors: ['#C84C32', '#FF9671', '#FFE2CE'],
    price: 16.9,
    profile: { umami: 88, freshness: 96, richness: 78 },
    calories: '310 kcal',
    pieces: '6 Stk.',
  },
  {
    id: 'kalkan-sig-tuna',
    name: 'Crimson Tuna',
    jp: '本鮪の赤身',
    description:
      'Tiefrotes Blauflossen-Thunfisch-Sashimi, zart auf der Zunge schmelzend, serviert mit frisch geriebenem Wasabi, Ingwer und gereifter Sojasoße.',
    ingredients: ['Blauflossen-Thunfisch', 'Frischer Wasabi', 'Ingwer', 'Gereifte Soja'],
    colors: ['#480C19', '#A5223D', '#F0A4AE'],
    price: 21.5,
    profile: { umami: 97, freshness: 94, richness: 72 },
    calories: '260 kcal',
    pieces: '5 Stk.',
  },
  {
    id: 'kalkan-sig-emerald',
    name: 'Emerald Dragon',
    jp: '翡翠ドラゴン',
    description:
      'Cremige Hass-Avocado und knackige Gurke auf in Nori gerolltem Sushi-Reis, gekrönt mit goldbraun geröstetem Sesam.',
    ingredients: ['Avocado', 'Gurke', 'Knuspriges Nori', 'Reis', 'Sesam'],
    colors: ['#183D27', '#72994D', '#D9E9B8'],
    price: 15.9,
    profile: { umami: 74, freshness: 99, richness: 82 },
    calories: '295 kcal',
    pieces: '8 Stk.',
  },
  {
    id: 'kalkan-sig-tempura',
    name: 'Golden Tempura',
    jp: '黄金の海老天',
    description:
      'Federleichte Panko-Tigergarnelen-Tempura, glasiert mit feiner Yuzu-Mayonnaise und zarten Frühlingszwiebeln.',
    ingredients: ['Tigergarnelen', 'Panko', 'Frühlingszwiebeln', 'Yuzu-Mayo'],
    colors: ['#99501D', '#E9A43C', '#FFE5AD'],
    price: 18.5,
    profile: { umami: 85, freshness: 80, richness: 94 },
    calories: '410 kcal',
    pieces: '6 Stk.',
  },
  {
    id: 'kalkan-sig-midnight',
    name: 'Midnight Maki',
    jp: '漆黒の巻物',
    description:
      'Schwarzer Reis und geröstetes Nori gerollt um zarten Lachs und reife Avocado, bestäubt mit schwarzem Sesam.',
    ingredients: ['Schwarzer Reis', 'Geröstetes Nori', 'Lachs', 'Avocado', 'Schwarzer Sesam'],
    colors: ['#121212', '#38343C', '#A69AAF'],
    price: 17.9,
    profile: { umami: 91, freshness: 89, richness: 86 },
    calories: '340 kcal',
    pieces: '8 Stk.',
  },
  {
    id: 'kalkan-sig-tokyo',
    name: 'Tokyo Signature',
    jp: '東京おまかせ',
    description:
      'Das Meisterwerk des Küchenchefs: saisonale Sashimi-Rosette, süße Garnele, eingelegter Ingwer und essbare Blüten.',
    ingredients: ['Chef-Sashimi', 'Süße Garnele', 'Ingwer', 'Essbare Blüten'],
    colors: ['#721D22', '#C5A46D', '#F5E9D5'],
    price: 26.9,
    profile: { umami: 99, freshness: 98, richness: 90 },
    calories: '460 kcal',
    pieces: '12 Stk.',
  },
];

export function signatureToProduct(dish: SignatureDish): Product {
  return {
    id: dish.id,
    name: dish.name,
    nameEn: dish.name,
    nameTr: dish.name,
    description: dish.description,
    descriptionEn: dish.description,
    descriptionTr: dish.description,
    price: dish.price,
    categoryId: 'sushi',
    image: dish.image || '/images/orig-card-sushi.jpg',
    tags: ['chef-choice', 'bestseller'],
    allergens: ['Fisch', 'Sesam', 'Soja'],
    isAvailable: true,
    isFeatured: true,
    weight: dish.pieces,
    sortOrder: 1,
    createdAt: new Date().toISOString(),
  };
}

let uidCounter = 0;

export function renderPlateSvg(dish: Pick<SignatureDish, 'name' | 'colors'>, uidSuffix?: string): string {
  const [a, b, c] = dish.colors;
  const u = uidSuffix || `u${++uidCounter}`;
  const t = dish.name.toLowerCase();
  const f = `url(#t${u})`;

  const G = (x: number | string, y: number | string, r: number | string, l: string) =>
    `<circle cx='${x}' cy='${y}' r='${r}' fill='${l}'/>`;

  const dots = (n: number, x: number, y: number, R: number, l: string, z: number) =>
    Array.from({ length: n }, (_, k) =>
      G(
        (x + Math.cos(k * 2.4) * R * (((k % 4) + 1) / 4)).toFixed(1),
        (y + Math.sin(k * 2.4) * R * (((k % 3) + 1) / 3)).toFixed(1),
        z,
        l
      )
    ).join('');

  const mk = (
    x: number,
    y: number,
    r: number,
    o: string,
    i: string,
    n: string,
    rc?: string,
    dc?: string
  ) =>
    G(x, y, r, o) +
    G(x, y, r * 0.82, rc || '#FFF1DC') +
    G(x, y, r * 0.52, i) +
    G(x + r * 0.1, y - r * 0.08, r * 0.2, n) +
    dots(7, x, y, r * 0.8, dc || '#fff', 1.1);

  const sticks = `<path d='M24 170L176 150M28 182L180 160' stroke='#C5A46D' stroke-width='3' opacity='.6' stroke-linecap='round'/>`;

  const base = `<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><defs><radialGradient id='p${u}' cx='.4' cy='.35'><stop offset='.55' stop-color='#1d1713'/><stop offset='1' stop-color='#050403'/></radialGradient><linearGradient id='t${u}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${c}'/><stop offset='.45' stop-color='${b}'/><stop offset='1' stop-color='${a}'/></linearGradient></defs><circle cx='100' cy='100' r='98' fill='url(#p${u})' stroke='#C5A46D' stroke-opacity='.38' stroke-width='1.5'/><path d='M22 62A86 86 0 0 1 98 14' stroke='#fff' stroke-opacity='.22' stroke-width='2.5' fill='none' stroke-linecap='round'/><circle cx='100' cy='100' r='82' fill='none' stroke='#C5A46D' stroke-opacity='.12' stroke-width='1'/>`;

  let inner = '';

  if (/tokyo|signature/.test(t)) {
    inner =
      G(100, 100, 34, '#FF9671') +
      [26, 19, 12, 6]
        .map((r) => `<circle cx='100' cy='100' r='${r}' fill='none' stroke='#FFE2CE' stroke-width='3'/>`)
        .join('') +
      [0, 1, 2, 3, 4, 5]
        .map((k) => {
          const q = k * 1.047;
          const x = 100 + Math.cos(q) * 50;
          const y = 100 + Math.sin(q) * 50;
          return `<ellipse cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' rx='15' ry='9' transform='rotate(${(q * 57.3).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})' fill='${k % 2 ? '#A5223D' : '#FF9671'}'/>`;
        })
        .join('') +
      G(100, 100, 5, '#C84C32') +
      G(48, 48, 7, '#f4d35e') +
      G(152, 48, 7, '#b88be0') +
      G(48, 152, 7, '#b88be0') +
      G(152, 152, 7, '#f4d35e');
  } else if (/emerald|dragon/.test(t)) {
    inner =
      [
        [62, 76],
        [110, 66],
        [150, 94],
        [80, 128],
        [130, 130],
      ]
        .map(([x, y]) => mk(x, y, 25, a, c, b))
        .join('') + sticks;
  } else if (/maki|midnight/.test(t)) {
    inner = [
      [58, 72],
      [100, 66],
      [142, 72],
      [58, 124],
      [100, 130],
      [142, 124],
    ]
      .map(([x, y]) => mk(x, y, 20, '#0b0b0c', '#FF9671', '#72994D', '#2c2833', '#bbb'))
      .join('');
  } else if (/tuna/.test(t)) {
    inner =
      [0, 1, 2, 3, 4]
        .map(
          (k) =>
            `<g transform='rotate(14 100 100)'><rect x='${38 + k * 22}' y='52' width='34' height='90' rx='10' fill='${f}'/><rect x='${44 + k * 22}' y='60' width='5' height='60' rx='2.5' fill='#fff' opacity='.28'/></g>`
        )
        .join('') +
      `<ellipse cx='150' cy='162' rx='16' ry='10' fill='#7aa05a'/>` +
      G(56, 162, 8, '#F0A4AE') +
      G(64, 168, 6, '#e58a9a');
  } else if (/tempura|golden/.test(t)) {
    inner =
      [
        [66, 92],
        [100, 86],
        [134, 92],
      ]
        .map(
          ([x, y]) =>
            `<g transform='rotate(18 ${x} ${y})'><ellipse cx='${x}' cy='${y}' rx='17' ry='44' fill='${f}'/><path d='M${x - 9} ${y + 38}l9 24 9-24z' fill='#C84C32'/><path d='M${x - 10} ${y - 18}q10 6 20 0M${x - 11} ${y - 4}q11 6 22 0M${x - 10} ${y + 10}q10 6 20 0' stroke='${a}' stroke-opacity='.55' stroke-width='2' fill='none'/></g>`
        )
        .join('') +
      `<path d='M44 158q9-12 18 0t18 0t18 0t18 0t18 0' stroke='#fff' stroke-width='3.5' fill='none' stroke-linecap='round'/>` +
      dots(14, 100, 100, 70, '#FFE5AD', 1.6);
  } else {
    inner =
      [
        [62, 80],
        [124, 72],
        [94, 128],
      ]
        .map(
          ([x, y]) =>
            `<g transform='translate(${x} ${y}) scale(1.2)'><rect x='-26' y='-4' width='52' height='28' rx='14' fill='#FFF1DC'/><path d='M-31 2Q0-34 31 2Q25 18 0 18Q-25 18-31 2Z' fill='${f}'/><path d='M-18 0Q0-14 18 0M-14 8Q0-4 14 8' stroke='#FFE2CE' stroke-width='2.2' fill='none'/></g>`
        )
        .join('') +
      dots(12, 100, 100, 60, '#FFF1DC', 1.4) +
      `<ellipse cx='158' cy='150' rx='12' ry='8' fill='#7aa05a'/>`;
  }

  return base + inner + '</svg>';
}
