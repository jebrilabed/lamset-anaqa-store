"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Instagram, Phone, Mail, MapPin } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function Footer() {
  const { language, t, settings } = useApp();

  return (
    <footer className="bg-[#F6F2EE] dark:bg-[#1A131C] border-t border-[#E8E0E4] dark:border-[#2E2230] text-[#1E161E] dark:text-[#F7F3F0] pt-16 pb-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#E8E0E4] dark:border-[#2E2230]">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gold-500/40">
                <Image
                  src={settings?.logoUrl || "/images/logo.png"}
                  alt={t.brand.name}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
              <span className="font-serif text-xl font-semibold text-plum-700 dark:text-[#F7F3F0]">
                {language === "ar" ? settings?.storeNameAr || t.brand.name : settings?.storeNameEn || t.brand.name}
              </span>
            </div>
            <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2] leading-relaxed">
              {t.footer.about}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings?.socialLinks?.instagram || "#"}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="p-2 border border-[#E8E0E4] dark:border-[#2E2230] hover:border-plum-700 dark:hover:border-plum-400 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-plum-700 dark:text-gold-400 mb-4">
              {t.footer.shopCol}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6E626B] dark:text-[#B3A5B2]">
              <li>
                <Link href="/shop" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link href="/shop?newArrival=true" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {t.nav.newArrivals}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=dresses" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {language === "ar" ? "تشكيلة الفساتين" : "The Dress Edit"}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=tailored-suits" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {language === "ar" ? "البدلات الرسمية" : "Perfectly Tailored"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-plum-700 dark:text-gold-400 mb-4">
              {t.footer.careCol}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6E626B] dark:text-[#B3A5B2]">
              <li>
                <Link href="/policies#shipping" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {t.policies.shippingTitle}
                </Link>
              </li>
              <li>
                <Link href="/policies#returns" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {t.policies.returnsTitle}
                </Link>
              </li>
              <li>
                <Link href="/policies#faq" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {t.policies.faqTitle}
                </Link>
              </li>
              <li>
                <Link href="/policies#privacy" className="hover:text-plum-700 dark:hover:text-white transition-colors">
                  {t.policies.privacyTitle}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-plum-700 dark:text-gold-400 mb-4">
              {t.footer.contactCol}
            </h3>
            <ul className="space-y-3 text-sm text-[#6E626B] dark:text-[#B3A5B2]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-plum-700 dark:text-gold-400 shrink-0" />
                <span dir="ltr">{settings?.contactPhone || "+962 79 000 0000"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-plum-700 dark:text-gold-400 shrink-0" />
                <span>{settings?.contactEmail || "hello@lamsetanaqa.com"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-plum-700 dark:text-gold-400 shrink-0" />
                <span>
                  {language === "ar"
                    ? settings?.addressAr || "عمّان، الأردن"
                    : settings?.addressEn || "Amman, Jordan"}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E626B] dark:text-[#B3A5B2]">
          <p>{t.footer.rights}</p>
          <p>{t.cart.codBadge}</p>
        </div>
      </div>
    </footer>
  );
}
