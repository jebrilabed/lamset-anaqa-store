"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, Trash2, ShoppingBag } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";

interface RecommendedProduct {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  salePrice?: number | null;
  effectivePrice: number;
  images: string[];
  sizes: string[];
  colors: { nameAr: string; nameEn: string; hex: string }[];
  totalStock: number;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  products?: RecommendedProduct[];
}

export function ChatWidget() {
  const { language, t, settings, addToCart, showToast, formatPrice } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isEnabled = settings?.chatbot?.enabled ?? true;

  useEffect(() => {
    let sid = localStorage.getItem("lamset_chat_sid");
    if (!sid) {
      sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem("lamset_chat_sid", sid);
    }
    setSessionId(sid);
  }, []);

  useEffect(() => {
    const welcome =
      language === "ar"
        ? settings?.chatbot?.welcomeMessageAr ||
          "أهلاً بكِ في لمسة أناقة! أنا مستشارة الأناقة الخاصة بكِ. كيف يمكنني مساعدتكِ اليوم؟"
        : settings?.chatbot?.welcomeMessageEn ||
          "Welcome to Lamset Anaqa! I am your personal fashion assistant. How can I help you today?";
    setMessages((prev) => (prev.length === 0 ? [{ role: "assistant", content: welcome }] : prev));
  }, [language, settings]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  if (!isEnabled) return null;

  const suggested =
    language === "ar"
      ? settings?.chatbot?.suggestedQuestionsAr || [
          "ما هي أحدث الفساتين المتوفرة؟",
          "ما هي سياسة التوصيل والاستبدال؟",
          "أريد قطعاً بسعر أقل من 70 دينار",
        ]
      : settings?.chatbot?.suggestedQuestionsEn || [
          "What are the newest dresses?",
          "What is your delivery & exchange policy?",
          "Show me pieces under 70 JOD",
        ];

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await apiFetch<{
        success: boolean;
        reply: string;
        products?: RecommendedProduct[];
      }>("/chat/message", {
        method: "POST",
        body: JSON.stringify({ sessionId, message: text, language }),
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply, products: res.products || [] },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            language === "ar"
              ? "عذراً، حدث خطأ مؤقت في الاتصال. يرجى المحاولة مرة أخرى."
              : "Sorry, a temporary connection error occurred. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (sessionId) {
      await apiFetch(`/chat/session/${sessionId}`, { method: "DELETE" }).catch(() => {});
    }
    const welcome =
      language === "ar"
        ? settings?.chatbot?.welcomeMessageAr || "أهلاً بكِ في لمسة أناقة!"
        : settings?.chatbot?.welcomeMessageEn || "Welcome to Lamset Anaqa!";
    setMessages([{ role: "assistant", content: welcome }]);
  };

  const handleQuickAddFromChat = (p: RecommendedProduct) => {
    if (p.totalStock <= 0) {
      showToast(t.product.outOfStock, "error");
      return;
    }
    const size = p.sizes?.[0] || "M";
    const color = p.colors?.[0] || { nameAr: "الأساسي", nameEn: "Default", hex: "#4B224B" };
    addToCart({
      productId: p.id,
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      image: p.images[0],
      price: p.price,
      salePrice: p.salePrice,
      size,
      colorAr: color.nameAr,
      colorEn: color.nameEn,
      colorHex: color.hex,
      quantity: 1,
      maxStock: p.totalStock,
    });
    showToast(t.product.addedToCart);
  };

  return (
    <>
      {/* Floating Launcher */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={t.chatbot.title}
        className="fixed bottom-5 end-5 z-[75] flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-plum-700 hover:bg-plum-800 text-white shadow-xl border border-gold-400/40 transition-colors"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Sparkles className="w-5 h-5 text-gold-300" />}
        <span className="hidden sm:inline text-xs font-medium">{t.chatbot.title}</span>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-20 end-4 sm:end-5 z-[75] w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[75vh] bg-[#FCFAF8] dark:bg-[#110C12] text-[#1E161E] dark:text-[#F7F3F0] border border-[#E8E0E4] dark:border-[#2E2230] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-plum-700 dark:bg-plum-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-gold-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold leading-tight">{t.chatbot.title}</h3>
                  <p className="text-[11px] text-plum-200">{t.chatbot.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleClear}
                  title={t.chatbot.clear}
                  className="p-1.5 hover:bg-white/10 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="p-1.5 hover:bg-white/10 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-plum-700 text-white"
                        : "bg-[#F5ECF6] dark:bg-[#1A131C] text-[#1E161E] dark:text-[#F7F3F0] border border-[#E8E0E4] dark:border-[#2E2230]"
                    }`}
                  >
                    {msg.content}
                  </div>

                  {/* Product Recommendation Cards */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2.5 w-full space-y-2">
                      {msg.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex gap-3 p-2 bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]"
                        >
                          <div className="relative w-14 h-18 shrink-0 bg-[#F6F2EE] overflow-hidden">
                            <Image
                              src={prod.images[0]}
                              alt={language === "ar" ? prod.nameAr : prod.nameEn}
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <Link
                                href={`/product/${prod.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="text-xs font-medium line-clamp-1 hover:text-plum-700 dark:hover:text-plum-300"
                              >
                                {language === "ar" ? prod.nameAr : prod.nameEn}
                              </Link>
                              <p className="text-xs font-semibold text-plum-700 dark:text-gold-400 mt-0.5">
                                {formatPrice(prod.effectivePrice)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 pt-1.5">
                              <Link
                                href={`/product/${prod.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="text-[11px] underline text-[#6E626B] dark:text-[#B3A5B2]"
                              >
                                {t.chatbot.viewProduct}
                              </Link>
                              <button
                                onClick={() => handleQuickAddFromChat(prod)}
                                className="ms-auto px-2 py-1 bg-plum-700 hover:bg-plum-800 text-white text-[10px] flex items-center gap-1"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                {t.chatbot.addToBag}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="px-3.5 py-2 bg-[#F5ECF6] dark:bg-[#1A131C] text-xs text-[#6E626B] dark:text-[#B3A5B2] border border-[#E8E0E4] dark:border-[#2E2230]">
                    {t.chatbot.thinking}
                  </div>
                </div>
              )}

              {/* Suggested questions */}
              {messages.length <= 1 && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {suggested.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="text-start text-xs px-3 py-1.5 bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] hover:border-plum-700 dark:hover:border-plum-400 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-[#E8E0E4] dark:border-[#2E2230] bg-white dark:bg-[#1A131C] flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.chatbot.placeholder}
                className="flex-1 bg-transparent text-sm px-3 py-2 border border-[#E8E0E4] dark:border-[#2E2230] outline-none focus:border-plum-700 dark:focus:border-plum-400"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label={t.chatbot.send}
                className="px-3.5 py-2 bg-plum-700 hover:bg-plum-800 disabled:opacity-50 text-white transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
