"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart";
import { RatingStars } from "@/components/rating-stars";
import { discountPercent, formatEGP } from "@/lib/format";
import type { ProductListItem } from "@/lib/data";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductListItem;
  priority?: boolean;
}) {
  const add = useCart((s) => s.add);
  const discount = discountPercent(product.priceCents, product.compareAtCents);
  const outOfStock = product.stock <= 0;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/8 bg-white shadow-[0_2px_10px_-2px_rgb(27_26_21/0.06)] transition-shadow hover:shadow-[0_4px_14px_-4px_rgb(27_26_21/0.10),0_24px_56px_-16px_rgb(27_26_21/0.18)]"
    >
      <Link href={`/products/${product.slug}`} className="relative block">
        <div className="relative aspect-square overflow-hidden bg-sand">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        </div>

        <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
          {discount && (
            <span className="rounded-full bg-clay px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              خصم {discount}%
            </span>
          )}
          {product.badge && !discount && (
            <span className="rounded-full bg-saffron px-2.5 py-1 text-[11px] font-bold text-forest-deep shadow-sm">
              {product.badge}
            </span>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 grid place-items-center bg-white/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink/80 px-4 py-1.5 text-xs font-bold text-white">
              نفدت الكمية
            </span>
          </div>
        )}
        {!outOfStock && product.stock <= 12 && (
          <span className="absolute right-3 bottom-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-clay shadow-sm backdrop-blur">
            باقي القليل — اطلب دلوقتي
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <RatingStars rating={product.avgRating} className="size-3.5" />
          <span className="text-[11px] text-ink/45">({product.reviewCount})</span>
        </div>
        <Link href={`/products/${product.slug}`} className="mt-1.5">
          <h3 className="font-display text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-forest sm:text-base">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 text-xs text-ink/45">{product.unit}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="leading-tight">
            <p className="font-display text-lg font-extrabold text-forest">
              {formatEGP(product.priceCents)}
            </p>
            {product.compareAtCents && (
              <p className="text-xs text-ink/40 line-through">
                {formatEGP(product.compareAtCents)}
              </p>
            )}
          </div>
          <button
            disabled={outOfStock}
            onClick={() => {
              add({
                id: product.id,
                slug: product.slug,
                name: product.name,
                image: product.images[0],
                unit: product.unit,
                priceCents: product.priceCents,
              });
              toast.success("أُضيف إلى السلة", {
                description: product.name,
              });
            }}
            aria-label={`أضف ${product.name} إلى السلة`}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-forest text-white shadow-[0_4px_12px_-4px_rgb(29_77_56/0.5)] transition hover:bg-forest-deep active:scale-90 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:shadow-none"
          >
            <Plus className="size-5" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
