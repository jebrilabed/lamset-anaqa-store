"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Tag } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { Category } from "@/types";

export function AdminCategories() {
  const { t, showToast } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [nameAr, setNameAr] = useState("");

  const load = async () => {
    const res = await apiFetch<{ categories: Category[] }>("/categories?includeInactive=true").catch(
      () => ({ categories: [] })
    );
    setCategories(res.categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({
          nameAr,
          isActive: true,
        }),
      });
      setNameAr("");
      showToast("تمت إضافة التصنيف");
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "حدث خطأ", "error");
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/categories/${id}`, { method: "DELETE" });
    showToast("تم الحذف");
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-2xl font-semibold">{t.admin.categories}</h2>

      <form
        onSubmit={handleCreate}
        className="p-5 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-semibold mb-1">اسم التصنيف *</label>
          <input
            required
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            placeholder="مثال: فساتين سهرة"
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          إضافة تصنيف
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((c) => (
          <div
            key={c._id}
            className="p-4 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <Tag className="w-4 h-4 text-plum-700 dark:text-gold-400" />
              <p className="font-medium text-sm">{c.nameAr}</p>
            </div>
            <button onClick={() => handleDelete(c._id)} className="p-1.5 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
