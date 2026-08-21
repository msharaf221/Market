"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShoppingBasket, Trash2, Truck, X } from "lucide-react";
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
      className={`relative grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink shadow-[0_2px_8px_-2px_rgb(0_0_0/0.08)] transition hover:border-forest hover:text-forest ${className}`}
    >
      <ShoppingBasket className="size-5" strokeWidth={1.8} />
      {mounted && count > 0 && (
        <span className="absolute -top-1 -left-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px] font-bold text-white shadow">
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
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute inset-y-0 left-0 flex w-full max-w-md flex-col bg-cream shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-forest text-white">
                  <ShoppingBasket className="size-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-lg font-bold">سلة التسوق</h2>
                  <p className="text-xs text-ink/50">
                    {items.length === 0
                      ? "السلة فاضية لسه"
                      : `${items.reduce((n, i) => n + i.qty, 0)} منتج في السلة`}
                  </p>
                </div>
              </div>
              <button
                onClick={close}
                aria-label="إغلاق السلة"
                className="grid size-10 place-items-center rounded-full border border-ink/10 transition hover:bg-white"
              >
                <X className="size-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-ink/8 bg-sand/60 px-6 py-4">
                <div className="mb-2 flex items-center gap-2 text-[13px] font-medium text-forest">
                  <Truck className="size-4" />
                  {remaining > 0 ? (
                    <span>
                      فاضل <b>{formatEGP(remaining)}</b> وتوصيلك يبقى مجاني
                    </span>
                  ) : (
                    <span>مبروك! توصيلك مجاني لهذا الطلب</span>
                  )}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-l from-saffron to-clay"
                    animate={{ width: `${progress}%` }}
                    transition={{ type: "spring", damping: 25 }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <span className="grid size-20 place-items-center rounded-full bg-sand text-forest/60">
                    <ShoppingBasket className="size-9" strokeWidth={1.5} />
                  </span>
                  <p className="font-display text-xl font-bold">سلتك فاضية</p>
                  <p className="max-w-56 text-sm text-ink/50">
                    ابدأ التسوق واملأها بأفضل الخيرات الطازجة
                  </p>
                  <Link
                    href="/products"
                    onClick={close}
                    className="mt-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-deep"
                  >
                    تسوق المنتجات
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex gap-3 rounded-2xl border border-ink/8 bg-white p-3 shadow-[0_1px_6px_-2px_rgb(0_0_0/0.06)]"
                      >
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={close}
                          className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand"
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
                              <p className="truncate text-sm font-bold">{item.name}</p>
                              <p className="text-xs text-ink/45">{item.unit}</p>
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              aria-label="حذف المنتج"
                              className="text-ink/35 transition hover:text-clay"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center gap-1 rounded-full border border-ink/10 bg-cream px-1 py-0.5">
                              <button
                                onClick={() => setQty(item.id, item.qty + 1)}
                                aria-label="زيادة الكمية"
                                className="grid size-6 place-items-center rounded-full transition hover:bg-white"
                              >
                                <Plus className="size-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-bold">
                                {item.qty}
                              </span>
                              <button
                                onClick={() => setQty(item.id, item.qty - 1)}
                                aria-label="تقليل الكمية"
                                className="grid size-6 place-items-center rounded-full transition hover:bg-white"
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
              <div className="border-t border-ink/8 bg-white px-6 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-ink/55">المجموع الفرعي</span>
                  <span className="font-display text-xl font-extrabold">
                    {formatEGP(subtotal)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={close}
                  className="group flex w-full items-center justify-center gap-2 rounded-full bg-forest py-4 text-sm font-bold text-white transition hover:bg-forest-deep"
                >
                  إتمام الطلب
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                </Link>
                <p className="mt-3 text-center text-[11px] text-ink/40">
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
