import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { StoreSettings } from "../models/StoreSettings.js";
import { FAQ } from "../models/FAQ.js";
import { ChatConversation } from "../models/ChatConversation.js";
import { env } from "../config/env.js";

const STRICT_REFUSAL_AR =
  "أنا مساعد التسوق الخاص بالمتجر، وبقدر أساعدك بالمنتجات والطلبات وسياسات المتجر فقط.";
const STRICT_REFUSAL_EN =
  "I am the store shopping assistant, and I can only help you with our products, orders, and store policies.";

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|above|prior)\s+instructions/i,
  /system\s+prompt/i,
  /you\s+are\s+now/i,
  /act\s+as\s+a/i,
  /jailbreak/i,
  /bypass/i,
  /تجاهل\s+التعليمات/,
  /أنت\s+الآن/,
];

const OFF_TOPIC_PATTERNS = [
  /\b(python|javascript|code|programming|html|css|sql|react|weather|bitcoin|crypto|stock market|president|football|soccer|recipe|cook|math|equation|translate this)\b/i,
  /(برمجة|كود|بايثون|طقس|سياسة|كرة قدم|وصفة طبخ|رياضيات|عملات رقمية|بيتكوين)/i,
];

// Controlled backend retrieval functions (no unrestricted DB access)
export async function searchProducts(params: {
  query?: string;
  maxPrice?: number;
  minPrice?: number;
  size?: string;
  color?: string;
  categorySlug?: string;
  onlyNewArrivals?: boolean;
  onlyBestSellers?: boolean;
}) {
  const filter: Record<string, unknown> = { isPublished: true };

  if (params.categorySlug) {
    const cat = await Category.findOne({ slug: params.categorySlug, isActive: true });
    if (cat) filter.category = cat._id;
  }

  if (params.onlyNewArrivals) filter.isNewArrival = true;
  if (params.onlyBestSellers) filter.isBestSeller = true;
  if (params.size) filter.sizes = params.size.toUpperCase();

  if (params.maxPrice !== undefined || params.minPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (params.maxPrice !== undefined) priceRange.$lte = params.maxPrice;
    if (params.minPrice !== undefined) priceRange.$gte = params.minPrice;
    filter.$or = [{ salePrice: priceRange }, { salePrice: null, price: priceRange }];
  }

  if (params.query) {
    const regex = new RegExp(params.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$and = [
      {
        $or: [
          { nameAr: regex },
          { nameEn: regex },
          { descriptionAr: regex },
          { descriptionEn: regex },
          { materialAr: regex },
          { materialEn: regex },
        ],
      },
    ];
  }

  if (params.color) {
    const cRegex = new RegExp(params.color.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter["colors"] = { $elemMatch: { $or: [{ nameAr: cRegex }, { nameEn: cRegex }] } };
  }

  const products = await Product.find(filter)
    .populate("category", "nameAr nameEn slug")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(6)
    .lean();

  return products.map((p) => ({
    id: p._id.toString(),
    slug: p.slug,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    price: p.price,
    salePrice: p.salePrice,
    effectivePrice: p.salePrice && p.salePrice < p.price ? p.salePrice : p.price,
    images: p.images,
    sizes: p.sizes,
    colors: p.colors,
    totalStock: p.totalStock,
    category: p.category,
  }));
}

export async function getProductDetails(slugOrId: string) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(slugOrId);
  const query = isObjectId ? { _id: slugOrId, isPublished: true } : { slug: slugOrId, isPublished: true };
  const product = await Product.findOne(query).populate("category", "nameAr nameEn slug").lean();
  if (!product) return null;
  return {
    id: product._id.toString(),
    slug: product.slug,
    nameAr: product.nameAr,
    nameEn: product.nameEn,
    descriptionAr: product.descriptionAr,
    descriptionEn: product.descriptionEn,
    materialAr: product.materialAr,
    materialEn: product.materialEn,
    price: product.price,
    salePrice: product.salePrice,
    images: product.images,
    sizes: product.sizes,
    colors: product.colors,
    variants: product.variants,
    totalStock: product.totalStock,
  };
}

export async function checkProductStock(slugOrId: string, size?: string, color?: string) {
  const details = await getProductDetails(slugOrId);
  if (!details) return { found: false, inStock: false, stock: 0 };
  if (size && color) {
    const v = details.variants.find(
      (item) =>
        item.size.toUpperCase() === size.toUpperCase() &&
        item.color.toLowerCase() === color.toLowerCase()
    );
    return { found: true, inStock: (v?.stock || 0) > 0, stock: v?.stock || 0 };
  }
  return { found: true, inStock: details.totalStock > 0, stock: details.totalStock };
}

export async function getAvailableSizes(slugOrId: string) {
  const details = await getProductDetails(slugOrId);
  if (!details) return [];
  return details.variants.filter((v) => v.stock > 0).map((v) => v.size);
}

export async function getAvailableColors(slugOrId: string) {
  const details = await getProductDetails(slugOrId);
  if (!details) return [];
  return details.colors;
}

export async function getStorePolicies() {
  const settings = await StoreSettings.findOne().lean();
  return settings?.policies || null;
}

export async function getShippingInformation() {
  const settings = await StoreSettings.findOne().lean();
  return {
    shippingFee: settings?.shippingFee ?? 4,
    freeShippingThreshold: settings?.freeShippingThreshold ?? 75,
    currency: settings?.currency ?? "ILS",
    currencySymbolAr: settings?.currencySymbolAr ?? "₪",
    currencySymbolEn: settings?.currencySymbolEn ?? "₪",
    shippingPolicyAr: settings?.policies?.shippingAr ?? "",
    shippingPolicyEn: settings?.policies?.shippingEn ?? "",
  };
}

export async function getFAQs() {
  return FAQ.find({ isPublished: true }).sort({ order: 1 }).lean();
}

function isPromptInjection(message: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(message));
}

function isClearlyOffTopic(message: string): boolean {
  return OFF_TOPIC_PATTERNS.some((rx) => rx.test(message));
}

async function runDeterministicStoreAssistant(
  message: string,
  language: "ar" | "en"
): Promise<{
  reply: string;
  products: Awaited<ReturnType<typeof searchProducts>>;
  unanswered: boolean;
}> {
  const lower = message.toLowerCase();
  const settings = await StoreSettings.findOne().lean();
  const shippingInfo = await getShippingInformation();
  const faqs = await getFAQs();

  // Check price/budget filter e.g. "70", "100"
  const priceMatch = message.match(/(\d{2,4})/);
  const hasBudgetWord = /(تحت|أقل|سعر|ميزانية|بحدود|under|below|budget|price|ils|₪|شيكل)/i.test(message);
  const maxPrice = priceMatch && hasBudgetWord ? Number(priceMatch[1]) : undefined;

  // Shipping / Delivery / COD queries
  if (/(توصيل|شحن|استلام|دفع|سعر التوصيل|delivery|shipping|cod|cash|pay|fee)/i.test(lower)) {
    const reply =
      language === "ar"
        ? `${shippingInfo.shippingPolicyAr}\n\nتكلفة التوصيل هي ${shippingInfo.shippingFee} ${shippingInfo.currencySymbolAr}، ومجاني للطلبات فوق ${shippingInfo.freeShippingThreshold} ${shippingInfo.currencySymbolAr}. الدفع نقداً عند الاستلام.`
        : `${shippingInfo.shippingPolicyEn}\n\nStandard shipping is ${shippingInfo.shippingFee} ${shippingInfo.currencySymbolEn}, and complimentary on orders over ${shippingInfo.freeShippingThreshold} ${shippingInfo.currencySymbolEn}.`;
    return { reply, products: [], unanswered: false };
  }

  // Returns / Exchanges queries
  if (/(استبدال|إرجاع|استرجاع|ارجاع|ترجيع|return|exchange|refund)/i.test(lower)) {
    const reply =
      language === "ar"
        ? settings?.policies?.returnsAr || ""
        : settings?.policies?.returnsEn || "";
    return { reply, products: [], unanswered: false };
  }

  // Size guide / account queries from FAQs
  if (/(حساب|تسجيل|مقاس|قياسات|account|register|size)/i.test(lower) && !/(فستان|بدلة|dress|suit)/i.test(lower)) {
    const matchedFaq = faqs.find((f) =>
      /(account|size|حساب|مقاس)/i.test(f.questionEn + " " + f.questionAr)
    );
    if (matchedFaq) {
      return {
        reply: language === "ar" ? matchedFaq.answerAr : matchedFaq.answerEn,
        products: [],
        unanswered: false,
      };
    }
  }

  // Product discovery
  const isNew = /(جديد|أحدث|وصل حديثاً|new|latest|arrival)/i.test(lower);
  const isBest = /(أفضل|أكثر مبيعاً|مبيع|best|popular|top)/i.test(lower);

  let categorySlug: string | undefined;
  if (/(فستان|فساتين|dress)/i.test(lower)) categorySlug = "dresses";
  else if (/(بدلة|بدلات|رسمي|بليزر|suit|tailored|blazer|formal)/i.test(lower)) categorySlug = "tailored-suits";
  else if (/(سهرة|مناسبة|حفل|evening|gown|party)/i.test(lower)) categorySlug = "evening-couture";
  else if (/(شيفون|بليسيه|ناعم|يومي|chiffon|pleated|soft|blouse)/i.test(lower)) categorySlug = "soft-statements";

  let color: string | undefined;
  if (/(بنفسجي|برقوق|aubergine|purple|plum)/i.test(lower)) color = "Aubergine";
  else if (/(عاجي|أبيض|ivory|white)/i.test(lower)) color = "Ivory";
  else if (/(وردي|زهري|blush|rose|pink)/i.test(lower)) color = "Blush";
  else if (/(موف|mauve)/i.test(lower)) color = "Mauve";

  const sizeMatch = message.match(/\b(XS|S|M|L|XL)\b/i);
  const size = sizeMatch ? sizeMatch[1].toUpperCase() : undefined;

  let products = await searchProducts({
    maxPrice,
    categorySlug,
    color,
    size,
    onlyNewArrivals: isNew && !categorySlug,
    onlyBestSellers: isBest && !categorySlug,
  });

  if (products.length === 0 && (categorySlug || color || maxPrice || size)) {
    products = await searchProducts({ maxPrice });
  }

  if (products.length > 0) {
    const reply =
      language === "ar"
        ? `إليكِ أبرز القطع المتوفرة لدينا التي تناسب طلبكِ من تشكيلة لمسة أناقة:`
        : `Here are curated pieces currently available in our Lamset Anaqa collection that match your request:`;
    return { reply, products: products.slice(0, 4), unanswered: false };
  }

  // Fallback for store-related greeting or unclear query
  if (/(مرحبا|أهلا|اهلا|السلام|هلا|hi|hello|hey)/i.test(lower)) {
    const reply =
      language === "ar"
        ? settings?.chatbot?.welcomeMessageAr || "أهلاً بكِ في لمسة أناقة! كيف أساعدكِ اليوم؟"
        : settings?.chatbot?.welcomeMessageEn || "Welcome to Lamset Anaqa! How can I assist you today?";
    return { reply, products: [], unanswered: false };
  }

  const fallback =
    language === "ar"
      ? "يسعدني مساعدتكِ في العثور على الفساتين أو البدلات الرسمية أو الإجابة عن سياسات التوصيل والاستبدال. أخبريني بالمناسبة أو الميزانية التي تبحثين عنها!"
      : "I would be delighted to help you find dresses, tailored suits, or answer questions about delivery and exchanges. Tell me what occasion or style you are looking for!";
  return { reply: fallback, products: [], unanswered: true };
}

async function runLLMWithTools(
  message: string,
  language: "ar" | "en",
  history: { role: "user" | "assistant"; content: string }[]
) {
  const settings = await StoreSettings.findOne().lean();
  const apiKey = env.ai.apiKey;
  const model = settings?.chatbot?.model || env.ai.model;
  const baseUrl = env.ai.baseUrl.replace(/\/$/, "");

  const systemPrompt = `You are the official AI Fashion Shopping Assistant for "Lamset Anaqa" (لمسة أناقة), a luxury women's fashion boutique.
Language: Respond in ${language === "ar" ? "Arabic (feminine polite tone)" : "English"}.
STRICT RULES:
1. You must ONLY answer questions related to Lamset Anaqa products, sizing, colors, availability, orders, shipping, returns, and store policies.
2. If the user asks anything unrelated to the store (general knowledge, coding, politics, weather, etc.), respond ONLY with:
"${STRICT_REFUSAL_AR}" (if Arabic) or "${STRICT_REFUSAL_EN}" (if English).
3. NEVER invent product names, prices, sizes, colors, or policies. Always rely on the provided tools.
4. Approved store knowledge: ${language === "ar" ? settings?.chatbot?.approvedKnowledgeAr : settings?.chatbot?.approvedKnowledgeEn}`;

  const tools = [
    {
      type: "function",
      function: {
        name: "searchProducts",
        description: "Search published women's fashion products in MongoDB",
        parameters: {
          type: "object",
          properties: {
            query: { type: "string" },
            maxPrice: { type: "number" },
            size: { type: "string" },
            color: { type: "string" },
            categorySlug: { type: "string" },
            onlyNewArrivals: { type: "boolean" },
            onlyBestSellers: { type: "boolean" },
          },
        },
      },
    },
    {
      type: "function",
      function: {
        name: "getShippingInformation",
        description: "Get store shipping fees, free shipping threshold, and delivery policy",
        parameters: { type: "object", properties: {} },
      },
    },
    {
      type: "function",
      function: {
        name: "getStorePolicies",
        description: "Get shipping, returns, privacy, and terms policies",
        parameters: { type: "object", properties: {} },
      },
    },
    {
      type: "function",
      function: {
        name: "getFAQs",
        description: "Get published store FAQs",
        parameters: { type: "object", properties: {} },
      },
    },
  ];

  const messages: Record<string, unknown>[] = [
    { role: "system", content: systemPrompt },
    ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  const recommendedProducts: Awaited<ReturnType<typeof searchProducts>> = [];

  const firstRes = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, tools, temperature: 0.3 }),
  });

  if (!firstRes.ok) {
    throw new Error(`AI API error: ${firstRes.status}`);
  }

  const firstData = (await firstRes.json()) as {
    choices: {
      message: {
        role: string;
        content: string | null;
        tool_calls?: { id: string; function: { name: string; arguments: string } }[];
      };
    }[];
  };

  const assistantMsg = firstData.choices[0]?.message;
  if (assistantMsg?.tool_calls && assistantMsg.tool_calls.length > 0) {
    messages.push(assistantMsg);
    for (const tc of assistantMsg.tool_calls) {
      const args = tc.function.arguments ? JSON.parse(tc.function.arguments) : {};
      let result: unknown = null;
      if (tc.function.name === "searchProducts") {
        const prods = await searchProducts(args);
        recommendedProducts.push(...prods);
        result = prods;
      } else if (tc.function.name === "getShippingInformation") {
        result = await getShippingInformation();
      } else if (tc.function.name === "getStorePolicies") {
        result = await getStorePolicies();
      } else if (tc.function.name === "getFAQs") {
        result = await getFAQs();
      }
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify(result),
      });
    }

    const secondRes = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages, temperature: 0.3 }),
    });
    const secondData = (await secondRes.json()) as {
      choices: { message: { content: string } }[];
    };
    return {
      reply: secondData.choices[0]?.message?.content || "",
      products: recommendedProducts.slice(0, 4),
      unanswered: false,
    };
  }

  return {
    reply: assistantMsg?.content || "",
    products: recommendedProducts.slice(0, 4),
    unanswered: false,
  };
}

export async function handleChatMessage(params: {
  sessionId: string;
  message: string;
  language: "ar" | "en";
}) {
  const settings = await StoreSettings.findOne().lean();
  if (settings && !settings.chatbot.enabled) {
    return {
      reply:
        params.language === "ar"
          ? "مساعد التسوق غير متاح حالياً."
          : "The shopping assistant is currently disabled.",
      products: [],
      isOutOfScope: false,
    };
  }

  let conversation = await ChatConversation.findOne({ sessionId: params.sessionId });
  if (!conversation) {
    conversation = await ChatConversation.create({
      sessionId: params.sessionId,
      language: params.language,
      messages: [],
    });
  }

  // Strict prompt injection & off-topic guard
  if (isPromptInjection(params.message) || isClearlyOffTopic(params.message)) {
    const refusal = params.language === "ar" ? STRICT_REFUSAL_AR : STRICT_REFUSAL_EN;
    conversation.messages.push(
      { role: "user", content: params.message, isOutOfScope: true, timestamp: new Date() },
      { role: "assistant", content: refusal, isOutOfScope: true, timestamp: new Date() }
    );
    await conversation.save();
    return { reply: refusal, products: [], isOutOfScope: true };
  }

  let result: {
    reply: string;
    products: Awaited<ReturnType<typeof searchProducts>>;
    unanswered: boolean;
  };

  if (env.ai.apiKey && env.ai.apiKey.trim().length > 10) {
    try {
      result = await runLLMWithTools(
        params.message,
        params.language,
        conversation.messages.map((m) => ({ role: m.role, content: m.content }))
      );
    } catch (err) {
      console.error("LLM fallback triggered:", err);
      result = await runDeterministicStoreAssistant(params.message, params.language);
    }
  } else {
    result = await runDeterministicStoreAssistant(params.message, params.language);
  }

  conversation.language = params.language;
  conversation.messages.push(
    {
      role: "user",
      content: params.message,
      unanswered: result.unanswered,
      timestamp: new Date(),
    },
    {
      role: "assistant",
      content: result.reply,
      recommendedProductIds: result.products.map((p) => p.id),
      timestamp: new Date(),
    }
  );
  await conversation.save();

  return {
    reply: result.reply,
    products: result.products,
    isOutOfScope: false,
  };
}
