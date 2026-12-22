import type { PickupSlot, SupportedLang } from './utils/bakeryLogic';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'bakery_owner' | 'admin' | 'courier';
  preferredLanguage: SupportedLang;
  governorateId: string;
  neighborhood: string;
  isDemo: boolean;
}

export interface Governorate {
  id: string;
  nameAr: string;
  nameEn: string;
  nameKu: string;
  lat: number;
  lng: number;
  isActive: boolean;
  deliveryBaseFeeIqd: number;
}

export interface Category {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  nameKu: string;
  sortOrder: number;
  createdByBakeryId?: number | null;
}

export interface Product {
  id: number;
  bakeryId: number;
  categoryId: string;
  nameAr: string;
  nameEn: string;
  nameKu: string;
  descriptionAr: string;
  descriptionEn: string;
  descriptionKu: string;
  imageUrl: string;
  priceIqd: number;
  stockQty: number;
  isAvailable: boolean;
  isPopular: boolean;
  unitLabel: string;
  dailyBaseline: number;
  bakeryNameAr?: string;
  bakeryNameEn?: string;
  bakeryNameKu?: string;
}

export interface Bakery {
  id: number;
  ownerUserId?: number | null;
  slug: string;
  nameAr: string;
  nameEn: string;
  nameKu: string;
  descriptionAr: string;
  descriptionEn: string;
  descriptionKu: string;
  coverImage: string;
  logoInitials: string;
  governorateId: string;
  city: string;
  neighborhood: string;
  addressAr: string;
  addressEn: string;
  addressKu: string;
  lat: number;
  lng: number;
  openingHours: string;
  holidays: string;
  prepTimeMin: number;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryFeeIqd: number;
  minOrderIqd: number;
  deliveryZones: string[];
  rating: number;
  reviewCount: number;
  status: 'open' | 'closed' | 'paused';
  approvalStatus: 'approved' | 'pending' | 'rejected';
  isVerified: boolean;
  isDemo: boolean;
  hourlyCapacity: number;
  distanceKm?: number;
  recommendationScore?: number;
  recommendationReasons?: string[];
  productCount?: number;
  popularProducts?: Product[];
}

export interface Review {
  id: number;
  bakeryId: number;
  rating: number;
  comment: string;
  customerName: string;
  createdAt: string;
}

export interface OrderItem {
  id?: number;
  productId: number;
  productNameAr: string;
  productNameEn: string;
  productNameKu: string;
  unitPriceIqd: number;
  quantity: number;
  lineTotalIqd: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerUserId: number;
  bakeryId: number;
  bakeryNameAr?: string;
  bakeryNameEn?: string;
  bakeryNameKu?: string;
  bakeryLat?: number;
  bakeryLng?: number;
  orderMode: 'immediate' | 'scheduled';
  fulfillmentType: 'pickup' | 'delivery';
  scheduledDate?: string | null;
  scheduledSlot?: string | null;
  status: string;
  rejectionReason?: string | null;
  paymentMethod: 'cash' | 'electronic_demo';
  paymentStatus: 'pending' | 'demo_paid';
  subtotalIqd: number;
  deliveryFeeIqd: number;
  totalIqd: number;
  estimatedPrepMin: number;
  deliveryAddress: string;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  customerNotes: string;
  customerName: string;
  customerPhone: string;
  courierName?: string | null;
  isDemo: boolean;
  createdAt: string;
  items: OrderItem[];
}

export interface CartLine {
  product: Product;
  bakeryId: number;
  bakeryNameAr: string;
  bakeryNameEn: string;
  bakeryNameKu: string;
  deliveryFeeIqd: number;
  minOrderIqd: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  quantity: number;
}

export interface BakeryDetailPayload {
  bakery: Bakery;
  products: Product[];
  reviews: Review[];
  slots: PickupSlot[];
}

export interface RealMapBakery {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  governorateId: string;
}

export type AppView = 'home' | 'bakery' | 'map' | 'orders' | 'owner' | 'admin';
