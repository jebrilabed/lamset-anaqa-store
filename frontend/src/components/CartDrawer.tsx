"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, Truck } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function CartDrawer() {
  const {
    language,
    t,
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    settings,
    formatPrice,
  } = useApp();

  const freeThreshold = settings?.freeShippingThreshold ?? 75;
  const baseShipping = settings?.shippingFee ?? 4;
  const shippingFee = cartSubtotal === 0 || cartSubtotal >= freeThreshold ? 0 : baseShipping;
  const total = cartSubtotal + shippingFee;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeThreshold) * 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: language === "ar" ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: language === "ar" ? "-100%" : "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FCFAF8] dark:bg-[#110C12] text-[#1E161E] dark:text-[#F7F3F0] border-s border-[#E8E0E4] dark:border-[#2E2230] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E8E0E4] dark:border-[#2E2230] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-plum-700 dark:text-plum-300" />
                <h2 className="font-serif text-xl font-semibold">{t.cart.title}</h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Close"
                className="p-1.5 hover:bg-[#F6F2EE] dark:hover:bg-[#1A131C] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping bar */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#F5ECF6] dark:bg-[#1A131C] border-b border-[#E8E0E4] dark:border-[#2E2230]">
                <div className="flex items-center gap-2 text-xs font-medium text-plum-800 dark:text-plum-200 mb-2">
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>
                    {remainingForFree === 0
                      ? t.cart.freeShipping
                      : t.cart.freeShippingHint.replace("{amount}", String(remainingForFree.toFixed(0)))}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E8E0E4] dark:bg-[#2E2230] overflow-hidden">
                  <div
                    className="h-full bg-plum-700 dark:bg-gold-400 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#F5ECF6] dark:bg-[#1A131C] flex items-center justify-center text-plum-700 dark:text-plum-300">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-medium">{t.cart.emptyTitle}</p>
                    <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2] mt-1">{t.cart.emptyDesc}</p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium transition-colors"
                  >
                    {t.cart.browseShop}
                  </Link>
                </div>
              ) : (
                cart.map((item) => {
                  const unitPrice =
                    item.salePrice && item.salePrice < item.price ? item.salePrice : item.price;
                  return (
                    <div
                      key={`${item.productId}-${item.size}-${item.colorEn}`}
                      className="flex gap-4 pb-4 border-b border-[#E8E0E4] dark:border-[#2E2230]"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="relative w-20 h-28 bg-[#F6F2EE] dark:bg-[#1A131C] shrink-0 overflow-hidden border border-[#E8E0E4] dark:border-[#2E2230]"
                      >
                        <Image
                          src={item.image}
                          alt={language === "ar" ? item.nameAr : item.nameEn}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </Link>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="text-sm font-medium line-clamp-1 hover:text-plum-700 dark:hover:text-plum-300"
                            >
                              {language === "ar" ? item.nameAr : item.nameEn}
                            </Link>
                            <button
                              onClick={() => removeFromCart(item.productId, item.size, item.colorEn)}
                              aria-label={t.cart.remove}
                              className="text-[#6E626B] hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#6E626B] dark:text-[#B3A5B2] mt-1">
                            <span>{item.size}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-[#E8E0E4]"
                                style={{ backgroundColor: item.colorHex }}
                              />
                              {language === "ar" ? item.colorAr : item.colorEn}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center border border-[#E8E0E4] dark:border-[#2E2230]">
                            <button
                              onClick={() =>
                                updateCartQty(item.productId, item.size, item.colorEn, item.quantity - 1)
                              }
                              className="p-1.5 hover:bg-[#F6F2EE] dark:hover:bg-[#1A131C]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 text-xs font-medium">{item.quantity}</span>
                            <button
                              onClick={() =>
                                updateCartQty(item.productId, item.size, item.colorEn, item.quantity + 1)
                              }
                              className="p-1.5 hover:bg-[#F6F2EE] dark:hover:bg-[#1A131C]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold">
                            {formatPrice(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-[#E8E0E4] dark:border-[#2E2230] bg-[#F6F2EE]/60 dark:bg-[#1A131C] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6E626B] dark:text-[#B3A5B2]">
                    <span>{t.cart.subtotal}</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6E626B] dark:text-[#B3A5B2]">
                    <span>{t.cart.shipping}</span>
                    <span>{shippingFee === 0 ? t.cart.freeShipping : formatPrice(shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#E8E0E4] dark:border-[#2E2230]">
                    <span>{t.cart.total}</span>
                    <span className="text-plum-700 dark:text-plum-300">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="text-center text-[11px] text-[#6E626B] dark:text-[#B3A5B2]">
                  {t.cart.codBadge}
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="block w-full py-3.5 bg-plum-700 hover:bg-plum-800 text-white text-center text-sm font-medium transition-colors"
                >
                  {t.cart.checkoutBtn}
                </Link>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
