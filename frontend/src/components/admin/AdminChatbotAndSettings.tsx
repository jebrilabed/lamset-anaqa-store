"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { FAQItem, StoreSettings } from "@/types";
import { AnalyticsData } from "./AdminOverview";

export function AdminChatbotPanel({ analytics }: { analytics: AnalyticsData | null }) {
  const { language, t, settings, refreshSettings, showToast } = useApp();
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [qAr, setQAr] = useState("");
  const [qEn, setQEn] = useState("");
  const [aAr, setAAr] = useState("");
  const [aEn, setAEn] = useState("");

  const [botConfig, setBotConfig] = useState({
    enabled: settings?.chatbot?.enabled ?? true,
    provider: settings?.chatbot?.provider || "openai",
    model: settings?.chatbot?.model || "gpt-4o-mini",
    welcomeMessageAr: settings?.chatbot?.welcomeMessageAr || "",
    welcomeMessageEn: settings?.chatbot?.welcomeMessageEn || "",
    approvedKnowledgeAr: settings?.chatbot?.approvedKnowledgeAr || "",
    approvedKnowledgeEn: settings?.chatbot?.approvedKnowledgeEn || "",
  });

  useEffect(() => {
    if (settings?.chatbot) {
      setBotConfig({
        enabled: settings.chatbot.enabled,
        provider: settings.chatbot.provider,
        model: settings.chatbot.model,
        welcomeMessageAr: settings.chatbot.welcomeMessageAr,
        welcomeMessageEn: settings.chatbot.welcomeMessageEn,
        approvedKnowledgeAr: settings.chatbot.approvedKnowledgeAr,
        approvedKnowledgeEn: settings.chatbot.approvedKnowledgeEn,
      });
    }
  }, [settings]);

  const loadFaqs = () => {
    apiFetch<{ faqs: FAQItem[] }>("/faqs?includeUnpublished=true")
      .then((res) => setFaqs(res.faqs || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const saveBotConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/settings", {
        method: "PUT",
        body: JSON.stringify({
          chatbot: {
            ...settings?.chatbot,
            ...botConfig,
          },
        }),
      });
      await refreshSettings();
      showToast(language === "ar" ? "تم حفظ إعدادات المساعد" : "Assistant settings saved");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/faqs", {
        method: "POST",
        body: JSON.stringify({ questionAr: qAr, questionEn: qEn, answerAr: aAr, answerEn: aEn }),
      });
      setQAr("");
      setQEn("");
      setAAr("");
      setAEn("");
      loadFaqs();
      showToast(language === "ar" ? "تمت إضافة السؤال" : "FAQ added");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  const deleteFaq = async (id: string) => {
    await apiFetch(`/faqs/${id}`, { method: "DELETE" });
    loadFaqs();
  };

  return (
    <div className="space-y-8">
      <h2 className="font-serif text-2xl font-semibold">{t.admin.chatbot}</h2>

      {/* Analytics summary */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
            <p className="text-xs text-[#6E626B]">{language === "ar" ? "المحادثات" : "Conversations"}</p>
            <p className="text-xl font-semibold mt-1">{analytics.chatbotAnalytics.totalConversations}</p>
          </div>
          <div className="p-4 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
            <p className="text-xs text-[#6E626B]">{language === "ar" ? "الرسائل" : "Total Messages"}</p>
            <p className="text-xl font-semibold mt-1">{analytics.chatbotAnalytics.totalMessages}</p>
          </div>
          <div className="p-4 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
            <p className="text-xs text-[#6E626B]">{language === "ar" ? "خارج النطاق" : "Out of Scope Blocked"}</p>
            <p className="text-xl font-semibold mt-1">{analytics.chatbotAnalytics.outOfScopeCount}</p>
          </div>
          <div className="p-4 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230]">
            <p className="text-xs text-[#6E626B]">{language === "ar" ? "أسئلة غير مجابة" : "Unanswered"}</p>
            <p className="text-xl font-semibold mt-1">{analytics.chatbotAnalytics.unansweredCount}</p>
          </div>
        </div>
      )}

      {/* Bot Config Form */}
      <form
        onSubmit={saveBotConfig}
        className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-4 text-sm"
      >
        <div className="flex items-center justify-between">
          <span className="font-semibold">{language === "ar" ? "تفعيل المساعد الذكي" : "Enable AI Assistant"}</span>
          <input
            type="checkbox"
            checked={botConfig.enabled}
            onChange={(e) => setBotConfig({ ...botConfig, enabled: e.target.checked })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Provider</label>
            <input
              dir="ltr"
              value={botConfig.provider}
              onChange={(e) => setBotConfig({ ...botConfig, provider: e.target.value })}
              className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Model</label>
            <input
              dir="ltr"
              value={botConfig.model}
              onChange={(e) => setBotConfig({ ...botConfig, model: e.target.value })}
              className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">رسالة الترحيب (عربي)</label>
            <textarea
              rows={2}
              value={botConfig.welcomeMessageAr}
              onChange={(e) => setBotConfig({ ...botConfig, welcomeMessageAr: e.target.value })}
              className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Welcome Message (English)</label>
            <textarea
              rows={2}
              dir="ltr"
              value={botConfig.welcomeMessageEn}
              onChange={(e) => setBotConfig({ ...botConfig, welcomeMessageEn: e.target.value })}
              className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
            />
          </div>
        </div>
        <button type="submit" className="px-6 py-2.5 bg-plum-700 text-white text-xs font-medium">
          {t.admin.save}
        </button>
      </form>

      {/* FAQs Management */}
      <div className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-4">
        <h3 className="font-serif text-lg font-semibold">{t.policies.faqTitle}</h3>
        <form onSubmit={addFaq} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            required
            placeholder="السؤال (عربي)"
            value={qAr}
            onChange={(e) => setQAr(e.target.value)}
            className="bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
          <input
            required
            dir="ltr"
            placeholder="Question (English)"
            value={qEn}
            onChange={(e) => setQEn(e.target.value)}
            className="bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
          <input
            required
            placeholder="الإجابة (عربي)"
            value={aAr}
            onChange={(e) => setAAr(e.target.value)}
            className="bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
          <input
            required
            dir="ltr"
            placeholder="Answer (English)"
            value={aEn}
            onChange={(e) => setAEn(e.target.value)}
            className="bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
          <button
            type="submit"
            className="sm:col-span-2 py-2 bg-plum-700 text-white font-medium flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {language === "ar" ? "إضافة سؤال شائع" : "Add FAQ"}
          </button>
        </form>

        <div className="space-y-2 pt-2">
          {faqs.map((f) => (
            <div
              key={f._id}
              className="p-3 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-semibold">{language === "ar" ? f.questionAr : f.questionEn}</p>
                <p className="text-[#6E626B] mt-0.5">{language === "ar" ? f.answerAr : f.answerEn}</p>
              </div>
              <button onClick={() => deleteFaq(f._id)} className="p-1.5 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminStoreSettingsPanel() {
  const { language, t, settings, refreshSettings, showToast } = useApp();
  const [form, setForm] = useState<Partial<StoreSettings>>({});

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/settings", { method: "PUT", body: JSON.stringify(form) });
      await refreshSettings();
      showToast(language === "ar" ? "تم حفظ إعدادات المتجر" : "Store settings saved");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="p-6 bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-5 text-sm"
    >
      <h2 className="font-serif text-2xl font-semibold">{t.admin.settings}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">اسم المتجر (عربي)</label>
          <input
            value={form.storeNameAr || ""}
            onChange={(e) => setForm({ ...form, storeNameAr: e.target.value })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Store Name (English)</label>
          <input
            dir="ltr"
            value={form.storeNameEn || ""}
            onChange={(e) => setForm({ ...form, storeNameEn: e.target.value })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Shipping Fee</label>
          <input
            type="number"
            value={form.shippingFee ?? 4}
            onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Free Shipping Threshold</label>
          <input
            type="number"
            value={form.freeShippingThreshold ?? 75}
            onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">شريط الإعلان (عربي)</label>
          <input
            value={form.announcementAr || ""}
            onChange={(e) => setForm({ ...form, announcementAr: e.target.value })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Announcement Bar (English)</label>
          <input
            dir="ltr"
            value={form.announcementEn || ""}
            onChange={(e) => setForm({ ...form, announcementEn: e.target.value })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">WhatsApp</label>
          <input
            dir="ltr"
            value={form.whatsappNumber || ""}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Contact Email</label>
          <input
            dir="ltr"
            value={form.contactEmail || ""}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
          />
        </div>
      </div>

      <button type="submit" className="px-7 py-3 bg-plum-700 hover:bg-plum-800 text-white text-xs font-medium">
        {t.admin.save}
      </button>
    </form>
  );
}
