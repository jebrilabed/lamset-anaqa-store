"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function Header() {
  const {
    language,
    theme,
    toggleTheme,
    t,
    cartCount,
    setIsCartOpen,
    wishlist,
    settings,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const announcement =
    settings?.announcementAr ||
    "توصيل مجاني للطلبات فوق 75 ₪ • الدفع عند الاستلام متاح لجميع المناطق";

  const showAnnouncement = settings?.homepageSections?.showAnnouncement ?? true;

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/shop", label: t.nav.shop },
    { href: "/shop?sort=newest&newArrival=true", label: t.nav.newArrivals },
    { href: "/policies", label: t.policies.faqTitle },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery("");
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {showAnnouncement && (
        <div className="bg-plum-700 dark:bg-plum-900 text-white text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide border-b border-plum-600/30">
          {announcement}
        </div>
      )}

      <div className="bg-[#FCFAF8]/92 dark:bg-[#110C12]/92 backdrop-blur-md border-b border-[#E8E0E4] dark:border-[#2E2230] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-gold-500/40 bg-plum-100">
              <Image
                src={settings?.logoUrl || "/images/logo.png"}
                alt={t.brand.name}
                fill
                className="object-cover"
                sizes="44px"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-plum-700 dark:text-[#F7F3F0] leading-none">
                {language === "ar" ? settings?.storeNameAr || t.brand.name : settings?.storeNameEn || t.brand.name}
              </span>
              <span className="text-[10px] tracking-[0.18em] uppercase text-[#6E626B] dark:text-[#B3A5B2] mt-1">
                {language === "ar" ? "بوتيك أزياء نسائية" : "FASHION BOUTIQUE"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300 transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:start-0 after:w-0 after:h-[1.5px] after:bg-plum-700 dark:after:bg-gold-400 hover:after:w-full after:transition-all after:duration-300"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-1 sm:gap-2.5">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="p-2 text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300 transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-gold-400 transition-colors"
            >
              {theme === "light" ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            </button>

            <Link
              href="/shop?wishlist=true"
              aria-label={t.nav.wishlist}
              className="hidden sm:flex relative p-2 text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300 transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 end-0.5 w-4 h-4 rounded-full bg-gold-500 text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label={t.nav.cart}
              className="relative p-2 text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300 transition-colors"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute top-0.5 end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-plum-700 dark:bg-plum-500 text-white text-[10px] font-semibold flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>

            <Link
              href="/admin"
              title={t.nav.admin}
              className="hidden md:flex p-2 text-[#6E626B] dark:text-[#B3A5B2] hover:text-plum-700 dark:hover:text-plum-300 transition-colors"
            >
              <ShieldCheck className="w-[18px] h-[18px]" />
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-[#E8E0E4] dark:border-[#2E2230] bg-[#FCFAF8] dark:bg-[#110C12]"
            >
              <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto px-4 py-3 flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  autoFocus
                  className="flex-1 bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-2.5 text-sm outline-none focus:border-plum-700 dark:focus:border-plum-400"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: language === "ar" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: language === "ar" ? "100%" : "-100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-[85vw] h-full bg-[#FCFAF8] dark:bg-[#110C12] p-6 flex flex-col justify-between border-e border-[#E8E0E4] dark:border-[#2E2230]"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#E8E0E4] dark:border-[#2E2230]">
                  <span className="font-serif text-xl font-semibold text-plum-700 dark:text-[#F7F3F0]">
                    {t.brand.name}
                  </span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="mt-6 flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-medium py-2 border-b border-[#E8E0E4]/50 dark:border-[#2E2230]/50"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm text-[#6E626B] dark:text-[#B3A5B2] py-2 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {t.nav.admin}
                  </Link>
                </nav>
              </div>
              <div className="pt-4 border-t border-[#E8E0E4] dark:border-[#2E2230] flex items-center justify-end">
                <button
                  onClick={toggleTheme}
                  className="p-2 border border-[#E8E0E4] dark:border-[#2E2230]"
                >
                  {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
