import Image from "next/image";
import Link from "next/link";
import { Package, Plus, Pencil } from "lucide-react";
import { ProductDelete } from "@/components/admin/product-delete";
import { listAdminProducts } from "@/lib/admin-data";
import { discountPercent, formatEGP } from "@/lib/format";

export const metadata = { title: "المنتجات" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const items = await listAdminProducts(q?.trim() || undefined);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">المنتجات</h1>
          <p className="mt-1 text-[13px] text-muted">
            {items.length} منتج {q ? `نتايج البحث عن «${q}»` : "في المتجر"}
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 rounded-full bg-gradient-to-br from-forest to-forest-deep px-6 py-3 text-sm font-bold text-[#04140e] transition hover:brightness-110"
        >
          <Plus className="size-4.5" />
          إضافة منتج
        </Link>
      </div>

      {/* search */}
      <form className="relative max-w-md">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="ابحث باسم المنتج أو الرابط…"
          className="input-base"
        />
      </form>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/10 bg-cream/70 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-elevated text-forest/50">
            <Package className="size-8" strokeWidth={1.5} />
          </span>
          <p className="font-display text-lg font-bold">مفيش منتجات بالبحث ده</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white/[0.07] bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-right text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] bg-surface/50 text-[12px] text-muted">
                  <th className="px-5 py-3 font-bold">المنتج</th>
                  <th className="px-4 py-3 font-bold">الفئة</th>
                  <th className="px-4 py-3 font-bold">السعر</th>
                  <th className="px-4 py-3 font-bold">المخزون</th>
                  <th className="px-4 py-3 font-bold">مميز</th>
                  <th className="px-4 py-3 font-bold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {items.map((p) => {
                  const off = p.compareAtCents ? discountPercent(p.priceCents, p.compareAtCents) : null;
                  return (
                    <tr key={p.id} className="transition hover:bg-elevated/25">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-elevated">
                            {p.image && (
                              <Image src={p.image} alt={p.name} fill sizes="48px" className="object-cover" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold">{p.name}</p>
                            <p className="truncate font-mono text-[11px] text-muted" dir="ltr">
                              {p.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[13px] text-muted">
                        {p.categoryName ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-forest">{formatEGP(p.priceCents)}</span>
                        {off && (
                          <span className="mr-2 rounded-full bg-clay/10 px-2 py-0.5 text-[11px] font-extrabold text-clay">
                            خصم {off}%
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[12px] font-extrabold ${
                            p.stock === 0
                              ? "bg-clay/15 text-clay"
                              : p.stock < 5
                                ? "bg-saffron/20 text-honey"
                                : "bg-forest/8 text-forest"
                          }`}
                        >
                          {p.stock === 0 ? "نفد" : p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[12px] font-bold text-muted">
                        {p.isFeatured ? "نجم ⭐" : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-forest/10 hover:text-forest"
                            aria-label={`تعديل ${p.name}`}
                          >
                            <Pencil className="size-4" />
                          </Link>
                          <ProductDelete id={p.id} name={p.name} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
