import Link from "next/link";
import { PackageSearch, X } from "lucide-react";
import { Reveal } from "@/components/motion";
import { ProductCard } from "@/components/product-card";
import { ProductFilters, SortSelect } from "@/components/product-filters";
import { getCategories, getProducts, type SortKey } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "كل المنتجات" };

type SP = Record<string, string | string[] | undefined>;

function str(v: string | string[] | undefined) {
  return typeof v === "string" ? v : undefined;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const sort = (str(sp.sort) as SortKey | undefined) ?? "newest";
  const filters = {
    categorySlug: str(sp.category),
    q: str(sp.q),
    minPrice: str(sp.min) ? Number(str(sp.min)) : undefined,
    maxPrice: str(sp.max) ? Number(str(sp.max)) : undefined,
    sale: str(sp.sale) === "1",
    inStock: str(sp.inStock) === "1",
    sort,
  };

  const [{ items, total }, cats] = await Promise.all([
    getProducts(filters),
    getCategories(),
  ]);

  const selectedCategory = cats.find((category) => category.slug === filters.categorySlug);
  const activeChips: { label: string; remove: string }[] = [];
  const buildUrl = (removeKey: string) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (k !== removeKey && typeof v === "string") params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  };
  if (filters.categorySlug) {
    const c = cats.find((x) => x.slug === filters.categorySlug);
    activeChips.push({ label: c?.name ?? filters.categorySlug, remove: buildUrl("category") });
  }
  if (filters.q) activeChips.push({ label: `بحث: ${filters.q}`, remove: buildUrl("q") });
  if (filters.minPrice) activeChips.push({ label: `من ${filters.minPrice} ج.م`, remove: buildUrl("min") });
  if (filters.maxPrice) activeChips.push({ label: `إلى ${filters.maxPrice} ج.م`, remove: buildUrl("max") });
  if (filters.sale) activeChips.push({ label: "العروض فقط", remove: buildUrl("sale") });
  if (filters.inStock) activeChips.push({ label: "المتوفر فقط", remove: buildUrl("inStock") });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      {/* heading */}
      <Reveal>
        <div className="mb-8">
          <p className="flex items-center gap-2 text-sm font-bold text-clay">
            <span className="h-px w-8 bg-clay" />
            تسوق
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            {filters.sale
              ? "عروض وخصومات الأسبوع"
              : selectedCategory?.name ?? "كل المنتجات"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {total > 0 ? `${total} منتج متاح في القسم` : "لا توجد منتجات مطابقة حالياً"}
          </p>
        </div>
      </Reveal>

      <div className="no-scrollbar -mx-4 mb-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <Link
          href="/products"
          className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
            !filters.categorySlug
              ? "border-forest bg-forest text-white"
              : "border-black/10 bg-white text-espresso hover:border-forest/30 hover:text-forest"
          }`}
        >
          كل الأقسام
        </Link>
        {cats.map((category) => (
          <Link
            key={category.slug}
            href={`/products?category=${category.slug}`}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
              filters.categorySlug === category.slug
                ? "border-forest bg-forest text-white"
                : "border-black/10 bg-white text-espresso hover:border-forest/30 hover:text-forest"
            }`}
          >
            {category.name}
            <span className="mr-1 opacity-60">({category.productCount})</span>
          </Link>
        ))}
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* sidebar */}
        <aside className="shrink-0 lg:w-64">
          <div className="lg:sticky lg:top-28 lg:rounded-3xl lg:border lg:border-black/[0.08] lg:bg-surface/50 lg:p-5">
            <ProductFilters categories={cats} />
          </div>
        </aside>

        {/* content */}
        <div className="min-w-0 flex-1">
          {/* toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <SortSelect />
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.remove}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-forest to-forest-deep px-3.5 py-1.5 text-xs font-bold text-white transition hover:brightness-110"
                  >
                    {chip.label}
                    <X className="size-3.5" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* grid */}
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-black/10 bg-cream/70 py-24 text-center">
              <span className="grid size-20 place-items-center rounded-full bg-elevated text-forest/50">
                <PackageSearch className="size-9" strokeWidth={1.5} />
              </span>
              <h2 className="font-display text-xl font-bold">مفيش نتائج مطابقة</h2>
              <p className="max-w-sm text-sm leading-6 text-muted">
                جرب توسّع نطاق البحث أو امسح الفلاتر — أكيد هتلاقي حاجة تعجبك.
              </p>
              <Link
                href="/products"
                className="mt-2 rounded-full bg-gradient-to-br from-forest to-forest-deep px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
              >
                عرض كل المنتجات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3">
              {items.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 0.06}>
                  <ProductCard product={p} priority={i < 3} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
