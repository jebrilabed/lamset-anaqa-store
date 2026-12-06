"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, X, Upload, Download, Paperclip } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { apiFetch } from "@/lib/api";
import { downloadAllAttachments } from "@/lib/download";
import { Category, Merchant, Product, ProductAttachment, ProductColor, ProductVariant } from "@/types";

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];

export function AdminProducts() {
  const { t, showToast, formatPrice } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const [customSize, setCustomSize] = useState("");
  const [newColorAr, setNewColorAr] = useState("");
  const [newColorHex, setNewColorHex] = useState("#4B224B");

  const [form, setForm] = useState({
    descriptionAr: "",
    category: "",
    merchant: "",
    price: "",
    salePrice: "",
    images: [] as string[],
    attachments: [] as ProductAttachment[],
    sizes: [] as string[],
    colors: [] as ProductColor[],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    isPublished: true,
  });

  const buildVariants = (sizes: string[], colors: ProductColor[]): ProductVariant[] => {
    const effectiveSizes = sizes.length > 0 ? sizes : ["Standard"];
    const effectiveColors = colors.length > 0 ? colors.map((c) => c.nameEn) : ["Default"];
    const list: ProductVariant[] = [];
    for (const s of effectiveSizes) {
      for (const c of effectiveColors) {
        list.push({ size: s, color: c, stock: 20 });
      }
    }
    return list;
  };

  const loadData = async () => {
    try {
      const [pRes, cRes, mRes] = await Promise.all([
        apiFetch<{ products: Product[] }>("/products?includeUnpublished=true&limit=50"),
        apiFetch<{ categories: Category[] }>("/categories?includeInactive=true"),
        apiFetch<{ merchants: Merchant[] }>("/merchants"),
      ]);
      setProducts(pRes.products || []);
      setCategories(cRes.categories || []);
      setMerchants(mRes.merchants || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      descriptionAr: "",
      category: "",
      merchant: "",
      price: "",
      salePrice: "",
      images: [],
      attachments: [],
      sizes: [],
      colors: [],
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: false,
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    const merchantId =
      p.merchant && typeof p.merchant === "object"
        ? p.merchant._id
        : typeof p.merchant === "string"
        ? p.merchant
        : "";
    setForm({
      descriptionAr: p.descriptionAr || "",
      category: typeof p.category === "string" ? p.category : p.category?._id || "",
      merchant: merchantId,
      price: String(p.price),
      salePrice: p.salePrice ? String(p.salePrice) : "",
      images: p.images || [],
      attachments: p.attachments || [],
      sizes: p.sizes || [],
      colors: p.colors || [],
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isPublished: p.isPublished,
    });
    setModalOpen(true);
  };

  const toggleSize = (size: string) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size];
      return { ...prev, sizes: nextSizes };
    });
  };

  const addCustomSize = () => {
    const trimmed = customSize.trim().toUpperCase();
    if (!trimmed) return;
    if (!form.sizes.includes(trimmed)) {
      setForm((prev) => ({ ...prev, sizes: [...prev.sizes, trimmed] }));
    }
    setCustomSize("");
  };

  const addColor = () => {
    const arName = newColorAr.trim();
    if (!arName) {
      showToast("يرجى كتابة اسم اللون", "error");
      return;
    }
    const enKey = `color-${newColorHex.replace("#", "")}-${Date.now().toString().slice(-3)}`;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { nameAr: arName, nameEn: enKey, hex: newColorHex }],
    }));
    setNewColorAr("");
  };

  const removeColor = (nameEn: string) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c.nameEn !== nameEn),
    }));
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await apiFetch<{ url: string }>("/upload", { method: "POST", body: fd });
      setForm((prev) => ({ ...prev, images: [res.url] }));
      showToast("تم رفع الصورة الرئيسية");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "فشل رفع الصورة", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: ProductAttachment[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("image", file);
        const res = await apiFetch<{ url: string; type?: "image" | "video"; name?: string }>(
          "/upload",
          { method: "POST", body: fd }
        );
        uploaded.push({
          url: res.url,
          type: res.type || (file.type.startsWith("video/") ? "video" : "image"),
          name: res.name || file.name,
        });
      }
      setForm((prev) => ({ ...prev, attachments: [...prev.attachments, ...uploaded] }));
      showToast("تم رفع المرفقات بنجاح");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "فشل رفع المرفق", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadAll = (images: string[], attachments: ProductAttachment[], prefix: string) => {
    const files = [
      ...images.map((url, idx) => ({
        url,
        name: `${prefix}-image-${idx + 1}.jpg`,
      })),
      ...attachments.map((a) => ({ url: a.url, name: a.name })),
    ];
    if (files.length > 0) {
      downloadAllAttachments(files, prefix);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.images.length === 0) {
      showToast("يرجى رفع الصورة الرئيسية للمنتج", "error");
      return;
    }
    if (!form.category) {
      showToast("يرجى اختيار التصنيف", "error");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      showToast("يرجى إدخال سعر صحيح", "error");
      return;
    }

    const payload = {
      nameAr: "",
      nameEn: "",
      descriptionAr: form.descriptionAr || "",
      descriptionEn: form.descriptionAr || "",
      category: form.category,
      merchant: form.merchant || null,
      price: Number(form.price),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      images: form.images,
      attachments: form.attachments,
      sizes: form.sizes,
      colors: form.colors,
      variants: buildVariants(form.sizes, form.colors),
      isFeatured: form.isFeatured,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival,
      isPublished: form.isPublished,
    };

    try {
      if (editing) {
        await apiFetch(`/products/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/products", { method: "POST", body: JSON.stringify(payload) });
      }
      showToast("تم حفظ المنتج بنجاح");
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "فشل الحفظ", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      showToast("تم حذف المنتج");
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "فشل الحذف", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-semibold">{t.admin.products}</h2>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {t.admin.addProduct}
        </button>
      </div>

      <div className="bg-[#FCFAF8] dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E0E4] dark:border-[#2E2230] text-xs text-[#6E626B]">
              <th className="p-4 text-start">صورة المنتج</th>
              <th className="p-4 text-start">التصنيف / التاجر</th>
              <th className="p-4 text-start">السعر</th>
              <th className="p-4 text-start">الحالة</th>
              <th className="p-4 text-end">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const merchantName =
                p.merchant && typeof p.merchant === "object" ? p.merchant.name : "—";
              const categoryName =
                p.category && typeof p.category === "object" ? p.category.nameAr : "—";
              const totalFiles = p.images.length + (p.attachments?.length || 0);
              return (
                <tr
                  key={p._id}
                  className="border-b border-[#E8E0E4]/60 dark:border-[#2E2230]/60 last:border-0"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-24 h-32 bg-[#F6F2EE] shrink-0 border border-[#E8E0E4] dark:border-[#2E2230]">
                        {p.images[0] && (
                          <Image
                            src={p.images[0]}
                            alt={p.nameAr || "صورة المنتج"}
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        )}
                      </div>
                      <div className="space-y-1.5">
                        {p.colors && p.colors.length > 0 && (
                          <div className="flex items-center gap-1">
                            {p.colors.map((c) => (
                              <span
                                key={c.nameEn}
                                title={c.nameAr}
                                className="w-3 h-3 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </div>
                        )}
                        {p.sizes && p.sizes.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {p.sizes.map((s) => (
                              <span
                                key={s}
                                className="text-[10px] px-1.5 py-0.5 border border-[#E8E0E4] dark:border-[#2E2230]"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs space-y-1">
                    <p className="font-medium">{categoryName}</p>
                    <p className="text-[#6E626B] dark:text-[#B3A5B2]">{merchantName}</p>
                  </td>
                  <td className="p-4">
                    {p.salePrice ? (
                      <span className="text-plum-700 dark:text-gold-400 font-semibold">
                        {formatPrice(p.salePrice)}
                      </span>
                    ) : (
                      formatPrice(p.price)
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs px-2 py-0.5 ${
                        p.isPublished
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-neutral-200 text-neutral-700"
                      }`}
                    >
                      {p.isPublished ? "منشور" : "مسودة"}
                    </span>
                  </td>
                  <td className="p-4 text-end">
                    <div className="inline-flex items-center gap-2">
                      {totalFiles > 0 && (
                        <button
                          onClick={() =>
                            handleDownloadAll(p.images, p.attachments || [], p.slug || "product")
                          }
                          title={`تحميل الصورة والمرفقات (${totalFiles})`}
                          className="p-1.5 hover:text-plum-700"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => openEdit(p)} className="p-1.5 hover:text-plum-700">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="p-1.5 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#FCFAF8] dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E0E4] dark:border-[#2E2230]">
              <h3 className="font-serif text-xl font-semibold">
                {editing ? t.admin.editProduct : t.admin.addProduct}
              </h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 text-sm">
              {/* Single Main Image */}
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  الصورة الرئيسية * (تظهر للعميل)
                </label>
                <div className="flex items-center gap-4">
                  {form.images[0] && (
                    <div className="relative w-24 h-32 border border-[#E8E0E4]">
                      <Image src={form.images[0]} alt="" fill className="object-cover" sizes="96px" />
                    </div>
                  )}
                  <label className="px-4 py-2.5 border border-dashed border-plum-700 text-xs cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-4 h-4" />
                    {uploading
                      ? "جاري الرفع..."
                      : form.images[0]
                      ? "تغيير الصورة الرئيسية"
                      : "رفع الصورة الرئيسية"}
                    <input type="file" accept="image/*" className="hidden" onChange={handleMainImageUpload} />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">التصنيف *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
                  >
                    <option value="">اختاري التصنيف...</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    التاجر (خاص بالإدارة فقط)
                  </label>
                  <select
                    value={form.merchant}
                    onChange={(e) => setForm({ ...form, merchant: e.target.value })}
                    className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
                  >
                    <option value="">بدون تاجر محدد</option>
                    {merchants.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">السعر (₪) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="مثال: 120"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">سعر التخفيض (₪ اختياري)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.salePrice}
                    onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                    className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">وصف المنتج (اختياري)</label>
                <textarea
                  rows={3}
                  value={form.descriptionAr}
                  onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                  className="w-full bg-white dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-2"
                />
              </div>

              {/* Dynamic Sizes Manager */}
              <div className="p-4 bg-[#F6F2EE]/70 dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-3">
                <label className="block text-xs font-semibold">الأحجام المتوفرة (اختياري)</label>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set([...PRESET_SIZES, ...form.sizes])).map((s) => {
                    const active = form.sizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(s)}
                        className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                          active
                            ? "bg-plum-700 text-white border-plum-700"
                            : "bg-white dark:bg-[#110C12] border-[#E8E0E4] dark:border-[#2E2230]"
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="إضافة مقاس مخصص (مثل: 38 أو 40)"
                    className="flex-1 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="px-4 py-1.5 bg-plum-700 text-white text-xs font-medium"
                  >
                    إضافة مقاس
                  </button>
                </div>
              </div>

              {/* Dynamic Colors Manager */}
              <div className="p-4 bg-[#F6F2EE]/70 dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-3">
                <label className="block text-xs font-semibold">الألوان المتوفرة (اختياري)</label>
                {form.colors.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.colors.map((c) => (
                      <div
                        key={c.nameEn}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] text-xs"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.nameAr}</span>
                        <button
                          type="button"
                          onClick={() => removeColor(c.nameEn)}
                          className="text-[#6E626B] hover:text-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 items-center">
                  <input
                    type="text"
                    value={newColorAr}
                    onChange={(e) => setNewColorAr(e.target.value)}
                    placeholder="اسم اللون (مثل: أسود)"
                    className="bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-3 py-1.5 text-xs"
                  />
                  <div className="flex items-center gap-2 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] px-2 py-1">
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="w-7 h-6 cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-xs font-mono" dir="ltr">
                      {newColorHex}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addColor}
                    className="px-4 py-2 bg-plum-700 text-white text-xs font-medium"
                  >
                    + إضافة لون
                  </button>
                </div>
              </div>

              {/* Hidden Attachments (Images or Videos - Download Only) */}
              <div className="p-4 bg-[#F6F2EE]/70 dark:bg-[#1A131C] border border-[#E8E0E4] dark:border-[#2E2230] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold">
                    المرفقات (صور وفيديوهات للتحميل فقط — لا تظهر للعرض)
                  </label>
                  {(form.images.length > 0 || form.attachments.length > 0) && (
                    <button
                      type="button"
                      onClick={() => handleDownloadAll(form.images, form.attachments, "product")}
                      className="px-3 py-1.5 border border-plum-700 text-plum-700 dark:text-plum-300 text-xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      تحميل الكل ({form.images.length + form.attachments.length})
                    </button>
                  )}
                </div>

                {form.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-2.5 py-1.5 bg-white dark:bg-[#110C12] border border-[#E8E0E4] dark:border-[#2E2230] text-xs"
                      >
                        <Paperclip className="w-3 h-3 text-plum-700 dark:text-gold-400" />
                        <span className="max-w-[140px] truncate">{att.name}</span>
                        <span className="text-[10px] text-[#6E626B]">
                          ({att.type === "video" ? "فيديو" : "صورة"})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              attachments: prev.attachments.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="inline-flex px-3 py-2 border border-dashed border-plum-700 text-xs cursor-pointer items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "جاري الرفع..." : "إضافة مرفقات (صور أو فيديوهات)"}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    onChange={handleAttachmentUpload}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                {[
                  { key: "isPublished", label: "منشور" },
                  { key: "isNewArrival", label: "وصل حديثاً" },
                  { key: "isFeatured", label: "مميز" },
                  { key: "isBestSeller", label: "الأكثر مبيعاً" },
                ].map((chk) => (
                  <label key={chk.key} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={Boolean(form[chk.key as keyof typeof form])}
                      onChange={(e) => setForm({ ...form, [chk.key]: e.target.checked })}
                    />
                    {chk.label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E0E4] dark:border-[#2E2230]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2 border border-[#E8E0E4] dark:border-[#2E2230] text-xs"
                >
                  {t.admin.cancel}
                </button>
                <button type="submit" className="px-6 py-2 bg-plum-700 text-white text-xs font-medium">
                  {t.admin.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
