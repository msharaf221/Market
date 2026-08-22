import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { SearchBox } from "@/components/search-box";
import { Reveal } from "@/components/motion";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "بحث" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  // البحث: ترتيب بالأكثر مبيعاً. بدون بحث: نعرض الأكثر مبيعاً كإرشاد.
  const { items } = await getProducts({
    q: query || undefined,
    sort: "popular",
  });
  const visible = items.slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Reveal>
        <div className="mb-10 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold text-clay">
            <span className="h-px w-8 bg-clay" />
            البحث في قناوي ماركت
            <span className="h-px w-8 bg-clay" />
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            قولي عايز إيه… وهنلاقيه
          </h1>
          <div className="mt-7">
            <SearchBox />
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/10 bg-cream/70 py-24 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-elevated text-forest/50">
              <PackageSearch className="size-9" strokeWidth={1.5} />
            </span>
            <h2 className="font-display text-xl font-bold">
              مفيش نتايج عن «{query}»
            </h2>
            <p className="max-w-sm text-sm leading-6 text-muted">
              جرب كلمة تانية أقرب للمنتج، أو تصفح كل المنتجات — أكيد فيه اللي
              يناسبك.
            </p>
            <Link
              href="/products"
              className="mt-2 rounded-full bg-gradient-to-br from-forest to-forest-deep px-7 py-3 text-sm font-bold text-[#04140e] transition hover:brightness-110"
            >
              كل المنتجات
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-muted">
                {query ? (
                  <>
                    {items.length} نتيجة عن <span className="text-forest">«{query}»</span>
                  </>
                ) : (
                  "الأكثر مبيعاً عند عملائنا"
                )}
              </p>
              {query && items.length > visible.length && (
                <Link
                  href={`/products?q=${encodeURIComponent(query)}`}
                  className="text-sm font-bold text-clay hover:underline"
                >
                  عرض كل النتائج ({items.length}) ←
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
              {visible.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 0.05}>
                  <ProductCard product={p} priority={i < 4} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </Reveal>
    </div>
  );
}
