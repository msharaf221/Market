import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Hourglass,
  Package,
  Plus,
  Star,
  Store,
} from "lucide-react";
import { getAdminStats } from "@/lib/admin-data";
import { formatEGP, PAYMENT_METHODS } from "@/lib/format";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  const cards = [
    {
      label: "إجمالي الطلبات",
      value: String(stats.orders.total),
      icon: ClipboardList,
      tone: "text-forest",
      href: "/admin/orders",
    },
    {
      label: "بانتظار الدفع",
      value: String(stats.orders.pending),
      icon: Hourglass,
      tone: stats.orders.pending > 0 ? "text-clay" : "text-forest",
      href: "/admin/orders?status=pending",
    },
    {
      label: "إيراد اليوم",
      value: formatEGP(stats.orders.todayRevenue),
      icon: Banknote,
      tone: "text-forest",
    },
    {
      label: "طلبات تم توصيلها",
      value: String(stats.orders.delivered),
      icon: CheckCircle2,
      tone: "text-forest",
    },
    {
      label: "المنتجات",
      value: String(stats.products.total),
      icon: Package,
      tone: "text-forest",
      href: "/admin/products",
    },
    {
      label: "التقييمات",
      value: String(stats.reviewsTotal),
      icon: Star,
      tone: "text-forest",
      href: "/admin/reviews",
    },
  ];

  const statusTone = (s: string) => {
    if (s.includes("بانتظار الدفع")) return "bg-clay/10 text-clay";
    if (s.includes("تم التوصيل")) return "bg-forest/10 text-forest";
    if (s.includes("ملغي")) return "bg-black/[0.035] text-muted";
    if (s.includes("الطريق")) return "bg-saffron/15 text-honey";
    return "bg-elevated text-muted";
  };

  return (
    <div className="space-y-8">
      {/* stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => {
          const Inner = (
            <div className="flex h-full flex-col justify-between rounded-2xl border border-black/[0.08] bg-surface p-4 shadow-sm transition hover:shadow-md">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-bold text-muted">{c.label}</p>
                <c.icon className={`size-4.5 ${c.tone}`} />
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-ink">{c.value}</p>
            </div>
          );
          return c.href ? (
            <Link key={c.label} href={c.href} className="block">
              {Inner}
            </Link>
          ) : (
            <div key={c.label}>{Inner}</div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* recent orders */}
        <section className="rounded-3xl border border-black/[0.08] bg-surface p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="text-[13px] font-bold text-clay hover:underline">
              كل الطلبات ←
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">
              لسه مفيش طلبات — أول طلب هيظهر هنا.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-ink/6">
              {stats.recentOrders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[13px] font-bold text-espresso" dir="ltr">
                      {o.orderNumber}
                    </span>
                    <div className="leading-tight">
                      <p className="text-[13px] font-bold">{o.customerName}</p>
                      <p className="text-[11px] text-muted" dir="ltr">
                        {o.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(o.status)}`}>
                      {o.status}
                    </span>
                    <span className="text-[12px] font-bold text-muted">
                      {PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}
                    </span>
                    <span className="font-display text-sm font-extrabold text-forest">
                      {formatEGP(o.totalCents)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* low stock */}
        <section className="rounded-3xl border border-black/[0.08] bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <AlertTriangle className="size-5 text-clay" />
              مخزون منخفض
            </h2>
            <Link href="/admin/products" className="text-[13px] font-bold text-clay hover:underline">
              المنتجات ←
            </Link>
          </div>
          {stats.lowStock.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-forest/10 text-forest">
                <Store className="size-6" />
              </span>
              <p className="text-sm font-bold text-forest">كل المخزون تمام ✅</p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {stats.lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-xl bg-elevated/50 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold">{p.name}</p>
                    <p className="text-[11px] text-muted">
                      {p.stock === 0 ? "نفد المخزون" : `باقي ${p.stock} فقط`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                      p.stock === 0 ? "bg-clay/15 text-clay" : "bg-saffron/20 text-honey"
                    }`}
                  >
                    {p.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/admin/products/new"
            className="mt-5 flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-br from-forest to-forest-deep py-3 text-sm font-bold text-white transition hover:brightness-110"
          >
            <Plus className="size-4" />
            إضافة منتج
          </Link>
        </section>
      </div>
    </div>
  );
}
