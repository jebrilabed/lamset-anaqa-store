"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ShoppingBag, DollarSign, Clock, CheckCircle, Package, AlertTriangle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Order, Product } from "@/types";

export interface AnalyticsData {
  summary: {
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalProducts: number;
    lowStockCount: number;
  };
  lowStockProducts: Product[];
  recentOrders: Order[];
  revenueChart: { date: string; revenue: number; orders: number }[];
  customers: {
    phone: string;
    fullName: string;
    city: string;
    area: string;
    ordersCount: number;
    totalSpent: number;
    lastOrderAt: string;
  }[];
  chatbotAnalytics: {
    totalConversations: number;
    totalMessages: number;
    outOfScopeCount: number;
    unansweredCount: number;
    unansweredQueries: { sessionId: string; language: string; content: string; timestamp: string }[];
  };
}

export function AdminOverview({ data }: { data: AnalyticsData | null }) {
  const { language, t, formatPrice } = useApp();

  if (!data) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-28 bg-[#F6F2EE] dark:bg-[#1A131C] animate-pulse" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: t.admin.totalRevenue,
      value: formatPrice(data.summary.totalRevenue),
      icon: DollarSign,
      accent: "text-plum-700 dark:text-gold-400",
    },
    {
      label: t.admin.totalOrders,
      value: data.summary.totalOrders,
      icon: ShoppingBag,
      accent: "text-plum-700 dark:text-plum-300",
    },
    {
      label: t.admin.pendingOrders,
      value: data.summary.pendingOrders,
      icon: Clock,
      accent: "text-amber-600 dark:text-amber-400",
    },
    {
      label: t.admin.completedOrders,
      value: data.summary.completedOrders,
      icon: CheckCircle,
      accent: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: t.admin.totalProducts,
      value: data.summary.totalProducts,
      icon: Package,
      accent: "text-plum-700 dark:text-plum-300",
    },
    {
      label: t.admin.lowStock,
      value: data.summary.lowStockCount,
      icon: AlertTriangle,
      accent: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="p-5 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2]">{c.label}</p>
                <p className="text-2xl font-semibold mt-1.5">{c.value}</p>
              </div>
              <div className={`p-3 bg-[#F5ECF6] dark:bg-[#231A25] ${c.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <div className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
        <h3 className="font-serif text-xl font-semibold mb-6">{t.admin.revenueChart}</h3>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.revenueChart}>
              <defs>
                <linearGradient id="plumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4B224B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#4B224B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E0E4" opacity={0.4} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#4B224B"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#plumGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
          <h3 className="font-serif text-lg font-semibold mb-4">{t.admin.recentOrders}</h3>
          <div className="space-y-3">
            {data.recentOrders.map((ord) => (
              <div
                key={ord._id}
                className="flex items-center justify-between text-sm py-2.5 border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60 last:border-0"
              >
                <div>
                  <p className="font-medium">{ord.customer.fullName}</p>
                  <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2]">
                    {ord.orderNumber} • {ord.customer.city}
                  </p>
                </div>
                <div className="text-end">
                  <p className="font-semibold">{formatPrice(ord.total)}</p>
                  <span className="text-[11px] px-2 py-0.5 bg-[#F5ECF6] dark:bg-[#231A25] text-plum-700 dark:text-plum-300">
                    {t.admin.status[ord.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
          <h3 className="font-serif text-lg font-semibold mb-4">{t.admin.lowStock}</h3>
          <div className="space-y-3">
            {data.lowStockProducts.map((prod) => (
              <div
                key={prod._id}
                className="flex items-center justify-between text-sm py-2.5 border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60 last:border-0"
              >
                <div>
                  <p className="font-medium">{language === "ar" ? prod.nameAr : prod.nameEn}</p>
                  <p className="text-xs text-[#6E626B]">{prod.sku}</p>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 ${
                    prod.totalStock <= 3
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  {prod.totalStock} {language === "ar" ? "متبقي" : "left"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
