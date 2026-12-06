"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { CheckCircle2, Banknote, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { Order } from "@/types";

export default function CheckoutPage() {
  const { language, isRTL, t, cart, cartSubtotal, clearCart, settings, showToast, formatPrice } =
    useApp();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(t.checkout.cities[0]);
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const idempotencyRef = useRef(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const DirArrow = isRTL ? ArrowLeft : ArrowRight;
  const freeThreshold = settings?.freeShippingThreshold ?? 75;
  const baseShipping = settings?.shippingFee ?? 4;
  const shippingFee = cartSubtotal === 0 || cartSubtotal >= freeThreshold ? 0 : baseShipping;
  const total = cartSubtotal + shippingFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;

    if (!fullName.trim() || !phone.trim() || !city.trim() || !area.trim() || !address.trim()) {
      showToast(
        language === "ar" ? "يرجى تعبئة جميع الحقول المطلوبة" : "Please fill in all required fields",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; order: Order }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            city: city.trim(),
            area: area.trim(),
            address: address.trim(),
            notes: notes.trim(),
          },
          items: cart.map((item) => ({
            productId: item.productId,
            size: item.size,
            colorEn: item.colorEn,
            quantity: item.quantity,
          })),
          idempotencyKey: idempotencyRef.current,
        }),
      });

      setConfirmedOrder(res.order);
      clearCart();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Order failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <StorefrontShell>
        <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 sm:p-10 bg-[#F5ECF6] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] text-center space-y-6"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-plum-700 text-white flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="font-serif text-3xl font-semibold">{t.checkout.successTitle}</h1>
              <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2]">{t.checkout.successSubtitle}</p>
            </div>

            <div className="p-4 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] inline-block">
              <span className="text-xs text-[#6E626B] dark:text-[#B3A5B2] block">
                {t.checkout.orderRef}
              </span>
              <span className="text-lg font-mono font-bold text-plum-700 dark:text-gold-400">
                {confirmedOrder.orderNumber}
              </span>
            </div>

            <div className="text-start bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] p-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6E626B]">{t.checkout.fullName}</span>
                <span className="font-medium">{confirmedOrder.customer.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E626B]">{t.checkout.phone}</span>
                <span className="font-medium" dir="ltr">{confirmedOrder.customer.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E626B]">{t.checkout.city}</span>
                <span className="font-medium">
                  {confirmedOrder.customer.city} — {confirmedOrder.customer.area}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E8E0E4] dark:border-[#2E2230] font-semibold">
                <span>{t.cart.total} ({t.cart.codBadge})</span>
                <span className="text-plum-700 dark:text-gold-400">
                  {formatPrice(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-plum-700 hover:bg-plum-800 text-white text-sm font-medium transition-colors"
            >
              <span>{t.checkout.continueShopping}</span>
              <DirArrow className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </StorefrontShell>
    );
  }

  if (cart.length === 0) {
    return (
      <StorefrontShell>
        <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 mx-auto text-plum-700 dark:text-plum-300" />
          <h1 className="font-serif text-2xl font-semibold">{t.cart.emptyTitle}</h1>
          <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2]">{t.cart.emptyDesc}</p>
          <Link
            href="/shop"
            className="inline-block px-7 py-3 bg-plum-700 text-white text-sm font-medium"
          >
            {t.cart.browseShop}
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="mb-8 pb-6 border-b border-[#E8E0E4] dark:border-[#2E2230]">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">{t.checkout.title}</h1>
          <p className="text-sm text-[#6E626B] dark:text-[#B3A5B2] mt-1.5">{t.checkout.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Customer Delivery Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold mb-2">{t.checkout.fullName} *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2">{t.checkout.phone} *</label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="079XXXXXXX"
                  className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700 text-start"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold mb-2">{t.checkout.city} *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
                >
                  {t.checkout.cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2">{t.checkout.area} *</label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">{t.checkout.address} *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">{t.checkout.notes}</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
              />
            </div>

            {/* COD Only Payment Section */}
            <div className="pt-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400 mb-3">
                {t.checkout.paymentMethodTitle}
              </h2>
              <div className="p-4 border-2 border-plum-700 dark:border-plum-400 bg-[#F5ECF6]/60 dark:bg-[#1A131C] flex items-start gap-3">
                <Banknote className="w-5 h-5 text-plum-700 dark:text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">{t.checkout.codTitle}</p>
                  <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2] mt-1">
                    {t.checkout.codDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="p-6 sm:p-8 bg-[#F6F2EE]/80 dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-6">
              <h2 className="font-serif text-xl font-semibold">{t.checkout.orderSummary}</h2>

              <div className="space-y-4 max-h-80 overflow-y-auto">
                {cart.map((item) => {
                  const unit =
                    item.salePrice && item.salePrice < item.price ? item.salePrice : item.price;
                  return (
                    <div
                      key={`${item.productId}-${item.size}-${item.colorEn}`}
                      className="flex gap-3 text-sm"
                    >
                      <div className="relative w-14 h-18 bg-white shrink-0 border border-[#E8E0E4] dark:border-[#2E2230]">
                        <Image
                          src={item.image}
                          alt={language === "ar" ? item.nameAr : item.nameEn}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium line-clamp-1">
                          {language === "ar" ? item.nameAr : item.nameEn}
                        </p>
                        <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2]">
                          {item.size} • {language === "ar" ? item.colorAr : item.colorEn} ×{" "}
                          {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold">{formatPrice(unit * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#E8E0E4] dark:border-[#2E2230] space-y-2 text-sm">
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
                  <span className="text-plum-700 dark:text-gold-400">{formatPrice(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-plum-700 hover:bg-plum-800 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                {submitting ? t.checkout.placingOrder : t.checkout.placeOrder}
              </button>
            </div>
          </div>
        </form>
      </div>
    </StorefrontShell>
  );
}
