"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sun, Moon, Lock } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";

export default function AdminLoginPage() {
  const { theme, toggleTheme, t, showToast } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ token?: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (res.token && typeof window !== "undefined") {
        sessionStorage.setItem("lamset_admin_token", res.token);
      }
      router.push("/admin");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2EE] dark:bg-[#110C12] text-[#1E161E] dark:text-[#F7F3F0] flex flex-col justify-center items-center p-4">
      <div className="absolute top-4 end-4 flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 border border-[#E8E0E4] dark:border-[#2E2230] bg-white dark:bg-[#1A131C]"
        >
          {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>

      <div className="w-full max-w-md bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] p-8 sm:p-10 shadow-editorial dark:shadow-editorial-dark space-y-6">
        <div className="text-center space-y-3">
          <div className="relative w-14 h-14 mx-auto rounded-full overflow-hidden border border-gold-500/40">
            <Image src="/images/logo.png" alt={t.brand.name} fill className="object-cover" sizes="56px" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-plum-700 dark:text-[#F7F3F0]">
              {t.admin.loginTitle}
            </h1>
            <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2] mt-1">
              {t.admin.loginSubtitle}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">{t.admin.email}</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">{t.admin.password}</label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-4 py-3 text-sm outline-none focus:border-plum-700"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-plum-700 hover:bg-plum-800 disabled:opacity-60 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Lock className="w-4 h-4" />
            {t.admin.signIn}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs text-[#6E626B] hover:text-plum-700 underline">
            {t.admin.backToStore}
          </Link>
        </div>
      </div>
    </div>
  );
}
