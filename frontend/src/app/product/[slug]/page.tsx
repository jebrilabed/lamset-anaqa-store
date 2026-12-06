"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Heart,
  Ruler,
  Plus,
  Minus,
  CheckCircle2,
  ZoomIn,
  X,
  Download,
} from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ProductCard } from "@/components/ProductCard";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { downloadAllAttachments } from "@/lib/download";
import { Product } from "@/types";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    language,
    t,
    addToCart,
    wishlist,
    toggleWishlist,
    recentlyViewed,
    addRecentlyViewed,
    showToast,
    formatPrice,
  } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      try {
        const res = await apiFetch<{ product: Product; related: Product[] }>(`/products/${slug}`);
        setProduct(res.product);
        setRelated(res.related || []);
        setActiveImage(0);
        setSelectedSize("");
        setSelectedColor("");
        setQuantity(1);
        if (res.product?._id) {
          addRecentlyViewed(res.product._id);
        }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    if (slug) loadProduct();
  }, [slug, addRecentlyViewed]);

  useEffect(() => {
    async function loadRecent() {
      const ids = recentlyViewed.filter((id) => id !== product?._id).slice(0, 4);
      if (ids.length === 0) return;
      try {
        const res = await apiFetch<{ products: Product[] }>("/products?limit=20");
        setRecentProducts(res.products.filter((p) => ids.includes(p._id)).slice(0, 4));
      } catch {
        // ignore
      }
    }
    if (product) loadRecent();
  }, [product, recentlyViewed]);

  if (loading) {
    return (
      <StorefrontShell>
        <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
            <div className="h-6 w-1/3 bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
            <div className="h-32 w-full bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
          </div>
        </div>
      </StorefrontShell>
    );
  }

  if (!product) {
    return (
      <StorefrontShell>
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <h1 className="font-serif text-3xl font-semibold">
            {language === "ar" ? "القطعة غير متوفرة" : "Piece Not Found"}
          </h1>
        </div>
      </StorefrontShell>
    );
  }

  const name = language === "ar" ? product.nameAr : product.nameEn;
  const description = language === "ar" ? product.descriptionAr : product.descriptionEn;
  const material = language === "ar" ? product.materialAr : product.materialEn;
  const hasSale =
    product.salePrice !== null && product.salePrice !== undefined && product.salePrice < product.price;
  const isWishlisted = wishlist.includes(product._id);

  const selectedVariant =
    selectedSize && selectedColor
      ? product.variants.find(
          (v) => v.size === selectedSize && v.color.toLowerCase() === selectedColor.toLowerCase()
        )
      : null;

  const availableStock = selectedVariant ? selectedVariant.stock : product.totalStock;

  const handleAddToCart = () => {
    const needsSize = product.sizes.length > 0;
    const needsColor = product.colors.length > 0;
    if ((needsSize && !selectedSize) || (needsColor && !selectedColor)) {
      showToast(t.product.validationSelectSizeColor, "error");
      return;
    }

    const effSize = needsSize ? selectedSize : "Standard";
    const effColor = needsColor ? selectedColor : "Default";
    const matchedVariant = product.variants.find(
      (v) => v.size === effSize && v.color.toLowerCase() === effColor.toLowerCase()
    );
    const maxStock = matchedVariant ? matchedVariant.stock : product.totalStock || 20;

    if (maxStock < quantity) {
      showToast(t.product.outOfStock, "error");
      return;
    }

    const colorObj =
      product.colors.find((c) => c.nameEn.toLowerCase() === effColor.toLowerCase()) ||
      product.colors[0];

    addToCart({
      productId: product._id,
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      image: product.images[0],
      price: product.price,
      salePrice: product.salePrice,
      size: effSize,
      colorAr: colorObj?.nameAr || effColor,
      colorEn: colorObj?.nameEn || effColor,
      colorHex: colorObj?.hex || "#4B224B",
      quantity,
      maxStock,
    });
    showToast(t.product.addedToCart);
  };

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Single Main Image Only */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              className="relative aspect-[3/4] bg-[#F6F2EE] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] overflow-hidden group cursor-zoom-in"
              onClick={() => setZoomOpen(true)}
            >
              <Image
                src={product.images[0]}
                alt={name}
                fill
                priority
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 55vw"
              />
              <span className="absolute bottom-4 end-4 p-2.5 bg-[#FCFAF8]/90 dark:bg-[#110C12]/90 border border-[#E8E0E4] dark:border-[#2E2230]">
                <ZoomIn className="w-4 h-4" />
              </span>
            </motion.div>
          </div>

          {/* Info & Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-plum-700 dark:text-gold-400">
                {product.sku}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">{name}</h1>
              <div className="flex items-center gap-3 mt-3">
                {hasSale ? (
                  <>
                    <span className="text-2xl font-semibold text-plum-700 dark:text-plum-300">
                      {formatPrice(Number(product.salePrice))}
                    </span>
                    <span className="text-base text-[#6E626B] line-through">
                      {formatPrice(product.price)}
                    </span>
                  </>
                ) : (
                  <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#4A3E48] dark:text-[#D1C7D0] leading-relaxed">
              {description}
            </p>

            {/* Stock badge */}
            <div className="flex items-center gap-2 text-xs font-medium">
              <CheckCircle2
                className={`w-4 h-4 ${
                  availableStock > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
                }`}
              />
              <span>
                {availableStock > 0
                  ? availableStock <= 5
                    ? `${t.product.lowStock} (${availableStock})`
                    : t.product.inStock
                  : t.product.outOfStock}
              </span>
            </div>

            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider block mb-2.5">
                  {t.product.selectColor}
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.nameEn}
                      onClick={() => setSelectedColor(c.nameEn)}
                      className={`px-3.5 py-2 text-xs border flex items-center gap-2 transition-colors ${
                        selectedColor === c.nameEn
                          ? "border-plum-700 bg-plum-100/70 dark:bg-plum-900/40 dark:border-plum-400 font-semibold"
                          : "border-[#E8E0E4] dark:border-[#2E2230]"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      {language === "ar" ? c.nameAr : c.nameEn}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-semibold uppercase tracking-wider">
                    {t.product.selectSize}
                  </label>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    className="text-xs text-plum-700 dark:text-gold-400 flex items-center gap-1 hover:underline"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    {t.product.sizeGuide}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`min-w-[48px] py-2.5 px-3.5 text-xs font-medium border transition-colors ${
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

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-[#E8E0E4] dark:border-[#2E2230] h-12">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 h-full hover:bg-[#F6F2EE] dark:hover:bg-[#1A131C]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                  className="px-3.5 h-full hover:bg-[#F6F2EE] dark:hover:bg-[#1A131C]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 h-12 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {t.product.addToCart}
              </button>

              <button
                onClick={() => toggleWishlist(product._id)}
                aria-label="Wishlist"
                className="w-12 h-12 border border-[#E8E0E4] dark:border-[#2E2230] flex items-center justify-center hover:border-plum-700 transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? "fill-plum-700 text-plum-700 dark:fill-plum-400" : ""
                  }`}
                />
              </button>
            </div>

            {/* Download Main Image + Hidden Attachments (Extra Photos & Videos) */}
            {(product.images.length > 0 ||
              (product.attachments && product.attachments.length > 0)) && (
              <button
                type="button"
                onClick={() => {
                  const files = [
                    ...product.images.map((url, idx) => ({
                      url,
                      name: `${product.slug}-photo-${idx + 1}.jpg`,
                    })),
                    ...(product.attachments || []).map((a) => ({
                      url: a.url,
                      name: a.name,
                    })),
                  ];
                  downloadAllAttachments(files, product.slug);
                }}
                className="w-full py-3 px-4 border border-plum-700 dark:border-plum-400 text-plum-700 dark:text-plum-200 hover:bg-plum-700 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>
                  تحميل المرفقات ({product.images.length + (product.attachments?.length || 0)})
                </span>
              </button>
            )}

            {/* Material & Care */}
            {material && (
              <div className="pt-6 border-t border-[#E8E0E4] dark:border-[#2E2230] space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400">
                  {t.product.material}
                </h3>
                <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2]">{material}</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#E8E0E4] dark:border-[#2E2230]">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold mb-8">
              {t.product.relatedProducts}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {related.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E8E0E4] dark:border-[#2E2230]">
            <h2 className="font-serif text-2xl font-semibold mb-8">{t.product.recentlyViewed}</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {recentProducts.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSizeGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FCFAF8] dark:bg-[#110C12] p-6 border border-[#E8E0E4] dark:border-[#2E2230] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold">{t.product.sizeGuide}</h3>
              <button onClick={() => setShowSizeGuide(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E8E0E4] dark:border-[#2E2230] text-xs text-[#6E626B]">
                  <th className="py-2 text-start">{t.shop.sizes}</th>
                  <th className="py-2 text-start">{language === "ar" ? "الصدر" : "Bust"}</th>
                  <th className="py-2 text-start">{language === "ar" ? "الخصر" : "Waist"}</th>
                  <th className="py-2 text-start">{language === "ar" ? "الأرداف" : "Hips"}</th>
                </tr>
              </thead>
              <tbody>
                {t.product.sizeChart.map((row) => (
                  <tr key={row.size} className="border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60">
                    <td className="py-2.5 font-semibold">{row.size}</td>
                    <td className="py-2.5">{row.bust}</td>
                    <td className="py-2.5">{row.waist}</td>
                    <td className="py-2.5">{row.hips}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 end-5 p-2 text-white bg-white/10 rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative w-full max-w-2xl aspect-[3/4]">
            <Image
              src={product.images[activeImage]}
              alt={name}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
        </div>
      )}
    </StorefrontShell>
  );
}
