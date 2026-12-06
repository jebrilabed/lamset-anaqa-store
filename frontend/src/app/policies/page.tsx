"use client";

import React, { useEffect, useState } from "react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { FAQItem } from "@/types";

export default function PoliciesPage() {
  const { language, t, settings } = useApp();
  const [faqs, setFaqs] = useState<FAQItem[]>([]);

  useEffect(() => {
    apiFetch<{ faqs: FAQItem[] }>("/faqs")
      .then((res) => setFaqs(res.faqs || []))
      .catch(() => {});
  }, []);

  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="border-b border-[#E8E0E4] dark:border-[#2E2230] pb-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
            {language === "ar" ? "السياسات والأسئلة الشائعة" : "Store Policies & FAQs"}
          </h1>
        </div>

        <section id="shipping" className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-plum-700 dark:text-gold-400">
            {t.policies.shippingTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
            {language === "ar" ? settings?.policies?.shippingAr : settings?.policies?.shippingEn}
          </p>
        </section>

        <section id="returns" className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-plum-700 dark:text-gold-400">
            {t.policies.returnsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
            {language === "ar" ? settings?.policies?.returnsAr : settings?.policies?.returnsEn}
          </p>
        </section>

        <section id="privacy" className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-plum-700 dark:text-gold-400">
            {t.policies.privacyTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
            {language === "ar" ? settings?.policies?.privacyAr : settings?.policies?.privacyEn}
          </p>
        </section>

        <section id="terms" className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-plum-700 dark:text-gold-400">
            {t.policies.termsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
            {language === "ar" ? settings?.policies?.termsAr : settings?.policies?.termsEn}
          </p>
        </section>

        <section id="faq" className="pt-8 border-t border-[#E8E0E4] dark:border-[#2E2230] space-y-5">
          <h2 className="font-serif text-2xl font-semibold">{t.policies.faqTitle}</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq._id}
                className="p-5 bg-[#F6F2EE]/70 dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-2"
              >
                <h3 className="font-semibold text-sm sm:text-base">
                  {language === "ar" ? faq.questionAr : faq.questionEn}
                </h3>
                <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2] leading-relaxed">
                  {language === "ar" ? faq.answerAr : faq.answerEn}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </StorefrontShell>
  );
}
