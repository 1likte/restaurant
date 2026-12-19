import { SignatureDish } from './kalkan-plates';

const CATEGORY_DE_MAP: Record<string, string> = {
  'gourmet burgers': 'Gourmet-Burger',
  'sushi & rolls': 'Sushi & Rollen',
  'sushi & maki rolls': 'Sushi & Maki-Rollen',
  'fresh salads': 'Frische Salate',
  'fresh asian salads': 'Frische asiatische Salate',
  'starters & bites': 'Vorspeisen & Snacks',
  'drinks & cocktails': 'Getränke & Cocktails',
  'artisan desserts': 'Desserts',
  'special offers': 'Spezialangebote',
};

const TAG_DE_MAP: Record<string, string> = {
  bestseller: 'Bestseller',
  'chef-choice': 'Chef-Empfehlung',
  spicy: 'Scharf',
  vegan: 'Vegan',
  vegetarian: 'Vegetarisch',
  new: 'Neu',
};

const INGREDIENT_DE_MAP: Record<string, string> = {
  salmon: 'Lachs',
  'seasoned rice': 'Shari-Reis',
  'toasted sesame': 'Gerösteter Sesam',
  scallions: 'Frühlingszwiebeln',
  'snow crab': 'Schneekrabbe',
  cheese: 'Frischkäse',
  'salmon tartare': 'Lachs-Tatar',
  cucumber: 'Gurke',
  'ponzu sauce': 'Ponzu-Soße',
  'cheese mayo': 'Frischkäse-Mayo',
  'tiger shrimp': 'Tigergarnelen',
  'yuzu mayo': 'Yuzu-Mayo',
  'sushi rice': 'Sushi-Reis',
  sesame: 'Sesam',
  scallops: 'Jakobsmuscheln',
  shrimp: 'Garnelen',
  squid: 'Tintenfisch',
  'sweet sesame chili sauce': 'Süße Sesam-Chili-Soße',
  'seasonal greens': 'Saisonaler Salat',
  'bluefin tuna': 'Blauflossen-Thunfisch',
  'fresh wasabi': 'Frischer Wasabi',
  'pickled ginger': 'Eingelegter Ingwer',
  'aged soy': 'Gereifte Sojasoße',
  'black rice': 'Schwarzer Reis',
  'roasted nori': 'Geröstetes Nori',
  'black sesame': 'Schwarzer Sesam',
  'chef sashimi': 'Chef-Sashimi',
  'sweet shrimp': 'Süße Garnele',
  ginger: 'Ingwer',
  'edible flowers': 'Essbare Blüten',
  'crisp nori': 'Knuspriges Nori',
  rice: 'Reis',
};

const DESCRIPTION_DE_MAP: Record<string, string> = {
  'silky norwegian salmon slices draped over warm seasoned koshihikari rice, finished with toasted sesame and crisp scallions.':
    'Seidige norwegische Lachsscheiben auf warmem Koshihikari-Reis, verfeinert mit geröstetem Sesam und knackigen Frühlingszwiebeln.',
  'silky salmon tartare, sweet snow crab, ripe mango, and crisp cucumber tossed in bright ponzu sauce, finished with creamy cheese mayo, tobiko, and fresh wasabi.':
    'Zartes Lachs-Tatar, süße Schneekrabbe, reife Mango und knackige Gurke in frischer Ponzu-Soße, vollendet mit cremiger Frischkäse-Mayo, Tobiko und frischem Wasabi.',
  'feather-light panko tiger shrimp tempura glazed with a delicate ribbon of yuzu mayonnaise and fine spring scallions.':
    'Federleichte Panko-Tigergarnelen-Tempura, glasiert mit feiner Yuzu-Mayonnaise und zarten Frühlingszwiebeln.',
  'silky fresh salmon and creamy cheese rolled with crisp cucumber and seasoned sushi rice, finished with toasted sesame and scallions.':
    'Zarter frischer Lachs und cremiger Frischkäse gerollt mit knackiger Gurke und gewürztem Sushi-Reis, verfeinert mit geröstetem Sesam und Frühlingszwiebeln.',
  'scallops, shrimp, and squid cooked in a sweet sesame chili sauce, served with seasonal greens.':
    'Jakobsmuscheln, Garnelen und Tintenfisch in süßer Sesam-Chili-Soße, serviert mit saisonalem Salat.',
  'deep-red bluefin tuna sashimi cut to melt-in-mouth perfection, served with freshly grated wasabi, pickled ginger, and aged soy droplets.':
    'Tiefrotes Blauflossen-Thunfisch-Sashimi, zart auf der Zunge schmelzend, serviert mit frisch geriebenem Wasabi, eingelegtem Ingwer und gereifter Sojasoße.',
  'creamy hass avocado and crisp cucumber layered over nori-wrapped sushi rice, crowned with golden toasted sesame.':
    'Cremige Hass-Avocado und knackige Gurke auf in Nori gerolltem Sushi-Reis, gekrönt mit goldbraun geröstetem Sesam.',
  'forbidden black rice and roasted nori rolled around silky salmon and ripe avocado, dusted with charcoal black sesame.':
    'Schwarzer Reis und geröstetes Nori gerollt um zarten Lachs und reife Avocado, bestäubt mit schwarzem Sesam.',
  'the chef’s crown jewel: seasonal sashimi rosette, sweet shrimp, pickled ginger, and delicate edible blossoms.':
    'Das Meisterwerk des Küchenchefs: saisonale Sashimi-Rosette, süße Garnele, eingelegter Ingwer und essbare Blüten.',
};

const DISH_NAME_DE_MAP: Record<string, string> = {
  'warm seafood salad': 'Warmer Meeresfrüchte-Salat',
};

export function localizeCategoryDe(name: string): string {
  if (!name) return name;
  return CATEGORY_DE_MAP[name.trim().toLowerCase()] || name;
}

export function localizeTagDe(tag: string): string {
  if (!tag) return tag;
  return TAG_DE_MAP[tag.trim().toLowerCase()] || tag;
}

export function localizePiecesDe(pieces: string): string {
  if (!pieces) return pieces;
  return pieces.replace(/\bpcs\b/gi, 'Stk.');
}

export function localizeDishDe(dish: SignatureDish): SignatureDish {
  const nameKey = dish.name.trim().toLowerCase();
  const descKey = dish.description.trim().toLowerCase();
  return {
    ...dish,
    name: DISH_NAME_DE_MAP[nameKey] || dish.name,
    description: DESCRIPTION_DE_MAP[descKey] || dish.description,
    ingredients: (dish.ingredients || []).map(
      (ing) => INGREDIENT_DE_MAP[ing.trim().toLowerCase()] || ing
    ),
    pieces: localizePiecesDe(dish.pieces || ''),
  };
}
