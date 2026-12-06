"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { Order, OrderStatus } from "@/types";

const STATUSES: OrderStatus[] = ["new", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export function AdminOrders({ onRefreshAnalytics }: { onRefreshAnalytics: () => void }) {
  const { language, t, showToast, formatPrice } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [notes, setNotes] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);
      const res = await apiFetch<{ orders: Order[] }>(`/orders?${params.toString()}`);
      setOrders(res.orders || []);
    } catch {
      // ignore
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, internalNotes: notes }),
      });
      showToast(language === "ar" ? "تم تحديث حالة الطلب" : "Order status updated");
      loadOrders();
      onRefreshAnalytics();
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status, internalNotes: notes } : null));
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-semibold">{t.admin.orders}</h2>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === "ar" ? "بحث برقم الطلب أو الهاتف..." : "Search ref, name, phone..."}
            className="bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs outline-none"
          >
            <option value="all">{language === "ar" ? "كل الحالات" : "All Statuses"}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t.admin.status[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E0E4] dark:border-[#2E2230] text-xs text-[#6E626B]">
              <th className="p-4 text-start">{language === "ar" ? "رقم الطلب" : "Order Ref"}</th>
              <th className="p-4 text-start">{language === "ar" ? "العميلة" : "Customer"}</th>
              <th className="p-4 text-start">{t.checkout.city}</th>
              <th className="p-4 text-start">{t.cart.total}</th>
              <th className="p-4 text-start">{language === "ar" ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((ord) => (
              <tr
                key={ord._id}
                onClick={() => {
                  setSelectedOrder(ord);
                  setNotes(ord.internalNotes || "");
                }}
                className="border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60 hover:bg-[#F5ECF6]/40 dark:hover:bg-[#231A25]/40 cursor-pointer"
              >
                <td className="p-4 font-mono text-xs font-semibold">{ord.orderNumber}</td>
                <td className="p-4">
                  <p className="font-medium">{ord.customer.fullName}</p>
                  <p className="text-xs text-[#6E626B]" dir="ltr">{ord.customer.phone}</p>
                </td>
                <td className="p-4 text-xs">{ord.customer.city} — {ord.customer.area}</td>
                <td className="p-4 font-semibold">{formatPrice(ord.total)}</td>
                <td className="p-4" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={ord.status}
                    onChange={(e) => handleStatusChange(ord._id, e.target.value as OrderStatus)}
                    className="bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-2.5 py-1.5 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t.admin.status[s]}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Order Details */}
      {selectedOrder && (
        <div className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold">
              {selectedOrder.orderNumber} — {selectedOrder.customer.fullName}
            </h3>
            <button
              onClick={() => setSelectedOrder(null)}
              className="text-xs underline text-[#6E626B]"
            >
              {language === "ar" ? "إغلاق" : "Close"}
            </button>
          </div>
          <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2]">
            {selectedOrder.customer.city}, {selectedOrder.customer.area} — {selectedOrder.customer.address}
          </p>
          <div className="space-y-2 border-y border-[#E8E0E4] dark:border-[#2E2230] py-3">
            {selectedOrder.items.map((item, i) => (
              <div key={i} className="flex justify-between text-xs">
                <span>
                  {language === "ar" ? item.productNameAr : item.productNameEn} ({item.size} /{" "}
                  {language === "ar" ? item.colorAr : item.colorEn}) × {item.quantity}
                </span>
                <span className="font-semibold">{formatPrice(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === "ar" ? "ملاحظات داخلية..." : "Internal admin notes..."}
              className="flex-1 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs"
            />
            <button
              onClick={() => handleStatusChange(selectedOrder._id, selectedOrder.status)}
              className="px-4 py-2 bg-plum-700 text-white text-xs font-medium"
            >
              {t.admin.save}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
