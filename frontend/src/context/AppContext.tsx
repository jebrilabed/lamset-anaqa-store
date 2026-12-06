"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { ar, TranslationDict } from "@/i18n/ar";
import { en } from "@/i18n/en";
import { CartItem, Language, Product, StoreSettings, Theme } from "@/types";
import { apiFetch } from "@/lib/api";

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "error" | "info";
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isRTL: boolean;
  t: TranslationDict;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, size: string, colorEn: string) => void;
  updateCartQty: (productId: string, size: string, colorEn: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  recentlyViewed: string[];
  addRecentlyViewed: (productId: string) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  settings: StoreSettings | null;
  refreshSettings: () => Promise<void>;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
  formatPrice: (amount: number) => string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_LANG = "lamset_lang";
const STORAGE_THEME = "lamset_theme";
const STORAGE_CART = "lamset_cart";
const STORAGE_WISHLIST = "lamset_wishlist";
const STORAGE_RECENT = "lamset_recent";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("ar");
  const [theme, setThemeState] = useState<Theme>("light");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [mounted, setMounted] = useState(false);

  const showToast = useCallback((text: string, type: "success" | "error" | "info" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiFetch<{ success: boolean; settings: StoreSettings }>("/settings");
      if (res.settings) setSettings(res.settings);
    } catch {
      // Backend might be starting up
    }
  }, []);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME) as Theme | null;
      const savedCart = localStorage.getItem(STORAGE_CART);
      const savedWishlist = localStorage.getItem(STORAGE_WISHLIST);
      const savedRecent = localStorage.getItem(STORAGE_RECENT);

      if (savedTheme === "dark" || savedTheme === "light") setThemeState(savedTheme);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));
    } catch {
      // Ignore storage errors
    }
    setMounted(true);
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
    localStorage.setItem(STORAGE_LANG, "ar");
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme, mounted]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
  }, [cart, mounted]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlist));
  }, [wishlist, mounted]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_RECENT, JSON.stringify(recentlyViewed));
  }, [recentlyViewed, mounted]);

  const setLanguage = (_lang: Language) => setLanguageState("ar");
  const toggleLanguage = () => setLanguageState("ar");
  const setTheme = (next: Theme) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === "light" ? "dark" : "light"));

  const addToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === newItem.productId &&
          item.size === newItem.size &&
          item.colorEn === newItem.colorEn
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(updated[idx].maxStock, updated[idx].quantity + newItem.quantity),
        };
        return updated;
      }
      return [...prev, newItem];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, size: string, colorEn: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.size === size && item.colorEn === colorEn)
      )
    );
  };

  const updateCartQty = (productId: string, size: string, colorEn: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, size, colorEn);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.size === size && item.colorEn === colorEn
          ? { ...item, quantity: Math.min(item.maxStock, qty) }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => {
    const unit = item.salePrice && item.salePrice < item.price ? item.salePrice : item.price;
    return sum + unit * item.quantity;
  }, 0);

  const t = language === "ar" ? ar : en;

  const formatPrice = useCallback(
    (amount: number) => {
      const symbol = settings?.currencySymbolAr || "₪";
      const formatted = Number(amount).toFixed(2).replace(/\.00$/, "");
      return `${formatted} ${symbol}`;
    },
    [settings]
  );

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        isRTL: language === "ar",
        t,
        theme,
        setTheme,
        toggleTheme,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        wishlist,
        toggleWishlist,
        recentlyViewed,
        addRecentlyViewed,
        quickViewProduct,
        setQuickViewProduct,
        settings,
        refreshSettings,
        showToast,
        formatPrice,
      }}
    >
      {children}

      {/* Global Toast Container */}
      <div className="fixed bottom-5 start-5 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 text-sm font-medium shadow-lg border backdrop-blur-md transition-all ${
              toast.type === "error"
                ? "bg-red-950/95 text-red-50 border-red-800"
                : "bg-plum-700/95 dark:bg-plum-800/95 text-white border-plum-500/40"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
