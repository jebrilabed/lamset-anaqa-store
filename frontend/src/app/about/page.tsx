"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { StorefrontShell } from "@/components/StorefrontShell";
import { useApp } from "@/context/AppContext";

export default function AboutPage() {
  const { language, t } = useApp();

  return (
    <StorefrontShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-plum-700 dark:text-gold-400">
              {t.sections.editorialEyebrow}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
              {language === "ar"
                ? "قصة لمسة أناقة: حيث يلتقي الرقي بالبساطة"
                : "The Story of Lamset Anaqa: Where Grace Meets Tailoring"}
            </h1>
            <p className="text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
              {t.sections.editorialBody}
            </p>
            <p className="text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
              {language === "ar"
                ? "نؤمن أن كل امرأة تستحق قطعاً تعكس حضورها الهادئ دون مبالغة. لذلك نركز على نقاء الأقمشة، توازن الألوان المستوحاة من البرقوق الملكي والعاجي الدافئ، ودقة التفصيل."
                : "We believe every woman deserves garments that reflect quiet confidence without excess. Each collection is curated around pure fabrics, royal aubergine and warm ivory palettes, and enduring silhouettes."}
            </p>
            <Link
              href="/shop"
              className="inline-block px-8 py-3.5 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium transition-colors"
            >
              {t.hero.ctaPrimary}
            </Link>
          </div>
          <div className="relative aspect-[3/4] bg-[#F6F2EE] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
            <Image
              src="/images/plum-satin-dress.jpg"
              alt={t.brand.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
