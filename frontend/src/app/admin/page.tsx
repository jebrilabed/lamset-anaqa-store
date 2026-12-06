"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Sparkles,
  Settings,
  LogOut,
  Sun,
  Moon,
  ExternalLink,
  Store,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { AdminOverview, AnalyticsData } from "@/components/admin/AdminOverview";
import { AdminProducts } from "@/components/admin/AdminProducts";
import { AdminOrders } from "@/components/admin/AdminOrders";
import { AdminCategories } from "@/components/admin/AdminCategories";
import { AdminMerchants } from "@/components/admin/AdminMerchants";
import {
  AdminChatbotPanel,
  AdminStoreSettingsPanel,
} from "@/components/admin/AdminChatbotAndSettings";

type Tab = "overview" | "products" | "categories" | "merchants" | "orders" | "customers" | "chatbot" | "settings";

export default function AdminDashboardPage() {
  const { theme, toggleTheme, t, formatPrice } = useApp();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      const data = await apiFetch<AnalyticsData>("/analytics/dashboard");
      setAnalytics(data);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    apiFetch<{ admin: { name: string } }>("/auth/me")
      .then((res) => {
        setAdminName(res.admin.name);
        setAuthChecked(true);
        loadAnalytics();
      })
      .catch(() => {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("lamset_admin_token");
        }
        router.push("/admin/login");
      });
  }, [router, loadAnalytics]);

  const handleLogout = async () => {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("lamset_admin_token");
    }
    router.push("/admin/login");
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FCFAF8] dark:bg-[#110C12] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-plum-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: t.admin.overview, icon: LayoutDashboard },
    { id: "orders", label: t.admin.orders, icon: ShoppingCart },
    { id: "products", label: t.admin.products, icon: Package },
    { id: "categories", label: t.admin.categories, icon: FolderTree },
    { id: "merchants", label: "التجار", icon: Store },
    { id: "customers", label: t.admin.customers, icon: Users },
    { id: "chatbot", label: t.admin.chatbot, icon: Sparkles },
    { id: "settings", label: t.admin.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F6F2EE] dark:bg-[#110C12] text-[#1E161E] dark:text-[#F7F3F0] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#FCFAF8] dark:bg-[#1A131C] border-b lg:border-b-0 lg:border-e border-[#E8E0E4] dark:border-[#2E2230] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 pb-6 border-b border-[#E8E0E4] dark:border-[#2E2230]">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gold-500/40">
              <Image src="/images/logo.png" alt="Logo" fill className="object-cover" sizes="40px" />
            </div>
            <div>
              <h1 className="font-serif text-base font-semibold text-plum-700 dark:text-[#F7F3F0]">
                {t.admin.title}
              </h1>
              <p className="text-[11px] text-[#6E626B] dark:text-[#B3A5B2]">{adminName}</p>
            </div>
          </div>

          <nav className="mt-6 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-plum-700 text-white"
                      : "text-[#6E626B] dark:text-[#B3A5B2] hover:bg-[#F5ECF6] dark:hover:bg-[#231A25]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-[#E8E0E4] dark:border-[#2E2230]">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-xs text-[#6E626B] hover:text-plum-700"
          >
            <ExternalLink className="w-4 h-4" />
            {t.admin.backToStore}
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <LogOut className="w-4 h-4" />
            {t.admin.logout}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#FCFAF8] dark:bg-[#1A131C] border-b border-[#E8E0E4] dark:border-[#2E2230] px-6 flex items-center justify-between">
          <span className="text-sm font-medium">
            {navItems.find((n) => n.id === activeTab)?.label}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="p-2 border border-[#E8E0E4] dark:border-[#2E2230]"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              onClick={handleLogout}
              className="lg:hidden p-2 border border-[#E8E0E4] dark:border-[#2E2230] text-rose-600"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "overview" && <AdminOverview data={analytics} />}
          {activeTab === "products" && <AdminProducts />}
          {activeTab === "categories" && <AdminCategories />}
          {activeTab === "merchants" && <AdminMerchants />}
          {activeTab === "orders" && <AdminOrders onRefreshAnalytics={loadAnalytics} />}
          {activeTab === "customers" && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl font-semibold">{t.admin.customers}</h2>
              <div className="bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E8E0E4] dark:border-[#2E2230] text-xs text-[#6E626B]">
                      <th className="p-4 text-start">{t.checkout.fullName}</th>
                      <th className="p-4 text-start">{t.checkout.phone}</th>
                      <th className="p-4 text-start">{t.checkout.city}</th>
                      <th className="p-4 text-start">{t.admin.orders}</th>
                      <th className="p-4 text-start">{t.cart.total}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.customers || []).map((c) => (
                      <tr
                        key={c.phone}
                        className="border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60 last:border-0"
                      >
                        <td className="p-4 font-medium">{c.fullName}</td>
                        <td className="p-4 font-mono text-xs" dir="ltr">{c.phone}</td>
                        <td className="p-4 text-xs">{c.city} — {c.area}</td>
                        <td className="p-4">{c.ordersCount}</td>
                        <td className="p-4 font-semibold">{formatPrice(c.totalSpent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {activeTab === "chatbot" && <AdminChatbotPanel analytics={analytics} />}
          {activeTab === "settings" && <AdminStoreSettingsPanel />}
        </main>
      </div>
    </div>
  );
}
