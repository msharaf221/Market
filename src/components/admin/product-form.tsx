"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ImagePlus, Save } from "lucide-react";
import { toast } from "sonner";

type CategoryOption = { id: number; name: string };

type ProductFormProps = {
  product?: {
    id: number;
    name: string;
    slug: string;
    shortDesc: string;
    description: string;
    categoryId: number;
    images: string[];
    priceCents: number;
    compareAtCents: number | null;
    unit: string;
    origin: string;
    stock: number;
    badge: string | null;
    isFeatured: boolean;
  } | null;
  categories: CategoryOption[];
};

const DEFAULT_IMAGE =
  "https://images.pexels.com/photos/705240/pexels-photo-705240.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=900";

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [shortDesc, setShortDesc] = useState(product?.shortDesc ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(String(product?.categoryId ?? ""));
  const [price, setPrice] = useState(product ? String(product.priceCents / 100) : "");
  const [compareAt, setCompareAt] = useState(
    product?.compareAtCents ? String(product.compareAtCents / 100) : ""
  );
  const [unit, setUnit] = useState(product?.unit ?? "قطعة");
  const [origin, setOrigin] = useState(product?.origin ?? "محلي");
  const [stock, setStock] = useState(product ? String(product.stock) : "50");
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [images, setImages] = useState(product ? product.images.join("\n") : "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/products", {
          method: product ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: product?.id,
            name,
            slug,
            shortDesc,
            description,
            categoryId: Number(categoryId),
            price: Number(price),
            compareAt: compareAt ? Number(compareAt) : null,
            unit,
            origin,
            stock: Number(stock),
            badge: badge || null,
            isFeatured,
            images: images.split("\n"),
          }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          toast.success(product ? "تم حفظ التعديلات" : `تمت إضافة «${name}»`);
          router.push("/admin/products");
          router.refresh();
        } else {
          toast.error(data.message ?? "حصل خطأ — راجع الحقول");
        }
      } catch {
        toast.error("مشكلة في الاتصال");
      }
    });
  };

  const label = "mb-2 block text-[13px] font-bold text-muted";

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      {/* main fields */}
      <div className="space-y-5 rounded-3xl border border-white/[0.07] bg-surface p-6 shadow-sm lg:col-span-2">
        <div>
          <label className={label}>اسم المنتج *</label>
          <input required minLength={3} value={name} onChange={(e) => setName(e.target.value)} className="input-base" placeholder="طماطم بلدي" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>الرابط (slug) — اتركه فاضي وهنعمله تلقائياً</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} className="input-base font-mono" dir="ltr" placeholder="tomato-baladi" />
          </div>
          <div>
            <label className={label}>الفئة *</label>
            <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-base">
              <option value="" disabled>
                اختار الفئة…
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={label}>وصف قصير (يظهر في الكارت)</label>
          <input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className="input-base" placeholder="طازة من المزرعة كل صباح" />
        </div>
        <div>
          <label className={label}>الوصف الكامل (صفحة المنتج)</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="input-base resize-y" />
        </div>
        <div>
          <label className={label}>
            صور المنتج — رابط في كل سطر (الصورة الأولي هي الغلاف)
          </label>
          <div className="relative">
            <textarea
              required
              value={images}
              onChange={(e) => setImages(e.target.value)}
              rows={3}
              dir="ltr"
              style={{ textAlign: "right" }}
              className="input-base resize-y font-mono text-[12px]"
              placeholder={DEFAULT_IMAGE}
            />
            <button
              type="button"
              onClick={() => setImages((v) => (v ? v + "\n" : "") + DEFAULT_IMAGE)}
              className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-elevated px-3 py-1.5 text-[11px] font-bold text-muted transition hover:bg-saffron/30"
            >
              <ImagePlus className="size-3.5" />
              صورة افتراضية
            </button>
          </div>
        </div>
      </div>

      {/* price & stock */}
      <div className="space-y-5">
        <div className="rounded-3xl border border-white/[0.07] bg-surface p-6 shadow-sm">
          <h3 className="font-display text-base font-bold text-ink">السعر والمخزون</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className={label}>السعر (ج.م) *</label>
              <input required type="number" min="0.5" step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className="input-base" dir="ltr" placeholder="45" />
            </div>
            <div>
              <label className={label}>سعر قبل الخصم (اختياري)</label>
              <input type="number" min="0" step="0.5" value={compareAt} onChange={(e) => setCompareAt(e.target.value)} className="input-base" dir="ltr" placeholder="60" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>الوحدة</label>
                <input value={unit} onChange={(e) => setUnit(e.target.value)} className="input-base" placeholder="كجم / علبة / قطعة" />
              </div>
              <div>
                <label className={label}>المخزون</label>
                <input required type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className="input-base" dir="ltr" />
              </div>
            </div>
            <div>
              <label className={label}>المصدر</label>
              <input value={origin} onChange={(e) => setOrigin(e.target.value)} className="input-base" placeholder="محلي / دمياط / …" />
            </div>
            <div>
              <label className={label}>شارة (اختياري)</label>
              <input value={badge} onChange={(e) => setBadge(e.target.value)} className="input-base" placeholder="طازج اليوم / الأكثر مبيعاً" />
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl bg-elevated/50 px-4 py-3">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="size-4 accent-forest" />
              <span className="text-[13px] font-bold text-espresso">منتج مميز (يظهر في الرئيسية)</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-br from-forest to-forest-deep py-4 text-base font-bold text-[#04140e] shadow-[0_14px_34px_-12px_rgb(16_185_129/0.55)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
        >
          <Save className="size-5" />
          {pending ? "جاري الحفظ…" : product ? "حفظ التعديلات" : "إضافة المنتج"}
        </button>
      </div>
    </form>
  );
}
