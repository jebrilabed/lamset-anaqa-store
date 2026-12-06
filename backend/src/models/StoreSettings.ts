import mongoose, { Document, Schema } from "mongoose";

export interface IStoreSettings extends Document {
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
  newsletterSubscribers: string[];
  updatedAt: Date;
}

const storeSettingsSchema = new Schema<IStoreSettings>(
  {
    storeNameAr: { type: String, default: "لمسة أناقة" },
    storeNameEn: { type: String, default: "Lamset Anaqa" },
    logoUrl: { type: String, default: "/images/logo.png" },
    contactEmail: { type: String, default: "hello@lamsetanaqa.com" },
    contactPhone: { type: String, default: "+962 79 000 0000" },
    whatsappNumber: { type: String, default: "+962790000000" },
    addressAr: { type: String, default: "عمّان، الأردن — الدوار الخامس" },
    addressEn: { type: String, default: "Amman, Jordan — 5th Circle" },
    socialLinks: {
      instagram: { type: String, default: "https://instagram.com/lamsetanaqa" },
      tiktok: { type: String, default: "https://tiktok.com/@lamsetanaqa" },
      facebook: { type: String, default: "https://facebook.com/lamsetanaqa" },
      snapchat: { type: String, default: "" },
    },
    shippingFee: { type: Number, default: 4, min: 0 },
    freeShippingThreshold: { type: Number, default: 75, min: 0 },
    currency: { type: String, default: "ILS" },
    currencySymbolAr: { type: String, default: "₪" },
    currencySymbolEn: { type: String, default: "₪" },
    announcementAr: {
      type: String,
      default: "توصيل مجاني للطلبات فوق 75 ₪ • الدفع عند الاستلام متاح لجميع المناطق",
    },
    announcementEn: {
      type: String,
      default: "Complimentary delivery on orders over 75 JOD • Cash on Delivery available",
    },
    homepageSections: {
      showAnnouncement: { type: Boolean, default: true },
      showFeaturedCollections: { type: Boolean, default: true },
      showNewArrivals: { type: Boolean, default: true },
      showBestSellers: { type: Boolean, default: true },
      showEditorialSection: { type: Boolean, default: true },
      showTestimonials: { type: Boolean, default: true },
      showNewsletter: { type: Boolean, default: true },
    },
    policies: {
      shippingAr: {
        type: String,
        default:
          "يتم التوصيل خلال 1 إلى 3 أيام عمل. الدفع نقداً عند الاستلام (COD). الشحن مجاني للطلبات التي تتجاوز 75 ₪.",
      },
      shippingEn: {
        type: String,
        default:
          "Delivery takes 1–3 business days within Amman and 2–4 business days across all other governorates. Cash on Delivery (COD) is available. Free shipping applies on orders over 75 JOD.",
      },
      returnsAr: {
        type: String,
        default:
          "يمكنكِ الاستبدال أو الاسترجاع خلال 7 أيام من تاريخ الاستلام بشرط أن تكون القطعة بحالتها الأصلية غير ملبوسة مع كافة البطاقات والملصقات.",
      },
      returnsEn: {
        type: String,
        default:
          "Exchanges and returns are accepted within 7 days of delivery provided items are unworn, unwashed, and have all original tags attached.",
      },
      privacyAr: {
        type: String,
        default:
          "نحترم خصوصيتكِ تماماً. تُستخدم بيانات الاتصال والعنوان حصرياً لتجهيز وتوصيل طلباتكِ ولا تتم مشاركتها مع أي طرف ثالث.",
      },
      privacyEn: {
        type: String,
        default:
          "We respect your privacy. Contact and delivery details are used solely to fulfill your orders and are never sold or shared with third parties.",
      },
      termsAr: {
        type: String,
        default:
          "تخضع جميع الطلبات لتوفر المخزون. يتم تأكيد الطلب عبر الهاتف أو الواتساب قبل الشحن.",
      },
      termsEn: {
        type: String,
        default:
          "All orders are subject to stock availability. Orders are confirmed via phone or WhatsApp prior to dispatch.",
      },
    },
    chatbot: {
      enabled: { type: Boolean, default: true },
      provider: { type: String, default: "openai" },
      model: { type: String, default: "gpt-4o-mini" },
      welcomeMessageAr: {
        type: String,
        default:
          "أهلاً بكِ في لمسة أناقة! أنا مستشارة الأناقة الخاصة بكِ. كيف يمكنني مساعدتكِ اليوم في اختيار إطلالتكِ أو الإجابة عن استفساراتكِ؟",
      },
      welcomeMessageEn: {
        type: String,
        default:
          "Welcome to Lamset Anaqa! I am your personal fashion assistant. How can I help you discover the perfect piece or answer store questions today?",
      },
      suggestedQuestionsAr: {
        type: [String],
        default: [
          "ما هي أحدث الفساتين المتوفرة؟",
          "أبحث عن إطلالة رسمية أنيقة",
          "ما هي سياسة التوصيل والاستبدال؟",
          "أريد قطعاً بسعر أقل من 70 شيكل",
        ],
      },
      suggestedQuestionsEn: {
        type: [String],
        default: [
          "What are the newest dresses available?",
          "I'm looking for a tailored formal outfit",
          "What is your delivery and exchange policy?",
          "Show me pieces under 70 JOD",
        ],
      },
      approvedKnowledgeAr: {
        type: String,
        default:
          "متجر لمسة أناقة متخصص في الأزياء النسائية الراقية والقصّات العصرية المحتشمة والأنيقة. جميع الطلبات تُدفع نقداً عند الاستلام بدون الحاجة لإنشاء حساب.",
      },
      approvedKnowledgeEn: {
        type: String,
        default:
          "Lamset Anaqa specializes in luxury women's fashion, tailored silhouettes, and refined modest-chic evening and daywear. All orders are Cash on Delivery with guest checkout.",
      },
    },
    newsletterSubscribers: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const StoreSettings = mongoose.model<IStoreSettings>("StoreSettings", storeSettingsSchema);
