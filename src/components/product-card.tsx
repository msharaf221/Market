"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, ShoppingBag } from "lucide-react";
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
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_30px_-22px_rgb(18_48_27/0.35)] transition-colors hover:border-forest/35 hover:shadow-[0_16px_36px_-22px_rgb(18_48_27/0.4)]"
    >
      <Link href={`/products/${product.slug}`} className="relative block">
        <div className="relative aspect-square overflow-hidden bg-elevated">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-transparent" />
        </div>

        <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
          {discount && (
            <span className="rounded-full bg-clay px-2.5 py-1 text-[11px] font-bold text-white shadow-lg shadow-clay/30">
              −{discount}%
            </span>
          )}
          {product.badge && !discount && (
            <span className="rounded-full bg-forest/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg shadow-forest/25">
              {product.badge}
            </span>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 grid place-items-center bg-cream/70 backdrop-blur-[2px]">
            <span className="rounded-full border border-black/15 bg-elevated px-4 py-1.5 text-xs font-bold text-ink">
              نفدت الكمية
            </span>
          </div>
        )}
        {!outOfStock && product.stock <= 12 && (
          <span className="absolute bottom-3 right-3 rounded-full border border-clay/30 bg-blush/90 px-2.5 py-1 text-[10px] font-bold text-clay backdrop-blur">
            باقي القليل
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <RatingStars rating={product.avgRating} className="size-3.5" />
          <span className="text-[11px] text-muted">({product.reviewCount})</span>
        </div>
        <Link href={`/products/${product.slug}`} className="mt-1.5">
          <h3 className="font-display text-[13px] font-bold leading-snug text-ink transition-colors group-hover:text-moss sm:text-base">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 text-xs text-muted">{product.unit}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="leading-tight">
            <p className="font-display text-lg font-extrabold text-forest">
              {formatEGP(product.priceCents)}
            </p>
            {product.compareAtCents && (
              <p className="text-xs text-muted line-through">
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
            className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-deep text-white shadow-[0_8px_20px_-8px_rgb(16_185_129/0.7)] transition hover:brightness-110 active:scale-90 disabled:cursor-not-allowed disabled:from-elevated disabled:to-elevated disabled:text-muted disabled:shadow-none"
          >
            {outOfStock ? (
              <ShoppingBag className="size-4.5" strokeWidth={2} />
            ) : (
              <Plus className="size-5" strokeWidth={2.2} />
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
