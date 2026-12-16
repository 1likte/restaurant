import fs from 'fs';
import path from 'path';
import {
  Product,
  Category,
  Order,
  Coupon,
  RestaurantSettings,
  SiteContent,
  ContactMessage,
  NewsletterSubscriber
} from './types';

interface DatabaseSchema {
  products: Product[];
  categories: Category[];
  orders: Order[];
  coupons: Coupon[];
  settings: RestaurantSettings;
  content: SiteContent;
  contactMessages?: ContactMessage[];
  newsletterSubscribers?: NewsletterSubscriber[];
}

const DB_PATH = path.join(process.cwd(), 'data', 'database.json');

const INITIAL_CATEGORIES: Category[] = [
  { id: 'burgers', name: 'Burgers', nameEn: 'Burgers', nameTr: 'Burgerler', slug: 'burgers', sortOrder: 1, isActive: true },
  { id: 'sushi', name: 'Sushi', nameEn: 'Sushi & Rolls', nameTr: 'Suşi', slug: 'sushi', sortOrder: 2, isActive: true },
  { id: 'salads', name: 'Salate', nameEn: 'Fresh Salads', nameTr: 'Salatalar', slug: 'salads', sortOrder: 3, isActive: true },
  { id: 'starters', name: 'Starters', nameEn: 'Starters & Bites', nameTr: 'Başlangıçlar', slug: 'starters', sortOrder: 4, isActive: true },
  { id: 'desserts', name: 'Desserts', nameEn: 'Artisan Desserts', nameTr: 'Tatlılar', slug: 'desserts', sortOrder: 5, isActive: true },
  { id: 'drinks', name: 'Getränke', nameEn: 'Drinks & Cocktails', nameTr: 'İçecekler', slug: 'drinks', sortOrder: 6, isActive: true },
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-deluxe-burger',
    name: 'Kalkan Deluxe Burger',
    nameEn: 'Kalkan Deluxe Burger',
    nameTr: 'Kalkan Deluxe Burger',
    description: 'Saftiges Rindfleisch, Cheddar, knuspriger Bacon, frischer Salat und unsere hausgemachte Kalkan Spezialsoße im Brioche-Bun.',
    descriptionEn: 'Juicy prime beef, cheddar, crispy bacon, fresh crisp lettuce and our signature Kalkan sauce in a toasted brioche bun.',
    descriptionTr: 'Sulu dana köfte, çedar peyniri, çıtır füme bacon, taze yeşillik ve özel ev yapımı Kalkan sosu.',
    price: 16.90,
    categoryId: 'burgers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller', 'chef-choice'],
    allergens: ['Gluten', 'Milch', 'Eier', 'Senf', 'Sesamsamen'],
    isAvailable: true,
    isFeatured: true,
    weight: '320g',
    sortOrder: 1,
    createdAt: new Date().toISOString(),
    optionGroups: [
      {
        id: 'bun-type',
        title: 'Bun-Wahl',
        required: true,
        options: [
          { id: 'brioche', name: 'Butter Brioche Bun', priceDelta: 0 },
          { id: 'black-sesame', name: 'Black Charcoal Bun', priceDelta: 0.80 },
        ],
      },
    ],
    extras: [
      { id: 'extra-cheese', name: 'Extra Cheddar Meltdown', price: 1.50 },
      { id: 'extra-bacon', name: 'Extra Knuspriger Bacon', price: 2.00 },
      { id: 'extra-truffle', name: 'Trüffel Mayo Dip', price: 1.50 },
    ],
  },
  {
    id: 'prod-rainbow-roll',
    name: 'Rainbow Roll',
    nameEn: 'Rainbow Roll (8 pcs)',
    nameTr: 'Gökkuşağı Rulo (8 Parça)',
    description: 'Frischer norwegischer Lachs, cremige Avocado, Gurke, feiner Schnittlauch, verfeinert mit geröstetem Sesam und Unagi-Glaze.',
    descriptionEn: 'Fresh Norwegian salmon, creamy avocado, crisp cucumber, chives, toasted sesame and sweet unagi drizzle.',
    descriptionTr: 'Taze Norveç somonu, avokado, salatalık, kavrulmuş susam ve tatlı unagi sosu.',
    price: 14.90,
    categoryId: 'sushi',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller'],
    allergens: ['Fische', 'Sojabohnen', 'Sesamsamen'],
    isAvailable: true,
    isFeatured: true,
    weight: '260g',
    sortOrder: 2,
    createdAt: new Date().toISOString(),
    extras: [
      { id: 'extra-wasabi', name: 'Frischer Wasabi', price: 1.50 },
      { id: 'extra-gari', name: 'Extra Ingwer (Gari)', price: 1.00 },
    ],
  },
  {
    id: 'prod-asian-salad',
    name: 'Asian Fresh Salad',
    nameEn: 'Asian Fresh Salad',
    nameTr: 'Taze Asya Salatası',
    description: 'Knackiger Edelsalat mit sonnengereifter Mango, Avocado, Edamame, Radieschen, Babyspinat und aromatischem Sesam-Limetten-Dressing.',
    descriptionEn: 'Crisp gourmet greens with sun-ripened mango, avocado, edamame, radishes, baby spinach and fragrant sesame lime dressing.',
    descriptionTr: 'Taze yeşillikler, mango dilimleri, avokado, edamame, turp ve narenciyeli susam sosu.',
    price: 12.90,
    categoryId: 'salads',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller', 'vegan'],
    allergens: ['Sesamsamen', 'Sojabohnen'],
    isAvailable: true,
    isFeatured: true,
    weight: '310g',
    sortOrder: 3,
    createdAt: new Date().toISOString(),
    extras: [
      { id: 'extra-salmon', name: 'Gegrillter Lachs (+80g)', price: 4.50 },
      { id: 'extra-tofu', name: 'Knuspriger Bio-Tofu', price: 2.50 },
    ],
  },
  {
    id: 'prod-wagyu-truffle',
    name: 'Tokyo Wagyu Truffle Burger',
    nameEn: 'Tokyo Wagyu Truffle Burger',
    nameTr: 'Tokyo Wagyu Trüflü Burger',
    description: '180g echtes Wagyu-Beef, schwarzer Trüffel-Mayo, karamellisierte Zwiebeln, geräucherter Scamorza-Käse und Wildkräutersalat.',
    descriptionEn: '180g authentic Wagyu beef, black truffle mayo, caramelized balsamic onions, smoked scamorza cheese and wild herbs.',
    descriptionTr: '180g orijinal Wagyu dana eti, siyah trüf mayonezi, karamelize soğan, isli scamorza peyniri.',
    price: 19.90,
    discountPrice: 17.90,
    categoryId: 'burgers',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller', 'chef-choice'],
    allergens: ['Gluten', 'Milch', 'Eier', 'Senf'],
    isAvailable: true,
    isFeatured: true,
    weight: '340g',
    sortOrder: 4,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-spicy-volcano',
    name: 'Spicy Volcano Tuna Roll',
    nameEn: 'Spicy Volcano Tuna Roll',
    nameTr: 'Acılı Volkan Ton Balığı Rulo',
    description: 'Gelbflossen-Thunfisch, Gurke, feurige Sriracha-Tobiko-Kaviar-Sauce, knuspriges Tempura-Crunch und Frühlingszwiebeln.',
    descriptionEn: 'Yellowfin tuna, cucumber, fiery sriracha tobiko caviar, crispy tempura crunch and scallions.',
    descriptionTr: 'Sarı yüzgeçli ton balığı, salatalık, acı sriracha-tobiko mayonez ve çıtır tempura gevreği.',
    price: 15.90,
    categoryId: 'sushi',
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?q=80&w=900&auto=format&fit=crop',
    tags: ['spicy'],
    allergens: ['Fische', 'Gluten', 'Eier', 'Sesamsamen'],
    isAvailable: true,
    isFeatured: true,
    weight: '270g',
    sortOrder: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-dragon-supreme',
    name: 'Dragon Roll Supreme',
    nameEn: 'Dragon Roll Supreme',
    nameTr: 'Dragon Roll Supreme',
    description: 'Knusprige Tempura-Garnele, samtiger Avocado-Mantel, süße Unagi-Aal-Glasur und goldener Sesam.',
    descriptionEn: 'Crispy tempura prawn wrapped in velvety avocado, sweet unagi eel reduction and golden toasted sesame.',
    descriptionTr: 'Çıtır tempura karides, avokado sargısı, tatlı unagi sosu ve altın susam taneleri.',
    price: 17.50,
    categoryId: 'sushi',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller'],
    allergens: ['Krebstiere', 'Gluten', 'Sojabohnen', 'Sesamsamen'],
    isAvailable: true,
    isFeatured: true,
    weight: '290g',
    sortOrder: 6,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-crispy-gyoza',
    name: 'Crispy Gyoza Dumplings (6 Stk.)',
    nameEn: 'Crispy Gyoza Dumplings (6 pcs)',
    nameTr: 'Çıtır Gyoza Mantı (6 Adet)',
    description: 'Japanische Teigtaschen mit saftiger Hähnchen- und Gemüsefüllung, kross gebraten mit süß-scharfem Soja-Chili-Dip.',
    descriptionEn: 'Pan-seared Japanese dumplings with chicken and garden vegetables, served with sweet chili soy reduction.',
    descriptionTr: 'Tavuk ve sebzeli Japon mantısı, altın sarısı kızarmış, tatlı acı soya sos eşliğinde.',
    price: 7.90,
    categoryId: 'starters',
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller'],
    allergens: ['Gluten', 'Sojabohnen', 'Sesamsamen'],
    isAvailable: true,
    isFeatured: false,
    weight: '190g',
    sortOrder: 7,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-edamame',
    name: 'Steamed Edamame & Sea Salt',
    nameEn: 'Steamed Edamame & Sea Salt',
    nameTr: 'Deniz Tuzlu Edamame',
    description: 'Dampfgegarte junge Sojabohnen in der Schote mit grobem Fleur de Sel Meersalz und Schichimi-Chili.',
    descriptionEn: 'Steamed young soybeans in the pod with coarse fleur de sel sea salt and Japanese chili pepper.',
    descriptionTr: 'Buharda taze soya fasulyesi, fleur de sel deniz tuzu ve shichimi biberi ile.',
    price: 5.90,
    categoryId: 'starters',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&auto=format&fit=crop',
    tags: ['vegan'],
    allergens: ['Sojabohnen'],
    isAvailable: true,
    isFeatured: false,
    weight: '150g',
    sortOrder: 8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-chocolate-lava',
    name: 'Chocolate Lava Cake',
    nameEn: 'Chocolate Lava Cake',
    nameTr: 'Sıcak Çikolatalı Kek',
    description: 'Warmer belgischer Schokoladenkuchen mit flüssigem Schoko-Kern, frischen Waldbeeren und Bourbon-Vanilleeis.',
    descriptionEn: 'Warm Belgian chocolate cake with a molten center, fresh wild forest berries and bourbon vanilla bean ice cream.',
    descriptionTr: 'İçi akışkan sıcak Belçika çikolatalı sufle kek, taze orman meyveleri ve vanilyalı dondurma.',
    price: 8.90,
    categoryId: 'desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller'],
    allergens: ['Gluten', 'Milch', 'Eier'],
    isAvailable: true,
    isFeatured: true,
    weight: '180g',
    sortOrder: 9,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-sakura-drink',
    name: 'Kalkan Sakura Yuzu Spritz',
    nameEn: 'Kalkan Sakura Yuzu Spritz',
    nameTr: 'Kalkan Sakura Yuzu Kokteyl',
    description: 'Japanische Yuzu-Zitrone, Kirschblüten-Essenz, Soda, frische Minze, Holunderblüte und Eis.',
    descriptionEn: 'Japanese yuzu citrus, wild sakura blossom essence, sparkling soda, fresh mint and ice.',
    descriptionTr: 'Japon yuzu narenciyesi, kiraz çiçeği özü, maden suyu ve taze nane.',
    price: 5.90,
    categoryId: 'drinks',
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?q=80&w=900&auto=format&fit=crop',
    tags: ['bestseller'],
    allergens: [],
    isAvailable: true,
    isFeatured: false,
    weight: '400ml',
    sortOrder: 10,
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_COUPONS: Coupon[] = [
  { code: 'KALKAN20', type: 'percent', value: 20, minOrder: 30, validUntil: '2027-12-31', isActive: true, usageCount: 28 },
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 20, validUntil: '2027-12-31', isActive: true, usageCount: 64 },
  { code: 'FUSION5', type: 'fixed', value: 5, minOrder: 25, validUntil: '2027-12-31', isActive: true, usageCount: 19 },
];

const INITIAL_SETTINGS: RestaurantSettings = {
  restaurantName: 'Kalkan Restaurant',
  slogan: 'A Fusion of Flavor • Burgers • Sushi • Fresh Salads',
  phone: '+49 30 9876 5432',
  email: 'kontakt@kalkan-restaurant.de',
  address: 'Friedrichstraße 142',
  city: 'Berlin',
  zipCode: '10117',
  openingHours: 'Montag – Sonntag: 11:30 – 23:00 Uhr',
  holidays: 'Keine Ruhetage (365 Tage geöffnet)',
  deliveryAreas: ['10115', '10117', '10178', '10119', '10435', '10557'],
  minOrderAmount: 20.0,
  deliveryFee: 2.90,
  freeDeliveryThreshold: 45.0,
  allowDelivery: true,
  allowPickup: true,
  isOpen: true,
  currency: '€',
  vatRate: 19,
};

const INITIAL_CONTENT: SiteContent = {
  heroTitle: 'A Fusion of Flavor',
  heroSubtitle: 'Discover the perfect harmony of Japanese culinary art and contemporary American gourmet flavors.',
  heroBadge: 'WELCOME TO Kalkan Restaurant',
  aboutTitle: 'Tradition trifft Moderne',
  aboutText: 'Kalkan Restaurant vereint zwei der faszinierendsten Küchen der Welt unter einem Dach. Inspiriert von den lebhaften Gassen Tokios und den legendären Burger-Lounges New Yorks kreieren unsere Chefköche außergewöhnliche Geschmackserlebnisse aus kompromisslos frischen Zutaten.',
  aboutHighlight: 'Täglich fangfrischer Fisch, 100% zertifiziertes Wagyu & Black Angus und hausgemachte Saucen nach Geheimrezept.',
  announcementText: '🔥 20% Rabatt mit dem Code KALKAN20 ab 30€ Bestellwert!',
  announcementActive: false,
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  tiktokUrl: 'https://tiktok.com',
};

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'KF-84291',
    customer: {
      name: 'Maximilian Weber',
      email: 'm.weber@example.de',
      phone: '+49 171 1234567',
      street: 'Unter den Linden',
      houseNumber: '24',
      zipCode: '10117',
      city: 'Berlin',
      notes: 'Bitte im 2. Stock klingeln',
    },
    deliveryType: 'delivery',
    paymentMethod: 'stripe',
    paymentStatus: 'paid',
    items: [
      {
        cartItemId: 'item-1',
        product: INITIAL_PRODUCTS[0],
        quantity: 1,
        selectedOptions: [],
        selectedExtras: [],
        itemTotal: 16.90,
      },
      {
        cartItemId: 'item-2',
        product: INITIAL_PRODUCTS[1],
        quantity: 1,
        selectedOptions: [],
        selectedExtras: [],
        itemTotal: 14.90,
      },
    ],
    subtotal: 31.80,
    deliveryFee: 2.90,
    discount: 0,
    total: 34.70,
    status: 'In Zubereitung',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const TMP_DB_PATH = path.join('/tmp', 'kalkan-database.json');
const REDIS_DB_KEY = 'kalkan_restaurant_db_v1';

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    '';
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

export function isCloudDbEnabled(): boolean {
  return getRedisConfig() !== null;
}

export async function redisGet(key: string): Promise<string | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['GET', key]),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  return typeof data.result === 'string' ? data.result : null;
}

export async function redisSet(key: string, value: string): Promise<boolean> {
  const cfg = getRedisConfig();
  if (!cfg) return false;
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', key, value]),
    cache: 'no-store',
  });
  if (!res.ok) {
    console.error('Upstash Redis SET failed:', res.status, await res.text().catch(() => ''));
    return false;
  }
  return true;
}

export async function getDatabaseAsync(): Promise<DatabaseSchema> {
  if (isCloudDbEnabled()) {
    try {
      const raw = await redisGet(REDIS_DB_KEY);
      if (raw) {
        return JSON.parse(raw) as DatabaseSchema;
      }
      // First run on cloud: seed Upstash Redis from bundled data/database.json
      const seed = getDatabase();
      await redisSet(REDIS_DB_KEY, JSON.stringify(seed));
      return seed;
    } catch (err) {
      console.error('Upstash Redis read error, falling back to bundled DB:', err);
    }
  }
  return getDatabase();
}

export async function saveDatabaseAsync(data: DatabaseSchema): Promise<void> {
  if (isCloudDbEnabled()) {
    const ok = await redisSet(REDIS_DB_KEY, JSON.stringify(data));
    if (!ok) {
      throw new Error('Failed to write database to Upstash Redis');
    }
    return;
  }
  saveDatabase(data);
}

export function getDatabase(): DatabaseSchema {
  try {
    if (process.env.VERCEL && fs.existsSync(TMP_DB_PATH)) {
      return JSON.parse(fs.readFileSync(TMP_DB_PATH, 'utf-8')) as DatabaseSchema;
    }
    if (!fs.existsSync(DB_PATH)) {
      const initialDb: DatabaseSchema = {
        products: INITIAL_PRODUCTS,
        categories: INITIAL_CATEGORIES,
        orders: INITIAL_ORDERS,
        coupons: INITIAL_COUPONS,
        settings: INITIAL_SETTINGS,
        content: INITIAL_CONTENT,
      };
      try {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
        fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
      } catch {
        // Read-only filesystem (e.g. Vercel)
      }
      return initialDb;
    }

    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    return parsed;
  } catch (error) {
    console.error('Database read error:', error);
    return {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      orders: INITIAL_ORDERS,
      coupons: INITIAL_COUPONS,
      settings: INITIAL_SETTINGS,
      content: INITIAL_CONTENT,
    };
  }
}

export function saveDatabase(data: DatabaseSchema): void {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error: any) {
    if (process.env.VERCEL || error?.code === 'EROFS' || error?.code === 'EACCES') {
      fs.writeFileSync(TMP_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
      return;
    }
    console.error('Database write error:', error);
    throw error;
  }
}
