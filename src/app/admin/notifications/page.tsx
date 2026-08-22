import Link from "next/link";
import { AtSign, BellOff, CheckCircle2, ExternalLink, MessageCircle } from "lucide-react";
import { listAdminNotifications } from "@/lib/admin-data";

export const metadata = { title: "الإشعارات" };

const TYPE_LABELS: Record<string, string> = {
  order_email: "إيميل طلب",
  order_whatsapp: "واتساب",
};

export default async function AdminNotificationsPage() {
  const items = await listAdminNotifications(80);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">سجل الإشعارات</h1>
        <p className="mt-1 text-[13px] text-muted">
          كل الإيميلات ورسائل الواتساب اللي اتولدت — في الوضع التجريبي (من غير
          RESEND_API_KEY) الإيميلات بتتسجل «محاكاة»
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/10 bg-cream/70 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-elevated text-forest/50">
            <BellOff className="size-8" strokeWidth={1.5} />
          </span>
          <p className="font-display text-lg font-bold">مفيش إشعارات لسه</p>
          <p className="max-w-sm text-[13px] leading-6 text-muted">
            أول طلب هيولّد إشعاراته هنا على طول (إيميل للعميل + واتساب للأدمن لو
            محطوط رقم).
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <article key={n.id} className="flex items-start gap-4 rounded-3xl border border-white/[0.07] bg-surface p-5 shadow-sm">
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
                  n.channel === "whatsapp" ? "bg-forest/10 text-forest" : "bg-saffron/15 text-honey"
                }`}
              >
                {n.channel === "whatsapp" ? (
                  <MessageCircle className="size-5" />
                ) : (
                  <AtSign className="size-5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-[14px] font-extrabold text-ink">
                    {TYPE_LABELS[n.type] ?? n.type}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      n.status === "sent"
                        ? "bg-forest/10 text-forest"
                        : n.status === "failed"
                          ? "bg-clay/15 text-clay"
                          : "bg-elevated text-muted"
                    }`}
                  >
                    {n.status === "sent" ? "أُرسل ✅" : n.status === "failed" ? "فشل" : "محاكاة"}
                  </span>
                  {n.orderNumber && (
                    <span className="font-mono text-[12px] font-bold text-muted" dir="ltr">
                      {n.orderNumber}
                    </span>
                  )}
                  <span className="mr-auto text-[11px] text-muted">
                    {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(n.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-[12px] font-bold text-muted">
                  لـ: <span dir="ltr">{n.recipient}</span>
                </p>
                <p className="mt-1 truncate text-[13px] text-espresso">{n.subject}</p>
                <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-muted">{n.body}</p>
                {n.waLink && (
                  <a
                    href={n.waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-forest to-forest-deep px-4 py-2 text-[12px] font-bold text-[#04140e] transition hover:brightness-110"
                  >
                    <ExternalLink className="size-3.5" />
                    فتح في واتساب
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {items.length === 0 && (
        <Link
          href="/products"
          className="mx-auto block rounded-full bg-gradient-to-br from-forest to-forest-deep px-7 py-3 text-sm font-bold text-[#04140e] transition hover:brightness-110"
        >
          اطلب دلوقتي من المتجر
        </Link>
      )}
    </div>
  );
}
