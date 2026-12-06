export type Language = "ar" | "en";
export type Theme = "light" | "dark";

export interface Category {
  _id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr?: string;
  descriptionEn?: string;
  image: string;
  order: number;
  isActive: boolean;
}

export interface Merchant {
  _id: string;
  name: string;
  phone?: string;
  notes?: string;
  isActive: boolean;
}

export interface ProductColor {
  nameAr: string;
  nameEn: string;
  hex: string;
}

export interface ProductAttachment {
  url: string;
  name: string;
  type: "image" | "video";
}

export interface ProductVariant {
  size: string;
  color: string;
  stock: number;
  sku?: string;
}

export interface Product {
  _id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  sku: string;
  descriptionAr: string;
  descriptionEn: string;
  materialAr?: string;
  materialEn?: string;
  category: Category | string;
  merchant?: Merchant | string | null;
  price: number;
  salePrice?: number | null;
  images: string[];
  attachments?: ProductAttachment[];
  colors: ProductColor[];
  sizes: string[];
  variants: ProductVariant[];
  totalStock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isPublished: boolean;
  sizeGuideNotesAr?: string;
  sizeGuideNotesEn?: string;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  image: string;
  price: number;
  salePrice?: number | null;
  size: string;
  colorAr: string;
  colorEn: string;
  colorHex: string;
  quantity: number;
  maxStock: number;
}

export type OrderStatus =
  | "new"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    fullName: string;
    phone: string;
    city: string;
    area: string;
    address: string;
    notes?: string;
  };
  items: {
    product: string;
    productNameAr: string;
    productNameEn: string;
    productSlug: string;
    productImage: string;
    sku: string;
    size: string;
    colorAr: string;
    colorEn: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shippingFee: number;
  total: number;
  currency: string;
  paymentMethod: "cod";
  status: OrderStatus;
  internalNotes: string;
  createdAt: string;
}

export interface StoreSettings {
  storeNameAr: string;
  storeNameEn: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  addressAr: string;
  addressEn: string;
  socialLinks: {
    instagram: string;
    tiktok: string;
    facebook: string;
    snapchat: string;
  };
  shippingFee: number;
  freeShippingThreshold: number;
  currency: string;
  currencySymbolAr: string;
  currencySymbolEn: string;
  announcementAr: string;
  announcementEn: string;
  homepageSections: {
    showAnnouncement: boolean;
    showFeaturedCollections: boolean;
    showNewArrivals: boolean;
    showBestSellers: boolean;
    showEditorialSection: boolean;
    showTestimonials: boolean;
    showNewsletter: boolean;
  };
  policies: {
    shippingAr: string;
    shippingEn: string;
    returnsAr: string;
    returnsEn: string;
    privacyAr: string;
    privacyEn: string;
    termsAr: string;
    termsEn: string;
  };
  chatbot: {
    enabled: boolean;
    provider: string;
    model: string;
    welcomeMessageAr: string;
    welcomeMessageEn: string;
    suggestedQuestionsAr: string[];
    suggestedQuestionsEn: string[];
    approvedKnowledgeAr: string;
    approvedKnowledgeEn: string;
  };
}

export interface FAQItem {
  _id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  category: string;
  order: number;
  isPublished: boolean;
}
