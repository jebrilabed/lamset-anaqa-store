"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Store } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { Merchant } from "@/types";

export function AdminMerchants() {
  const { showToast } = useApp();
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const load = async () => {
    const res = await apiFetch<{ merchants: Merchant[] }>("/merchants").catch(() => ({
      merchants: [],
    }));
    setMerchants(res.merchants || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/merchants", {
        method: "POST",
        body: JSON.stringify({ name, phone, notes }),
      });
      setName("");
      setPhone("");
      setNotes("");
      showToast("تمت إضافة التاجر بنجاح");
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "فشلت الإضافة", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/merchants/${id}`, { method: "DELETE" });
      showToast("تم حذف التاجر");
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "فشل الحذف", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold">التجار والموردون</h2>
          <p className="text-xs text-[#6E626B] dark:text-[#B3A5B2] mt-1">
            أسماء التجار خاصة بالإدارة فقط ولا تظهر للعملاء في المتجر.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleCreate}
        className="p-5 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-semibold mb-1">اسم التاجر *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: شركة الأناقة"
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">رقم الهاتف (اختياري)</label>
          <input
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="05XXXXXXXX"
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs text-start"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">ملاحظات (اختياري)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          إضافة تاجر
        </button>
      </form>

      <div className="bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E0E4] dark:border-[#2E2230] text-xs text-[#6E626B]">
              <th className="p-4 text-start">اسم التاجر</th>
              <th className="p-4 text-start">رقم الهاتف</th>
              <th className="p-4 text-start">ملاحظات</th>
              <th className="p-4 text-end">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {merchants.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-xs text-[#6E626B]">
                  لا يوجد تجار مضافون بعد.
                </td>
              </tr>
            ) : (
              merchants.map((m) => (
                <tr
                  key={m._id}
                  className="border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60 last:border-0"
                >
                  <td className="p-4 font-medium flex items-center gap-2">
                    <Store className="w-4 h-4 text-plum-700 dark:text-gold-400" />
                    {m.name}
                  </td>
                  <td className="p-4 text-xs font-mono" dir="ltr">
                    {m.phone || "—"}
                  </td>
                  <td className="p-4 text-xs text-[#6E626B]">{m.notes || "—"}</td>
                  <td className="p-4 text-end">
                    <button onClick={() => handleDelete(m._id)} className="p-1.5 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
