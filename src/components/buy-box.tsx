"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart";

export function BuyBox({
  product,
}: {
  product: {
    id: number;
    slug: string;
    name: string;
    image: string;
    unit: string;
    priceCents: number;
    stock: number;
  };
}) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;
  const maxQty = Math.min(product.stock, 10);

  return (
    <div className="mt-7 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* qty stepper */}
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-surface px-1.5 py-1.5">
          <button
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={outOfStock || qty >= maxQty}
            aria-label="زيادة الكمية"
            className="grid size-9 place-items-center rounded-full transition hover:bg-elevated disabled:opacity-30"
          >
            <Plus className="size-4.5" />
          </button>
          <span className="w-10 text-center font-display text-lg font-extrabold">
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={outOfStock || qty <= 1}
            aria-label="تقليل الكمية"
            className="grid size-9 place-items-center rounded-full transition hover:bg-elevated disabled:opacity-30"
          >
            <Minus className="size-4.5" />
          </button>
        </div>

        {/* add to cart */}
        <button
          disabled={outOfStock}
          onClick={() => {
            add(
              {
                id: product.id,
                slug: product.slug,
                name: product.name,
                image: product.image,
                unit: product.unit,
                priceCents: product.priceCents,
              },
              qty
            );
            setAdded(true);
            toast.success("أُضيف إلى السلة", { description: `${qty} × ${product.name}` });
            setTimeout(() => setAdded(false), 1800);
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-4 text-base font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-elevated disabled:text-muted disabled:shadow-none disabled:from-elevated disabled:to-elevated ${
            added
              ? "bg-clay text-white shadow-[0_12px_30px_-10px_rgb(244_63_94/0.45)]"
              : "bg-gradient-to-br from-forest to-forest-deep text-[#04140e] shadow-[0_12px_30px_-10px_rgb(16_185_129/0.55)] hover:brightness-110"
          }`}
        >
          {outOfStock ? (
            "نفدت الكمية — قريباً"
          ) : added ? (
            <>
              <Check className="size-5" />
              تمت الإضافة!
            </>
          ) : (
            <>
              <ShoppingBasket className="size-5" />
              أضف إلى السلة
            </>
          )}
        </button>
      </div>
      {!outOfStock && product.stock <= 12 && (
        <p className="text-center text-xs font-bold text-clay sm:text-right">
          متبقي {product.stock} فقط في المخزون — اطلب قبل ما يخلص
        </p>
      )}
    </div>
  );
}
