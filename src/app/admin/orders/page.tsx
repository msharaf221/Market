import Image from "next/image";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { OrderActions } from "@/components/admin/order-actions";
import {
  getOrdersCountByStatus,
  listAdminOrders,
  type OrderStatusFilter,
} from "@/lib/admin-data";
import { formatEGP, PAYMENT_METHODS } from "@/lib/format";

export const metadata = { title: "الطلبات" };

const FILTERS: { key: OrderStatusFilter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "pending", label: "بانتظار الدفع" },
  { key: "preparing", label: "قيد التجهيز" },
  { key: "out", label: "خرج للتوصيل" },
  { key: "delivered", label: "تم التوصيل" },
  { key: "cancelled", label: "ملغي" },
];

function statusTone(s: string) {
  if (s.includes("بانتظار الدفع")) return "bg-clay/10 text-clay";
  if (s.includes("تم التوصيل")) return "bg-forest/10 text-forest";
  if (s.includes("ملغي")) return "bg-white/5 text-muted";
  if (s.includes("الطريق")) return "bg-saffron/15 text-honey";
  return "bg-elevated text-muted";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const filterKey = FILTERS.some((f) => f.key === sp.status)
    ? (sp.status as OrderStatusFilter)
    : "all";
  const [orders, counts] = await Promise.all([
    listAdminOrders(filterKey),
    getOrdersCountByStatus(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">الطلبات</h1>
        <p className="mt-1 text-[13px] text-muted">
          {orders.length} طلب {filterKey !== "all" ? "في الحالة المختارة" : "إجمالي"}
        </p>
      </div>

      {/* filter chips */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/orders" : `/admin/orders?status=${f.key}`}
            className={`rounded-full border px-4 py-2 text-[13px] font-bold transition ${
              filterKey === f.key
                ? "border-forest bg-gradient-to-br from-forest to-forest-deep text-[#04140e]"
                : "border-white/10 bg-surface text-muted hover:border-forest/40"
            }`}
          >
            {f.label}
            <span className={`mr-1.5 text-[11px] ${filterKey === f.key ? "text-[#04140e]/70" : "text-muted"}`}>
              {counts[f.key] ?? 0}
            </span>
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/10 bg-cream/70 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-elevated text-forest/50">
            <ClipboardList className="size-8" strokeWidth={1.5} />
          </span>
          <p className="font-display text-lg font-bold">مفيش طلبات في الحالة دي</p>
          <p className="text-[13px] text-muted">أول طلب هيظهر هنا على طول</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <article key={o.id} className="rounded-3xl border border-white/[0.07] bg-surface p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                {/* identity */}
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-forest/8 font-mono text-[11px] font-extrabold text-forest">
                    #{o.id}
                  </span>
                  <div>
                    <p className="font-mono text-sm font-extrabold text-ink" dir="ltr">
                      {o.orderNumber}
                    </p>
                    <p className="text-[12px] text-muted">
                      {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(o.createdAt)}
                    </p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-[12px] font-extrabold ${statusTone(o.status)}`}>
                  {o.status}
                </span>
              </div>

              {/* customer */}
              <div className="mt-4 grid gap-x-8 gap-y-1.5 text-[13px] text-muted sm:grid-cols-2">
                <p>
                  <b className="text-ink">العميل:</b> {o.customerName} —{" "}
                  <span dir="ltr">{o.phone}</span>
                </p>
                <p>
                  <b className="text-ink">المدينة:</b> {o.city}
                </p>
                <p className="sm:col-span-2">
                  <b className="text-ink">العنوان:</b> {o.address}
                  {o.notes && (
                    <span className="mr-3 rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-bold text-muted">
                      ملاحظة: {o.notes}
                    </span>
                  )}
                </p>
              </div>

              {/* items */}
              <ul className="mt-4 divide-y divide-ink/6 rounded-2xl bg-elevated/30 px-4">
                {o.items.map((it) => (
                  <li key={it.id} className="flex items-center gap-3 py-2.5">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-elevated">
                      {it.image && (
                        <Image src={it.image} alt={it.name} fill sizes="40px" className="object-cover" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold">{it.name}</p>
                      <p className="text-[11px] text-muted">
                        {it.unit} × {it.qty}
                      </p>
                    </div>
                    <p className="text-[13px] font-bold text-forest">
                      {formatEGP(it.priceCents * it.qty)}
                    </p>
                  </li>
                ))}
              </ul>

              {/* totals + payment */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-muted">
                  <span>
                    الدفع: <b className="text-espresso">{PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}</b>
                  </span>
                  {o.couponCode && (
                    <span>
                      كود: <b className="font-mono text-forest" dir="ltr">{o.couponCode}</b>
                      {o.discountCents > 0 && (
                        <span className="mr-1 text-forest">(-{formatEGP(o.discountCents)})</span>
                      )}
                    </span>
                  )}
                  {o.fawryRef && (
                    <span>
                      مرجع فوري: <b className="font-mono" dir="ltr">{o.fawryRef}</b>
                    </span>
                  )}
                  {o.walletCode && (
                    <span>
                      كود المحفظة: <b className="font-mono" dir="ltr">{o.walletCode}</b>
                    </span>
                  )}
                  {o.receiptId && (
                    <span className="text-forest">
                      ✅ سدد — <b className="font-mono" dir="ltr">{o.receiptId}</b>
                    </span>
                  )}
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-muted">
                    المجموع {formatEGP(o.subtotalCents)} + توصيل{" "}
                    {o.deliveryCents === 0 ? "مجاني" : formatEGP(o.deliveryCents)}
                  </p>
                  <p className="font-display text-xl font-extrabold text-forest">
                    {formatEGP(o.totalCents)}
                  </p>
                </div>
              </div>

              {/* actions */}
              <div className="mt-4 border-t border-dashed border-white/10 pt-4">
                <OrderActions id={o.id} status={o.status} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
