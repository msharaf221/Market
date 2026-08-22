import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, MessageCircle, Navigation, QrCode, Wallet } from "lucide-react";
import { InstaPayPanel } from "@/components/instapay-panel";
import { OrderCard } from "@/components/order-card";
import { PaymentCardForm } from "@/components/payment-card-form";
import { Reveal } from "@/components/motion";
import { getOrderByNumber } from "@/lib/data";
import { formatEGP, orderIsPaid, PAYMENT_METHODS } from "@/lib/format";
import { waLink } from "@/lib/notify";

export const dynamic = "force-dynamic";

export const metadata = { title: "تم استلام طلبك" };

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ o?: string }>;
}) {
  const { o } = await searchParams;
  if (!o) redirect("/");
  const order = await getOrderByNumber(o);
  const paid = order ? orderIsPaid(order.status, order.paymentMethod) : false;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <Reveal>
        <div className="text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-forest/10 text-forest">
            <CheckCircle2 className="size-10" strokeWidth={1.6} />
          </span>
          <h1 className="mt-6 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            {order && order.status === "بانتظار الدفع"
              ? "طلبك في انتظارك يا غالي!"
              : `طلبك وصلنا يا ${order ? order.customerName.split(" ")[0] : "غالي"}!`}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            {order && order.status === "بانتظار الدفع" ? (
              "خلص خطوة الدفع اللي تحت، وهنبعتلك تأكيد على طول ونبدأ نجهز طلبك."
            ) : (
              "فريق قناوي بدأ يجهز طلبك بالفعل، وهنتواصل معاك تليفونياً لتأكيد ميعاد التوصيل. شكراً لثقتك."
            )}
          </p>
        </div>
      </Reveal>

      {/* payment instructions */}
      {order && order.paymentMethod === "card" && !paid && (
        <Reveal delay={0.08}>
          <div className="mt-10">
            <PaymentCardForm orderNumber={order.orderNumber} totalCents={order.totalCents} />
          </div>
        </Reveal>
      )}
      {order && order.paymentMethod === "instapay" && !paid && (
        <Reveal delay={0.08}>
          <div className="mt-10">
            <InstaPayPanel orderNumber={order.orderNumber} totalCents={order.totalCents} />
          </div>
        </Reveal>
      )}
      {order && order.paymentMethod === "fawry" && order.fawryRef && !paid && (
        <Reveal delay={0.08}>
          <div className="mt-10 overflow-hidden rounded-3xl border-2 border-dashed border-clay/40 bg-clay/5 p-6 text-center sm:p-8">
            <p className="flex items-center justify-center gap-2 text-sm font-bold text-clay">
              <QrCode className="size-5" />
              خطوة أخيرة: ادفع عن طريق فوري
            </p>
            <p className="mt-4 text-xs text-muted">رقم المرجع</p>
            <p className="font-mono text-4xl font-extrabold tracking-widest text-ink" dir="ltr">
              {order.fawryRef}
            </p>
            <p className="mt-2 text-sm font-bold text-espresso">
              المبلغ: <span className="text-forest">{formatEGP(order.totalCents)}</span>
            </p>
            <ul className="mx-auto mt-5 max-w-md space-y-2 text-right text-[12px] leading-6 text-muted">
              <li>1. ادخل أي ماكينة ATM أو تطبيق بنكك واختار «فوري».</li>
              <li>2. اختار «سداد فواتير» ثم «المرجعي المباشر» وادخل الرقم.</li>
              <li>3. ادفع المبلغ، وهنبعتلك تأكيد فور وصول الدفع (خلال دقائق).</li>
            </ul>
            <p className="mt-4 text-[11px] font-bold text-clay">
              مفيش استعجال — الرقم شغال لحد 72 ساعة.
            </p>
          </div>
        </Reveal>
      )}
      {order && order.paymentMethod === "wallet" && !paid && (
        <Reveal delay={0.08}>
          <div className="mt-10 flex items-start gap-3 rounded-3xl border-2 border-dashed border-forest/30 bg-forest/5 p-6 sm:p-8">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest/10 text-forest">
              <Wallet className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                بنأكد تحويلك دلوقتي
              </p>
              <p className="mt-1 text-[13px] leading-7 text-muted">
                استلمنا كود التحويل{" "}
                <b className="font-mono" dir="ltr">
                  {order.walletCode}
                </b>{" "}
                — الفريق بيأكد المبلغ على المحفظة، ولو فيه أي حاجة مش تمام
                هنتواصل معاك على{" "}
                <span dir="ltr">{order.phone}</span>.
              </p>
            </div>
          </div>
        </Reveal>
      )}

      {order ? (
        <Reveal delay={0.12}>
          <div className="mt-10">
            <OrderCard order={order} />
          </div>
        </Reveal>
      ) : (
        <Reveal delay={0.12}>
          <div className="mt-10 rounded-3xl border border-dashed border-white/10 bg-surface/70 p-10 text-center text-sm text-muted">
            تم تأكيد طلبك بنجاح — لم نتمكن من عرض التفاصيل الآن، لكن لا تقلق، طلبك في
            أيدٍ أمينة.
          </div>
        </Reveal>
      )}

      <Reveal delay={0.2}>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/track?q=${o ?? ""}`}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-forest to-forest-deep px-8 py-4 text-sm font-bold text-[#04140e] transition hover:brightness-110"
          >
            <Navigation className="size-4.5" />
            تتبع طلبك
          </Link>
          {order && (
            <a
              href={waLink(
                order.phone,
                [
                  "🧺 قناوي ماركت — تأكيد طلب",
                  `رقم الطلب: ${order.orderNumber}`,
                  `الإجمالي: ${formatEGP(order.totalCents)}`,
                  `الدفع: ${PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod}`,
                  "",
                  "شكراً لثقتك 🌿",
                ].join("\n")
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#1ebe5b]"
            >
              <MessageCircle className="size-5" />
              تأكيد بالواتساب
            </a>
          )}
          <Link
            href="/products"
            className="rounded-full border-2 border-white/10 bg-surface px-8 py-[14px] text-sm font-bold text-espresso transition hover:border-forest hover:text-forest"
          >
            متابعة التسوق
          </Link>
        </div>
        {order && (
          <p className="mt-6 text-center text-[11px] text-muted">
            طريقة الدفع: {PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod} —
            احتفظ برقم الطلب ده <b dir="ltr">{order.orderNumber}</b> للاستفسار.
          </p>
        )}
      </Reveal>
    </div>
  );
}
