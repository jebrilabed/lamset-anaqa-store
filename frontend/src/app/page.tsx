"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, ArrowUpRight, Truck, Sparkles, RefreshCw } from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ProductCard } from "@/components/ProductCard";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { Category, Product } from "@/types";

export default function HomePage() {
  const { language, isRTL, t, settings } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const DirArrow = isRTL ? ArrowLeft : ArrowRight;

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [catRes, newRes, bestRes] = await Promise.all([
          apiFetch<{ categories: Category[] }>("/categories"),
          apiFetch<{ products: Product[] }>("/products?newArrival=true&limit=4"),
          apiFetch<{ products: Product[] }>("/products?bestSeller=true&limit=4"),
        ]);
        setCategories(catRes.categories || []);
        setNewArrivals(newRes.products || []);
        setBestSellers(bestRes.products || []);
      } catch (err) {
        console.error("Failed to load homepage data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  const sections = settings?.homepageSections;

  return (
    <StorefrontShell>
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[78vh] sm:min-h-[84vh] flex items-center overflow-hidden bg-[#EDE6DF] dark:bg-[#110C12]">
        <Image
          src="/images/hero-courtyard.jpg"
          alt={t.brand.name}
          fill
          priority
          quality={95}
          className="object-cover object-[center_20%]"
          sizes="100vw"
        />
        <div
          className={`absolute inset-0 ${
            isRTL
              ? "bg-gradient-to-l from-[#FCFAF8]/65 via-[#FCFAF8]/15 to-transparent dark:from-[#110C12]/70 dark:via-[#110C12]/20"
              : "bg-gradient-to-r from-[#FCFAF8]/65 via-[#FCFAF8]/15 to-transparent dark:from-[#110C12]/70 dark:via-[#110C12]/20"
          }`}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="max-w-xl space-y-6"
          >
            <span className="inline-block text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-plum-700 dark:text-gold-400">
              {t.hero.eyebrow}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1E161E] dark:text-[#F7F3F0] leading-[1.12] whitespace-pre-line">
              {t.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed max-w-md">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium transition-colors"
              >
                <span>{t.hero.ctaPrimary}</span>
                <DirArrow className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?newArrival=true"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FCFAF8]/85 dark:bg-[#1A131C]/85 hover:bg-white dark:hover:bg-[#231A25] text-[#1E161E] dark:text-[#F7F3F0] border border-[#E8E0E4] dark:border-[#2E2230] text-sm font-medium transition-colors"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. EDITORIAL QUOTE STRIP */}
      <section className="bg-[#F5ECF6] dark:bg-[#1A131C] border-y border-[#E8E0E4] dark:border-[#2E2230] py-6 px-4 text-center">
        <p className="font-serif text-lg sm:text-xl italic text-plum-800 dark:text-plum-200">
          “{t.quoteStrip}”
        </p>
      </section>

      {/* 3. FEATURED COLLECTIONS */}
      {(sections?.showFeaturedCollections ?? true) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-plum-700 dark:text-gold-400">
                {t.sections.collectionsEyebrow}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1.5">
                {t.sections.collectionsTitle}
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 text-plum-700 dark:text-plum-300 hover:underline"
            >
              <span>{t.sections.viewAll}</span>
              <DirArrow className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.slice(0, 3).map((cat, idx) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden bg-[#F6F2EE] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]"
                >
                  <Image
                    src={cat.image}
                    alt={language === "ar" ? cat.nameAr : cat.nameEn}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between text-white">
                    <div>
                      <h3 className="font-serif text-2xl font-semibold">
                        {language === "ar" ? cat.nameAr : cat.nameEn}
                      </h3>
                      <p className="text-xs text-white/80 mt-1 line-clamp-1">
                        {language === "ar" ? cat.descriptionAr : cat.descriptionEn}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-plum-700 transition-colors shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* 4. NEW ARRIVALS */}
      {(sections?.showNewArrivals ?? true) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-plum-700 dark:text-gold-400">
                {t.sections.newArrivalsEyebrow}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1.5">
                {t.sections.newArrivalsTitle}
              </h2>
            </div>
            <Link
              href="/shop?newArrival=true"
              className="text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 text-plum-700 dark:text-plum-300 hover:underline"
            >
              <span>{t.sections.viewAll}</span>
              <DirArrow className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="aspect-[3/4] bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {newArrivals.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6. BEST SELLERS */}
      {(sections?.showBestSellers ?? true) && bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-plum-700 dark:text-gold-400">
                {t.sections.bestSellersEyebrow}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1.5">
                {t.sections.bestSellersTitle}
              </h2>
            </div>
            <Link
              href="/shop?sort=bestseller"
              className="text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 text-plum-700 dark:text-plum-300 hover:underline"
            >
              <span>{t.sections.viewAll}</span>
              <DirArrow className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {bestSellers.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* 7. BRAND PHILOSOPHY CTA + VALUE PILLARS */}
      <section className="border-t border-[#E8E0E4] dark:border-[#2E2230] py-16 sm:py-20 px-4 text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-plum-700 dark:text-gold-400">
            {t.sections.brandCtaEyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold">
            {t.sections.brandCtaTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#6E626B] dark:text-[#B3A5B2]">
            {t.sections.brandCtaSubtitle}
          </p>
          <div className="pt-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 border border-plum-700 dark:border-plum-400 text-plum-700 dark:text-plum-200 hover:bg-plum-700 hover:text-white text-sm font-medium transition-colors"
            >
              <span>{t.sections.brandCtaBtn}</span>
              <DirArrow className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-16 pt-12 border-t border-[#E8E0E4] dark:border-[#2E2230] grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center space-y-2">
            <Truck className="w-6 h-6 text-plum-700 dark:text-gold-400" />
            <h3 className="text-sm font-semibold">{t.pillars.deliveryTitle}</h3>
            <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2] max-w-xs">{t.pillars.deliveryDesc}</p>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <Sparkles className="w-6 h-6 text-plum-700 dark:text-gold-400" />
            <h3 className="text-sm font-semibold">{t.pillars.qualityTitle}</h3>
            <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2] max-w-xs">{t.pillars.qualityDesc}</p>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-plum-700 dark:text-gold-400" />
            <h3 className="text-sm font-semibold">{t.pillars.exchangeTitle}</h3>
            <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2] max-w-xs">{t.pillars.exchangeDesc}</p>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
