"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { formatEGP, FREE_DELIVERY_THRESHOLD } from "@/lib/format";

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  image: string;
  unit: string;
  priceCents: number;
  qty: number;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      add: (item, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === item.id);
          if (existing) {
            return {
              isOpen: true,
              items: s.items.map((i) =>
                i.id === item.id ? { ...i, qty: i.qty + qty } : i
              ),
            };
          }
          return { isOpen: true, items: [...s.items, { ...item, qty }] };
        }),
      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) => (i.id === id ? { ...i, qty } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "qanawy-cart-v1",
      partialize: (s) => ({ items: s.items }),
    }
  )
);

export function useCartTotals() {
  const items = useCart((s) => s.items);
  const subtotal = items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  return { items, subtotal, count };
}

export function CartButton({ className = "" }: { className?: string }) {
  const open = useCart((s) => s.open);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []); // eslint-disable-line react-hooks/set-state-in-effect -- hydration guard

  return (
    <button
      onClick={open}
      aria-label="فتح سلة التسوق"
      className={`relative grid size-10 place-items-center rounded-full border border-white/10 bg-surface/[0.04] text-ink transition hover:border-forest/40 hover:bg-forest/10 ${className}`}
    >
      <ShoppingBag className="size-4.5" strokeWidth={1.9} />
      {mounted && count > 0 && (
        <span className="absolute -top-1 -left-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-deep px-1 text-[11px] font-bold text-[#04140e] shadow-[0_0_12px_rgb(16_185_129/0.55)]">
          {count}
        </span>
      )}
    </button>
  );
}

export function CartDrawer() {
  const { isOpen, close, items, setQty, removeItem } = useCart();
  const subtotal = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="absolute inset-y-0 left-0 flex w-full max-w-md flex-col border-l border-white/10 bg-elevated shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-forest to-forest-deep text-[#04140e]">
                  <ShoppingBag className="size-5" strokeWidth={1.9} />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-ink">سلة التسوق</h2>
                  <p className="text-xs text-muted">
                    {items.length === 0
                      ? "السلة فاضية لسه"
                      : `${items.reduce((n, i) => n + i.qty, 0)} منتج في السلة`}
                  </p>
                </div>
              </div>
              <button
                onClick={close}
                aria-label="إغلاق السلة"
                className="grid size-10 place-items-center rounded-full border border-white/10 text-espresso transition hover:brightness-110/5 hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-white/8 bg-surface/60 px-5 py-4">
                <div className="mb-2 flex items-center gap-2 text-[13px] font-medium text-moss">
                  <Truck className="size-4" />
                  {remaining > 0 ? (
                    <span>
                      فاضل <b className="text-ink">{formatEGP(remaining)}</b>{" "}
                      وتوصيلك يبقى مجاني
                    </span>
                  ) : (
                    <span>مبروك! توصيلك مجاني لهذا الطلب ✨</span>
                  )}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-l from-forest to-saffron"
                    animate={{ width: `${progress}%` }}
                    transition={{ type: "spring", damping: 25 }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <span className="grid size-20 place-items-center rounded-2xl border border-white/10 bg-surface text-muted">
                    <ShoppingBag className="size-9" strokeWidth={1.5} />
                  </span>
                  <p className="font-display text-xl font-bold text-ink">
                    سلتك فاضية
                  </p>
                  <p className="max-w-56 text-sm text-muted">
                    ابدأ التسوق واملأها بأفضل المنتجات الطازجة
                  </p>
                  <Link
                    href="/products"
                    onClick={close}
                    className="btn-primary mt-2 text-sm"
                  >
                    تسوق المنتجات
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex gap-3 rounded-2xl border border-white/[0.07] bg-surface p-3"
                      >
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={close}
                          className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-elevated"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-ink">
                                {item.name}
                              </p>
                              <p className="text-xs text-muted">{item.unit}</p>
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              aria-label="حذف المنتج"
                              className="text-muted transition hover:text-clay"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-cream px-1 py-0.5">
                              <button
                                onClick={() => setQty(item.id, item.qty + 1)}
                                aria-label="زيادة الكمية"
                                className="grid size-6 place-items-center rounded-full text-ink transition hover:brightness-110/[0.06]"
                              >
                                <Plus className="size-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-bold text-ink">
                                {item.qty}
                              </span>
                              <button
                                onClick={() => setQty(item.id, item.qty - 1)}
                                aria-label="تقليل الكمية"
                                className="grid size-6 place-items-center rounded-full text-ink transition hover:brightness-110/[0.06]"
                              >
                                <Minus className="size-3.5" />
                              </button>
                            </div>
                            <p className="text-sm font-bold text-forest">
                              {formatEGP(item.priceCents * item.qty)}
                            </p>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-white/8 bg-surface px-5 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-muted">المجموع الفرعي</span>
                  <span className="font-display text-xl font-extrabold text-ink">
                    {formatEGP(subtotal)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={close}
                  className="btn-primary group w-full py-3.5 text-sm"
                >
                  إتمام الطلب
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                </Link>
                <p className="mt-3 text-center text-[11px] text-muted">
                  رسوم التوصيل تُحسب في صفحة الدفع حسب منطقتك
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
