export type CategoryId = 'burgers' | 'sushi' | 'salads' | 'starters' | 'drinks' | 'desserts' | 'offers' | string;

export interface ProductOption {
  id: string;
  name: string;
  priceDelta: number;
}

export interface ProductOptionGroup {
  id: string;
  title: string;
  required: boolean;
  options: ProductOption[];
}

export interface ProductExtra {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  nameEn?: string;
  nameTr?: string;
  description: string;
  descriptionEn?: string;
  descriptionTr?: string;
  price: number;
  discountPrice?: number;
  categoryId: CategoryId;
  image: string;
  videoUrl?: string;
  images?: string[];
  tags: ('bestseller' | 'vegan' | 'vegetarian' | 'spicy' | 'new' | 'chef-choice')[];
  allergens: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  weight?: string;
  optionGroups?: ProductOptionGroup[];
  extras?: ProductExtra[];
  sortOrder: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  nameEn?: string;
  nameTr?: string;
  slug: string;
  image?: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CartItemOption {
  groupId: string;
  groupTitle: string;
  optionId: string;
  optionName: string;
  priceDelta: number;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  selectedOptions: CartItemOption[];
  selectedExtras: ProductExtra[];
  itemTotal: number;
  notes?: string;
}

export type OrderStatus =
  | 'Neue Bestellung'
  | 'Bestätigt'
  | 'In Zubereitung'
  | 'Unterwegs'
  | 'Abgeschlossen'
  | 'Storniert';

export type PaymentMethod = 'cash' | 'stripe' | 'paypal' | 'restaurant';
export type DeliveryType = 'delivery' | 'pickup';

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  street: string;
  houseNumber: string;
  zipCode: string;
  city: string;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerInfo;
  deliveryType: DeliveryType;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'failed';
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  validUntil: string;
  isActive: boolean;
  usageCount: number;
}

export interface RestaurantSettings {
  restaurantName: string;
  slogan: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  zipCode: string;
  openingHours: string;
  holidays: string;
  deliveryAreas: string[];
  minOrderAmount: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  allowDelivery: boolean;
  allowPickup: boolean;
  isOpen: boolean;
  currency: string;
  vatRate: number; // e.g. 19 for 19%
}

export interface SignatureDishConfig {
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

export interface SiteSectionsConfig {
  loader?: boolean;
  tour?: boolean;
  assembly?: boolean;
  signatures?: boolean;
  fullMenu?: boolean;
  rollBuilder?: boolean;
  finale?: boolean;
}

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  heroBadge: string;
  aboutTitle: string;
  aboutText: string;
  aboutHighlight: string;
  announcementText: string;
  announcementActive: boolean;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  whatsappUrl?: string;
  telegramUrl?: string;
  linkedinUrl?: string;
  // Admin-editable images & homepage texts (optional: defaults used when empty)
  logoImage?: string;
  headerLogo?: string;
  footerLogo?: string;
  heroImage?: string;
  heroImage2?: string;
  heroBanners?: string[];
  categoryCards?: HomeCategoryCard[];
  specialtiesBadge?: string;
  specialtiesTitle?: string;
  specialtiesText?: string;
  footerText?: string;
  // Kalkan next-gen interactive CMS fields
  brandName?: string;
  brandTagline?: string;
  brandSubtitle?: string;
  assemblyTitle?: string;
  fullMenuTitle?: string;
  rollBuilderTitle?: string;
  finaleTitle?: string;
  tourVideoUrl?: string;
  sections?: SiteSectionsConfig;
  signatureDishes?: SignatureDishConfig[];
  horizontalDishes?: SignatureDishConfig[];
}

export interface HomeCategoryCard {
  id: string; // category id to scroll to
  title: string;
  image: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  name?: string;
  email: string;
  phone?: string;
  subscribedEmail: boolean;
  subscribedSms: boolean;
  consentTimestamp: string;
  confirmed: boolean;
}


