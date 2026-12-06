"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    language,
    t,
    addToCart,
    showToast,
    formatPrice,
  } = useApp();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes?.[0] || "");
      setSelectedColor(quickViewProduct.colors?.[0]?.nameEn || "");
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const name = language === "ar" ? quickViewProduct.nameAr : quickViewProduct.nameEn;
  const desc = language === "ar" ? quickViewProduct.descriptionAr : quickViewProduct.descriptionEn;
  const hasSale =
    quickViewProduct.salePrice !== null &&
    quickViewProduct.salePrice !== undefined &&
    quickViewProduct.salePrice < quickViewProduct.price;

  const handleAdd = () => {
    if (!selectedSize || !selectedColor) {
      showToast(t.product.validationSelectSizeColor, "error");
      return;
    }
    const variant = quickViewProduct.variants?.find(
      (v) => v.size === selectedSize && v.color.toLowerCase() === selectedColor.toLowerCase()
    );
    const maxStock = variant ? variant.stock : quickViewProduct.totalStock;
    if (maxStock <= 0) {
      showToast(t.product.outOfStock, "error");
      return;
    }
    const colorObj =
      quickViewProduct.colors.find((c) => c.nameEn === selectedColor) || quickViewProduct.colors[0];

    addToCart({
      productId: quickViewProduct._id,
      slug: quickViewProduct.slug,
      nameAr: quickViewProduct.nameAr,
      nameEn: quickViewProduct.nameEn,
      image: quickViewProduct.images[0],
      price: quickViewProduct.price,
      salePrice: quickViewProduct.salePrice,
      size: selectedSize,
      colorAr: colorObj?.nameAr || selectedColor,
      colorEn: colorObj?.nameEn || selectedColor,
      colorHex: colorObj?.hex || "#4B224B",
      quantity: 1,
      maxStock,
    });
    showToast(t.product.addedToCart);
    setQuickViewProduct(null);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl bg-[#FCFAF8] dark:bg-[#110C12] text-[#1E161E] dark:text-[#F7F3F0] border border-[#E8E0E4] dark:border-[#2E2230] grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl"
        >
          <button
            onClick={() => setQuickViewProduct(null)}
            aria-label="Close"
            className="absolute top-3 end-3 z-10 p-2 bg-[#FCFAF8]/90 dark:bg-[#1A131C]/90 border border-[#E8E0E4] dark:border-[#2E2230]"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative aspect-[3/4] bg-[#F6F2EE] dark:bg-[#1A131C]">
            <Image
              src={quickViewProduct.images[0]}
              alt={name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 380px"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h3 className="font-serif text-2xl font-semibold">{name}</h3>
              <div className="flex items-center gap-3">
                {hasSale ? (
                  <>
                    <span className="text-lg font-semibold text-plum-700 dark:text-plum-300">
                      {formatPrice(Number(quickViewProduct.salePrice))}
                    </span>
                    <span className="text-sm text-[#6E626B] line-through">
                      {formatPrice(quickViewProduct.price)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-semibold">{formatPrice(quickViewProduct.price)}</span>
                )}
              </div>
              <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2] leading-relaxed line-clamp-3">
                {desc}
              </p>

              {/* Colors */}
              {quickViewProduct.colors.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs font-medium block mb-2">{t.product.selectColor}</span>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.nameEn}
                        onClick={() => setSelectedColor(c.nameEn)}
                        className={`px-3 py-1.5 text-xs border flex items-center gap-2 transition-colors ${
                          selectedColor === c.nameEn
                            ? "border-plum-700 bg-plum-100/60 dark:bg-plum-900/40 dark:border-plum-400"
                            : "border-[#E8E0E4] dark:border-[#2E2230]"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/10"
                          style={{ backgroundColor: c.hex }}
                        />
                        {language === "ar" ? c.nameAr : c.nameEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {quickViewProduct.sizes.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs font-medium block mb-2">{t.product.selectSize}</span>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`min-w-[42px] py-1.5 px-3 text-xs font-medium border transition-colors ${
                          selectedSize === s
                            ? "bg-plum-700 text-white border-plum-700"
                            : "border-[#E8E0E4] dark:border-[#2E2230] hover:border-plum-700"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleAdd}
                className="w-full py-3 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {t.product.addToCart}
              </button>
              <Link
                href={`/product/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="block w-full py-2.5 text-center text-xs font-medium border border-[#E8E0E4] dark:border-[#2E2230] hover:border-plum-700 transition-colors"
              >
                {language === "ar" ? "عرض كافة التفاصيل" : "View Full Details"}
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
