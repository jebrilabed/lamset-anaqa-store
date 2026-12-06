"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ProductCard } from "@/components/ProductCard";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { Category, Product } from "@/types";

const SIZES = ["XS", "S", "M", "L", "XL"];
const COLOR_OPTIONS = [
  { nameEn: "Aubergine", nameAr: "بنفسجي ملكي", hex: "#4B224B" },
  { nameEn: "Ivory", nameAr: "عاجي", hex: "#F5F0E6" },
  { nameEn: "Blush Rose", nameAr: "وردي بودري", hex: "#DFB8B4" },
  { nameEn: "Mauve Taupe", nameAr: "موف ضبابي", hex: "#9A8086" },
  { nameEn: "Champagne", nameAr: "شامبانيا", hex: "#E5D9C5" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { language, t, wishlist } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [selectedSize, setSelectedSize] = useState(searchParams.get("size") || "");
  const [selectedColor, setSelectedColor] = useState(searchParams.get("color") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const isNewOnly = searchParams.get("newArrival") === "true";
  const isWishlistOnly = searchParams.get("wishlist") === "true";

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setSort(searchParams.get("sort") || "newest");
  }, [searchParams]);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/categories")
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(
    async (pageToLoad: number, append = false) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (category) params.set("category", category);
        if (selectedSize) params.set("size", selectedSize);
        if (selectedColor) params.set("color", selectedColor);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (isNewOnly) params.set("newArrival", "true");
        params.set("sort", sort);
        params.set("page", String(pageToLoad));
        params.set("limit", "12");

        const res = await apiFetch<{
          products: Product[];
          pagination: { total: number; totalPages: number };
        }>(`/products?${params.toString()}`);

        let list = res.products || [];
        if (isWishlistOnly) {
          list = list.filter((p) => wishlist.includes(p._id));
        }

        setProducts((prev) => (append ? [...prev, ...list] : list));
        setTotal(isWishlistOnly ? list.length : res.pagination?.total || 0);
        setTotalPages(res.pagination?.totalPages || 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [search, category, selectedSize, selectedColor, maxPrice, sort, isNewOnly, isWishlistOnly, wishlist]
  );

  useEffect(() => {
    setPage(1);
    fetchProducts(1, false);
  }, [fetchProducts]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setSelectedSize("");
    setSelectedColor("");
    setMaxPrice("");
    setSort("newest");
    router.push("/shop");
  };

  const FilterPanel = (
    <div className="space-y-7">
      {/* Search */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400 block mb-2.5">
          {language === "ar" ? "بحث" : "Search"}
        </label>
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-sm outline-none focus:border-plum-700"
          />
          <Search className="w-4 h-4 text-[#6E626B] absolute top-2.5 end-3 pointer-events-none" />
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400 mb-3">
          {t.nav.categories}
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setCategory("")}
            className={`block w-full text-start text-sm py-1.5 transition-colors ${
              category === ""
                ? "font-semibold text-plum-700 dark:text-plum-300"
                : "text-[#6E626B] dark:text-[#B3A5B2] hover:text-[#1E161E] dark:hover:text-white"
            }`}
          >
            {t.shop.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setCategory(cat.slug)}
              className={`block w-full text-start text-sm py-1.5 transition-colors ${
                category === cat.slug
                  ? "font-semibold text-plum-700 dark:text-plum-300"
                  : "text-[#6E626B] dark:text-[#B3A5B2] hover:text-[#1E161E] dark:hover:text-white"
              }`}
            >
              {language === "ar" ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400 mb-3">
          {t.shop.priceRange}
        </h3>
        <div className="flex flex-wrap gap-2">
          {["75", "100", "150"].map((p) => (
            <button
              key={p}
              onClick={() => setMaxPrice(maxPrice === p ? "" : p)}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                maxPrice === p
                  ? "bg-plum-700 text-white border-plum-700"
                  : "border-[#E8E0E4] dark:border-[#2E2230]"
              }`}
            >
              {language === "ar" ? `أقل من ${p} ₪` : `Under ${p} ₪`}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400 mb-3">
          {t.shop.sizes}
        </h3>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSelectedSize(selectedSize === s ? "" : s)}
              className={`min-w-[40px] py-1.5 px-2.5 text-xs border transition-colors ${
                selectedSize === s
                  ? "bg-plum-700 text-white border-plum-700"
                  : "border-[#E8E0E4] dark:border-[#2E2230]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400 mb-3">
          {t.shop.colors}
        </h3>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c.nameEn}
              onClick={() => setSelectedColor(selectedColor === c.nameEn ? "" : c.nameEn)}
              className={`px-2.5 py-1.5 text-xs border flex items-center gap-1.5 transition-colors ${
                selectedColor === c.nameEn
                  ? "border-plum-700 bg-plum-100/60 dark:bg-plum-900/40"
                  : "border-[#E8E0E4] dark:border-[#2E2230]"
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/10"
                style={{ backgroundColor: c.hex }}
              />
              <span>{language === "ar" ? c.nameAr : c.nameEn}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={clearFilters}
        className="w-full py-2 text-xs font-medium border border-[#E8E0E4] dark:border-[#2E2230] hover:border-plum-700 transition-colors"
      >
        {t.shop.clearFilters}
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Page Banner */}
      <div className="pb-8 border-b border-[#E8E0E4] dark:border-[#2E2230] mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
          {isWishlistOnly ? t.nav.wishlist : isNewOnly ? t.nav.newArrivals : t.shop.title}
        </h1>
        <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2] mt-2">{t.shop.subtitle}</p>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#E8E0E4] dark:border-[#2E2230]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {t.shop.filters}
          </button>
          <span className="text-xs text-[#6E626B] dark:text-[#B3A5B2]">
            {t.shop.showingCount} {products.length} {t.shop.of} {total} {t.shop.pieces}
          </span>
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs sm:text-sm outline-none"
        >
          <option value="newest">{t.shop.sortNewest}</option>
          <option value="bestseller">{t.shop.sortBestSeller}</option>
          <option value="price_asc">{t.shop.sortPriceAsc}</option>
          <option value="price_desc">{t.shop.sortPriceDesc}</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">{FilterPanel}</aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading && products.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="aspect-[3/4] bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center border border-[#E8E0E4] dark:border-[#2E2230] space-y-4">
              <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2]">{t.shop.noProducts}</p>
              <button
                onClick={clearFilters}
                className="px-6 py-2.5 bg-plum-700 text-white text-xs font-medium"
              >
                {t.shop.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                {products.map((p, idx) => (
                  <ProductCard key={p._id} product={p} index={idx} />
                ))}
              </div>

              {page < totalPages && (
                <div className="mt-12 text-center">
                  <button
                    onClick={() => {
                      const next = page + 1;
                      setPage(next);
                      fetchProducts(next, true);
                    }}
                    disabled={loading}
                    className="px-8 py-3 border border-plum-700 text-plum-700 dark:text-plum-200 hover:bg-plum-700 hover:text-white text-sm font-medium transition-colors"
                  >
                    {t.shop.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm lg:hidden flex"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[85vw] h-full bg-[#FCFAF8] dark:bg-[#110C12] p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E8E0E4] dark:border-[#2E2230]">
              <h2 className="font-serif text-lg font-semibold">{t.shop.filters}</h2>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="min-h-screen" />}>
        <ShopContent />
      </Suspense>
    </StorefrontShell>
  );
}
