"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type CategoryOption = { slug: string; name: string; productCount: number };

export const SORT_OPTIONS = [
  { value: "newest", label: "الأحدث" },
  { value: "popular", label: "الأكثر مبيعاً" },
  { value: "rating", label: "الأعلى تقييماً" },
  { value: "price-asc", label: "السعر: من الأقل للأعلى" },
  { value: "price-desc", label: "السعر: من الأعلى للأقل" },
] as const;

function useParamsUpdater() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  return (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    startTransition(() => {
      router.replace(`/products?${params.toString()}`, { scroll: false });
    });
  };
}

export function SortSelect() {
  const searchParams = useSearchParams();
  const update = useParamsUpdater();
  const current = searchParams.get("sort") ?? "newest";

  return (
    <div className="relative">
      <select
        value={current}
        onChange={(e) => update({ sort: e.target.value === "newest" ? null : e.target.value })}
        aria-label="ترتيب المنتجات"
        className="w-full appearance-none rounded-full border border-black/10 bg-surface py-3 pl-10 pr-5 text-sm font-semibold text-ink shadow-sm transition focus:border-forest focus:outline-none sm:w-auto"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

function FiltersForm({
  categories,
  onNavigate,
}: {
  categories: CategoryOption[];
  onNavigate?: () => void;
}) {
  const searchParams = useSearchParams();
  const update = useParamsUpdater();
  const router = useRouter();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [min, setMin] = useState(searchParams.get("min") ?? "");
  const [max, setMax] = useState(searchParams.get("max") ?? "");

  const category = searchParams.get("category") ?? "";
  const sale = searchParams.get("sale") === "1";
  const inStock = searchParams.get("inStock") === "1";

  // debounce text filters
  useEffect(() => {
    const t = setTimeout(() => {
      const currentQ = searchParams.get("q") ?? "";
      if (q !== currentQ) {
        update({ q: q || null });
        onNavigate?.();
      }
    }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    const t = setTimeout(() => {
      const curMin = searchParams.get("min") ?? "";
      const curMax = searchParams.get("max") ?? "";
      if (min !== curMin || max !== curMax) {
        update({ min: min || null, max: max || null });
      }
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [min, max]);

  const hasFilters =
    !!category || !!q || !!min || !!max || sale || inStock;

  return (
    <div className="space-y-7">
      {/* search */}
      <div>
        <h3 className="mb-3 font-display text-sm font-bold text-ink">ابحث</h3>
        <div className="relative">
          <Search className="absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="طماطم، عسل، جبنة رومي…"
            className="input-base pr-11"
          />
        </div>
      </div>

      {/* categories */}
      <div>
        <h3 className="mb-3 font-display text-sm font-bold text-ink">الأقسام</h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => {
                update({ category: null });
                onNavigate?.();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                !category ? "bg-gradient-to-br from-forest to-forest-deep text-white" : "text-espresso hover:bg-black/[0.035]"
              }`}
            >
              كل الأقسام
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                onClick={() => {
                  update({ category: c.slug });
                  onNavigate?.();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  category === c.slug ? "bg-gradient-to-br from-forest to-forest-deep text-white" : "text-espresso hover:bg-black/[0.035]"
                }`}
              >
                {c.name}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    category === c.slug ? "bg-surface/20" : "bg-black/[0.05] text-muted"
                  }`}
                >
                  {c.productCount}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* price */}
      <div>
        <h3 className="mb-3 font-display text-sm font-bold text-ink">السعر (ج.م)</h3>
        <div className="flex items-center gap-2">
          <input
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="من"
            inputMode="numeric"
            className="input-base text-center"
          />
          <span className="text-muted">—</span>
          <input
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="إلى"
            inputMode="numeric"
            className="input-base text-center"
          />
        </div>
      </div>

      {/* toggles */}
      <div className="space-y-2.5">
        <h3 className="mb-1 font-display text-sm font-bold text-ink">خيارات سريعة</h3>
        {[
          { label: "العروض والخصومات فقط", active: sale, onClick: () => update({ sale: sale ? null : "1" }) },
          { label: "المتوفر حالياً فقط", active: inStock, onClick: () => update({ inStock: inStock ? null : "1" }) },
        ].map((t) => (
          <button
            key={t.label}
            onClick={() => {
              t.onClick();
              onNavigate?.();
            }}
            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
              t.active
                ? "border-clay/40 bg-clay/8 text-clay"
                : "border-black/10 bg-surface text-espresso hover:border-black/20"
            }`}
          >
            {t.label}
            <span
              className={`relative h-5.5 w-10 rounded-full transition ${
                t.active ? "bg-clay" : "bg-black/[0.05]"
              }`}
            >
              <span
                className={`absolute top-0.5 size-4.5 rounded-full bg-surface shadow transition-all ${
                  t.active ? "right-0.5" : "right-5"
                }`}
              />
            </span>
          </button>
        ))}
      </div>

      {hasFilters && (
        <button
          onClick={() => {
            setQ("");
            setMin("");
            setMax("");
            router.replace("/products", { scroll: false });
            onNavigate?.();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-black/10 py-3 text-sm font-bold text-espresso transition hover:border-clay hover:text-clay"
        >
          <RotateCcw className="size-4" />
          مسح كل الفلاتر
        </button>
      )}
    </div>
  );
}

export function ProductFilters({ categories }: { categories: CategoryOption[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* mobile trigger */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full border border-black/10 bg-surface px-5 py-3 text-sm font-bold shadow-sm transition hover:border-forest lg:hidden"
      >
        <SlidersHorizontal className="size-4" />
        الفلاتر
      </button>

      {/* desktop sidebar */}
      <div className="hidden lg:block">
        <FiltersForm categories={categories} />
      </div>

      {/* mobile drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/35 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-cream px-6 py-6"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <SlidersHorizontal className="size-5 text-forest" />
                  فلترة المنتجات
                </h3>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="إغلاق"
                  className="grid size-10 place-items-center rounded-full border border-black/10 transition hover:brightness-110"
                >
                  <X className="size-5" />
                </button>
              </div>
              <FiltersForm categories={categories} onNavigate={() => setTimeout(() => setOpen(false), 250)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
