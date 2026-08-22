import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Package, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { BuyBox } from "@/components/buy-box";
import { Reveal } from "@/components/motion";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { RatingStars } from "@/components/rating-stars";
import { ReviewForm } from "@/components/review-form";
import { getProductBySlug, getRelatedProducts, getReviews } from "@/lib/data";
import { discountPercent, formatDateAR, formatEGP } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "منتج غير موجود" };
  return {
    title: product.name,
    description: product.shortDesc,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviewsList, related] = await Promise.all([
    getReviews(product.id),
    getRelatedProducts(product.categoryId, product.id, 4),
  ]);

  const discount = discountPercent(product.priceCents, product.compareAtCents);
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviewsList.filter((r) => r.rating === star).length,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* breadcrumbs */}
      <nav className="mb-7 flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
        <Link href="/" className="transition hover:text-forest">الرئيسية</Link>
        <ChevronLeft className="size-3.5" />
        <Link href="/products" className="transition hover:text-forest">المنتجات</Link>
        <ChevronLeft className="size-3.5" />
        {product.category && (
          <>
            <Link
              href={`/products?category=${product.category.slug}`}
              className="transition hover:text-forest"
            >
              {product.category.name}
            </Link>
            <ChevronLeft className="size-3.5" />
          </>
        )}
        <span className="font-bold text-espresso">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* gallery */}
        <Reveal>
          <ProductGallery
            images={product.images}
            name={product.name}
            badge={product.badge}
          />
        </Reveal>

        {/* info */}
        <div>
          <Reveal>
            {product.category && (
              <Link
                href={`/products?category=${product.category.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest/8 px-3.5 py-1.5 text-xs font-bold text-forest transition hover:bg-forest hover:text-white"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.avgRating} />
              <span className="text-sm text-muted">
                {product.avgRating} ({product.reviewCount} تقييم)
              </span>
            </div>
            <p className="mt-5 max-w-lg text-base leading-8 text-muted">
              {product.shortDesc}
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-black/[0.08] py-5">
              <p className="font-display text-4xl font-extrabold text-forest">
                {formatEGP(product.priceCents)}
              </p>
              {product.compareAtCents && (
                <>
                  <p className="pb-1 text-lg text-muted line-through">
                    {formatEGP(product.compareAtCents)}
                  </p>
                  {discount && (
                    <span className="mb-1.5 rounded-full bg-clay px-3 py-1 text-xs font-bold text-white">
                      وفّر {discount}%
                    </span>
                  )}
                </>
              )}
              <span className="pb-1.5 text-sm text-muted">/ {product.unit}</span>
            </div>

            <BuyBox
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                image: product.images[0],
                unit: product.unit,
                priceCents: product.priceCents,
                stock: product.stock,
              }}
            />
          </Reveal>

          <Reveal delay={0.16}>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Truck, label: "توصيل خلال ساعتين" },
                { icon: ShieldCheck, label: "جودة مضمونة" },
                { icon: RotateCcw, label: "استرجاع مجاني" },
                { icon: Package, label: "تغليف آمن" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-black/[0.08] bg-surface p-4 text-center"
                >
                  <f.icon className="size-5 text-forest" strokeWidth={1.8} />
                  <span className="text-[11px] font-semibold leading-4 text-muted">
                    {f.label}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.22}>
            <div className="mt-8 rounded-3xl border border-black/[0.08] bg-elevated/50 p-6">
              <h3 className="font-display text-base font-bold text-ink">الوصف</h3>
              <p className="mt-3 text-[15px] leading-8 text-muted">
                {product.description}
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-black/[0.08] pt-5 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted">الوحدة</dt>
                  <dd className="mt-0.5 font-bold">{product.unit}</dd>
                </div>
                <div>
                  <dt className="text-muted">المصدر</dt>
                  <dd className="mt-0.5 font-bold">{product.origin}</dd>
                </div>
                <div>
                  <dt className="text-muted">التوفر</dt>
                  <dd className="mt-0.5 font-bold">
                    {product.stock > 0 ? `متوفر (${product.stock})` : "غير متوفر حالياً"}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ================= REVIEWS ================= */}
      <section className="mt-20">
        <Reveal>
          <div className="mb-8">
            <p className="flex items-center gap-2 text-sm font-bold text-clay">
              <span className="h-px w-8 bg-clay" />
              آراء العملاء
            </p>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">
              تقييمات {product.name}
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* summary + form */}
          <div className="space-y-6 lg:col-span-5">
            <Reveal>
              <div className="rounded-3xl border border-black/[0.08] bg-surface p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-5">
                  <p className="font-display text-6xl font-extrabold text-ink">
                    {product.avgRating}
                  </p>
                  <div>
                    <RatingStars rating={product.avgRating} />
                    <p className="mt-1.5 text-sm text-muted">
                      بناءً على {product.reviewCount} تقييم
                    </p>
                  </div>
                </div>
                <div className="mt-6 space-y-2.5">
                  {dist.map((d) => (
                    <div key={d.star} className="flex items-center gap-3 text-sm">
                      <span className="w-8 shrink-0 font-bold text-muted">{d.star} ★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/[0.035]">
                        <div
                          className="h-full rounded-full bg-saffron transition-all"
                          style={{
                            width: `${
                              product.reviewCount > 0
                                ? (d.count / product.reviewCount) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <span className="w-7 shrink-0 text-center text-xs text-muted">
                        {d.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <ReviewForm productId={product.id} productSlug={product.slug} />
            </Reveal>
          </div>

          {/* list */}
          <div className="lg:col-span-7">
            <ul className="space-y-4">
              {reviewsList.map((r, i) => (
                <Reveal key={r.id} delay={(i % 4) * 0.06}>
                  <li className="rounded-3xl border border-black/[0.08] bg-surface p-6 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-full bg-forest/10 font-display text-base font-bold text-forest">
                          {r.author.charAt(0)}
                        </span>
                        <div>
                          <p className="text-sm font-bold">{r.author}</p>
                          <p className="text-[11px] text-muted">
                            {formatDateAR(r.createdAt)} · عميل موثّق
                          </p>
                        </div>
                      </div>
                      <RatingStars rating={r.rating} className="size-3.5" />
                    </div>
                    <p className="mt-4 text-[15px] leading-7 text-espresso">{r.comment}</p>
                  </li>
                </Reveal>
              ))}
              {reviewsList.length === 0 && (
                <li className="rounded-3xl border border-dashed border-black/10 bg-cream/70 p-10 text-center text-sm text-muted">
                  كن أول من يقيّم هذا المنتج — رأيك يهمنا.
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= RELATED ================= */}
      {related.length > 0 && (
        <section className="mt-20">
          <Reveal>
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-clay">
                  <span className="h-px w-8 bg-clay" />
                  ممكن يعجبك كمان
                </p>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  منتجات مشابهة
                </h2>
              </div>
              {product.category && (
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="link-sweep hidden items-center gap-2 text-sm font-bold text-forest sm:flex"
                >
                  كل {product.category.name}
                </Link>
              )}
            </div>
          </Reveal>
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.07}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
