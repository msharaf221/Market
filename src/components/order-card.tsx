import Image from "next/image";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  PackageCheck,
  Phone,
  ShieldAlert,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import type { TrackedOrder } from "@/lib/data";
import {
  formatEGP,
  orderIsPaid,
  orderStepIndex,
  ORDER_STEPS,
  PAYMENT_METHODS,
} from "@/lib/format";

const STEP_ICONS = [CheckCircle2, ChefHat, Truck, PackageCheck];

/** بطاقة عرض طلب كامل: خط زمني + حالة الدفع + محتويات + إجماليات + عنوان */
export function OrderCard({ order }: { order: TrackedOrder }) {
  const stepIndex = orderStepIndex(order.status);
  const paid = orderIsPaid(order.status, order.paymentMethod);

  return (
    <article className="overflow-hidden rounded-3xl border border-white/[0.07] bg-surface shadow-[0_20px_60px_-30px_rgb(27_26_21/0.25)]">
      {/* header band */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-6 py-5 text-ink sm:px-8">
        <div>
          <p className="text-[11px] text-muted">رقم الطلب</p>
          <p className="font-display text-xl font-extrabold tracking-wide" dir="ltr">
            {order.orderNumber}
          </p>
        </div>
        <div className="text-left">
          <p className="text-[11px] text-muted">{new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(order.createdAt)}</p>
          <p className="text-sm font-bold text-saffron">
            {PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod}
          </p>
        </div>
      </div>

      {/* payment pending notice */}
      {!paid && (
        <div className="flex items-start gap-2.5 border-b border-amber-200/60 bg-amber-50 px-6 py-4 text-[13px] font-semibold leading-6 text-amber-800 sm:px-8">
          <ShieldAlert className="mt-0.5 size-4.5 shrink-0" />
          <span>
            {order.paymentMethod === "fawry" && (
              <>
                بانتظار الدفع: ادفع {formatEGP(order.totalCents)} في أي ماكينة فوري/ATM
                برقم المرجع{" "}
                <b className="rounded bg-amber-100 px-2 py-0.5 font-mono" dir="ltr">
                  {order.fawryRef}
                </b>{" "}
                خلال 72 ساعة، وهنبدأ التجهيز فور وصول الدفع.
              </>
            )}
            {order.paymentMethod === "wallet" && (
              <>
                بانتظار تأكيد التحويل بكود{" "}
                <b className="rounded bg-amber-100 px-2 py-0.5 font-mono" dir="ltr">
                  {order.walletCode}
                </b>
                — لو في أي مشكلة هنتواصل معاك على التليفون.
              </>
            )}
            {(order.paymentMethod === "card" || order.paymentMethod === "instapay") && (
              <>
                بانتظار إتمام الدفع {order.paymentMethod === "card" ? "بالبطاقة" : "بانستا باي"} —
                افتح صفحة الطلب من رابط النجاح وخلص خطوة الدفع، وهنبدأ التجهيز على طول.
              </>
            )}
          </span>
        </div>
      )}

      {/* paid badge */}
      {paid && order.paymentMethod !== "cash" && (
        <div className="flex items-center gap-2.5 border-b border-forest/15 bg-forest/5 px-6 py-4 text-[13px] font-bold text-forest sm:px-8">
          <CheckCircle2 className="size-5 shrink-0" />
          تم الدفع بنجاح
          {order.receiptId && (
            <span className="text-[11px] font-semibold text-muted">
              — إيصال{" "}
              <b className="font-mono" dir="ltr">
                {order.receiptId}
              </b>
              {order.paidAt
                ? ` في ${new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(order.paidAt)}`
                : ""}
            </span>
          )}
        </div>
      )}

      {/* timeline */}
      <div className="border-b border-white/[0.07] px-6 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          {ORDER_STEPS.map((s, i) => {
            const Icon = STEP_ICONS[i];
            const active = i <= stepIndex;
            return (
              <div key={s.key} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    className={`grid size-10 place-items-center rounded-full border-2 ${
                      active
                        ? "border-forest bg-gradient-to-br from-forest to-forest-deep text-[#04140e]"
                        : "border-white/10 bg-surface text-muted"
                    }`}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span
                    className={`text-[10px] font-bold sm:text-[11px] ${
                      active ? "text-forest" : "text-muted"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {i < ORDER_STEPS.length - 1 && (
                  <span className="mx-1 mb-5 h-0.5 flex-1 rounded-full bg-white/10 sm:mx-2" />
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[12px] text-muted">
          <Clock className="size-3.5 text-forest" />
          {stepIndex >= 2
            ? "المندوب في الطريق — استعد لاستلام طلبك"
            : paid
              ? "التوصيل المتوقع: خلال ساعتين من التجهيز"
              : "التجهيز يبدأ فور تأكيد الدفع"}
        </p>
      </div>

      {/* items */}
      <ul className="divide-y divide-ink/6 px-6 sm:px-8">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-4">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-elevated">
              {item.image && (
                <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{item.name}</p>
              <p className="text-[11px] text-muted">
                {item.unit} × {item.qty}
              </p>
            </div>
            <p className="text-sm font-bold text-forest">
              {formatEGP(item.priceCents * item.qty)}
            </p>
          </li>
        ))}
      </ul>

      {/* totals */}
      <div className="space-y-2 border-t border-white/[0.07] bg-surface/50 px-6 py-5 text-sm sm:px-8">
        <div className="flex justify-between text-muted">
          <span>المجموع الفرعي</span>
          <span>{formatEGP(order.subtotalCents)}</span>
        </div>
        {order.discountCents > 0 && (
          <div className="flex justify-between font-bold text-forest">
            <span className="flex items-center gap-1.5">
              <Tag className="size-3.5" />
              خصم {order.couponCode}
            </span>
            <span dir="ltr">- {formatEGP(order.discountCents)}</span>
          </div>
        )}
        <div className="flex justify-between text-muted">
          <span>التوصيل</span>
          <span>{order.deliveryCents === 0 ? "مجاني" : formatEGP(order.deliveryCents)}</span>
        </div>
        <div className="flex justify-between border-t border-white/10 pt-3 font-display text-base font-extrabold text-ink">
          <span>الإجمالي</span>
          <span>{formatEGP(order.totalCents)}</span>
        </div>
      </div>

      {/* address */}
      <div className="flex flex-wrap gap-x-10 gap-y-4 border-t border-white/[0.07] px-6 py-5 text-sm sm:px-8">
        <p className="flex items-start gap-2 text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0 text-forest" />
          <span>
            {order.city} — {order.address}
          </span>
        </p>
        <p className="flex items-center gap-2 text-muted">
          <Phone className="size-4 shrink-0 text-forest" />
          <span dir="ltr">{order.phone}</span>
        </p>
        {order.paymentMethod === "wallet" && order.walletCode && (
          <p className="flex items-center gap-2 text-muted">
            <Wallet className="size-4 shrink-0 text-forest" />
            <span>
              كود التحويل:{" "}
              <b className="font-mono" dir="ltr">
                {order.walletCode}
              </b>
            </span>
          </p>
        )}
      </div>
    </article>
  );
}
