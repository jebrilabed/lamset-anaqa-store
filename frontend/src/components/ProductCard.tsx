"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Eye, ShoppingBag } from "lucide-react";
import { Product } from "@/types";
import { useApp } from "@/context/AppContext";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const {
    language,
    t,
    wishlist,
    toggleWishlist,
    setQuickViewProduct,
    addToCart,
    showToast,
    formatPrice,
  } = useApp();

  const name = (language === "ar" ? product.nameAr : product.nameEn) || "";
  const isWishlisted = wishlist.includes(product._id);
  const hasSale =
    product.salePrice !== null &&
    product.salePrice !== undefined &&
    product.salePrice < product.price;
  const discountPercent = hasSale
    ? Math.round(((product.price - Number(product.salePrice)) / product.price) * 100)
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const availableVariant = product.variants?.find((v) => v.stock > 0);
    if (!availableVariant) {
      showToast(t.product.outOfStock, "error");
      return;
    }
    const colorObj =
      product.colors.find((c) => c.nameEn.toLowerCase() === availableVariant.color.toLowerCase()) ||
      product.colors[0];

    addToCart({
      productId: product._id,
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      image: product.images[0],
      price: product.price,
      salePrice: product.salePrice,
      size: availableVariant.size,
      colorAr: colorObj?.nameAr || availableVariant.color,
      colorEn: colorObj?.nameEn || availableVariant.color,
      colorHex: colorObj?.hex || "#4B224B",
      quantity: 1,
      maxStock: availableVariant.stock,
    });
    showToast(t.product.addedToCart);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      className="group flex flex-col"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F6F2EE] dark:bg-[#1A131C] border border-[#E8E0E4]/60 dark:border-[#2E2230]">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            src={product.images[0]}
            alt={name || "لمسة أناقة"}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {product.images[1] && (
            <Image
              src={product.images[1]}
              alt={name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5 pointer-events-none">
          {hasSale && (
            <span className="px-2.5 py-1 bg-plum-700 text-white text-[11px] font-medium tracking-wide">
              -{discountPercent}%
            </span>
          )}
          {!hasSale && product.isNewArrival && (
            <span className="px-2.5 py-1 bg-[#FCFAF8]/95 dark:bg-[#110C12]/90 text-[#1E161E] dark:text-[#F7F3F0] text-[11px] font-medium border border-[#E8E0E4] dark:border-[#2E2230]">
              {t.product.newBadge}
            </span>
          )}
          {product.isBestSeller && !hasSale && !product.isNewArrival && (
            <span className="px-2.5 py-1 bg-gold-500 text-white text-[11px] font-medium">
              {t.product.bestSellerBadge}
            </span>
          )}
          {product.totalStock <= 0 && (
            <span className="px-2.5 py-1 bg-neutral-900/85 text-white text-[11px]">
              {t.product.outOfStock}
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product._id);
          }}
          aria-label="Wishlist"
          className="absolute top-3 end-3 w-8 h-8 rounded-full bg-[#FCFAF8]/90 dark:bg-[#110C12]/80 backdrop-blur-sm flex items-center justify-center border border-[#E8E0E4] dark:border-[#2E2230] text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300 transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? "fill-plum-700 text-plum-700 dark:fill-plum-400 dark:text-plum-400" : ""}`}
          />
        </button>

        {/* Quick Actions on Hover */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button
            onClick={(e) => {
              e.preventDefault();
              setQuickViewProduct(product);
            }}
            className="flex-1 py-2 px-3 bg-[#FCFAF8]/95 dark:bg-[#110C12]/95 text-[#1E161E] dark:text-[#F7F3F0] text-xs font-medium flex items-center justify-center gap-1.5 border border-[#E8E0E4] dark:border-[#2E2230] hover:bg-plum-700 hover:text-white dark:hover:bg-plum-600 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.product.quickView}</span>
          </button>
          <button
            onClick={handleQuickAdd}
            disabled={product.totalStock <= 0}
            className="flex-1 py-2 px-3 bg-plum-700 hover:bg-plum-800 disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.product.addToCart}</span>
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 space-y-1.5">
        {name && (
          <Link
            href={`/product/${product.slug}`}
            className="block text-sm font-medium text-[#1E161E] dark:text-[#F7F3F0] hover:text-plum-700 dark:hover:text-plum-300 transition-colors line-clamp-1"
          >
            {name}
          </Link>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm">
            {hasSale ? (
              <>
                <span className="font-semibold text-plum-700 dark:text-plum-300">
                  {formatPrice(Number(product.salePrice))}
                </span>
                <span className="text-xs text-[#6E626B] dark:text-[#B3A5B2] line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="font-semibold text-[#1E161E] dark:text-[#F7F3F0]">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 3).map((c) => (
              <span
                key={c.nameEn}
                title={language === "ar" ? c.nameAr : c.nameEn}
                className="w-3 h-3 rounded-full border border-[#E8E0E4] dark:border-[#2E2230]"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {/* Available Sizes */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {product.sizes.map((s) => (
              <span
                key={s}
                className="text-[10px] px-1.5 py-0.5 border border-[#E8E0E4] dark:border-[#2E2230] text-[#6E626B] dark:text-[#B3A5B2]"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
