import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  Phone,
  ShoppingBasket,
  Truck,
} from "lucide-react";
import { Reveal } from "@/components/motion";
import { getOrderByNumber } from "@/lib/data";
import { formatDateAR, formatEGP, PAYMENT_METHODS } from "@/lib/format";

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

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <Reveal>
        <div className="text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-forest/10 text-forest">
            <CheckCircle2 className="size-10" strokeWidth={1.6} />
          </span>
          <h1 className="mt-6 font-display text-3xl font-extrabold text-forest-deep sm:text-4xl">
            طلبك وصلنا يا {order ? order.customerName.split(" ")[0] : "غالي"}!
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink/55">
            فريق قناوي بدأ يجهز طلبك بالفعل، وهنتواصل معاك تليفونياً لتأكيد ميعاد
            التوصيل. شكراً لثقتك.
          </p>
        </div>
      </Reveal>

      {order ? (
        <Reveal delay={0.12}>
          <div className="mt-10 overflow-hidden rounded-3xl border border-ink/8 bg-white shadow-[0_20px_60px_-30px_rgb(27_26_21/0.3)]">
            {/* order number band */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-forest-deep px-6 py-5 text-cream sm:px-8">
              <div>
                <p className="text-[11px] text-cream/55">رقم الطلب</p>
                <p className="font-display text-xl font-extrabold tracking-wide" dir="ltr">
                  {order.orderNumber}
                </p>
              </div>
              <div className="text-left">
                <p className="text-[11px] text-cream/55">{formatDateAR(order.createdAt)}</p>
                <p className="text-sm font-bold text-saffron">
                  {PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod}
                </p>
              </div>
            </div>

            {/* timeline */}
            <div className="border-b border-ink/8 px-6 py-6 sm:px-8">
              <div className="flex items-center justify-between">
                {[
                  { icon: CheckCircle2, label: "تم الاستلام", active: true },
                  { icon: ChefHat, label: "قيد التجهيز", active: false },
                  { icon: Truck, label: "في الطريق", active: false },
                  { icon: ShoppingBasket, label: "تم التوصيل", active: false },
                ].map((s, i, arr) => (
                  <div key={s.label} className="flex flex-1 items-center last:flex-none">
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={`grid size-10 place-items-center rounded-full border-2 ${
                          s.active
                            ? "border-forest bg-forest text-white"
                            : "border-ink/12 bg-white text-ink/35"
                        }`}
                      >
                        <s.icon className="size-4.5" />
                      </span>
                      <span
                        className={`text-[10px] font-bold sm:text-[11px] ${
                          s.active ? "text-forest" : "text-ink/40"
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                    {i < arr.length - 1 && (
                      <span className="mx-1 mb-5 h-0.5 flex-1 rounded-full bg-ink/10 sm:mx-2" />
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[12px] text-ink/50">
                <Clock className="size-3.5 text-forest" />
                التوصيل المتوقع: خلال ساعتين من الآن
              </p>
            </div>

            {/* items */}
            <ul className="divide-y divide-ink/6 px-6 sm:px-8">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-4">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {item.image && (
                      <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.name}</p>
                    <p className="text-[11px] text-ink/45">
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
            <div className="space-y-2 border-t border-ink/8 bg-sand/40 px-6 py-5 text-sm sm:px-8">
              <div className="flex justify-between text-ink/60">
                <span>المجموع الفرعي</span>
                <span>{formatEGP(order.subtotalCents)}</span>
              </div>
              <div className="flex justify-between text-ink/60">
                <span>التوصيل</span>
                <span>{order.deliveryCents === 0 ? "مجاني" : formatEGP(order.deliveryCents)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-3 font-display text-base font-extrabold text-forest-deep">
                <span>الإجمالي</span>
                <span>{formatEGP(order.totalCents)}</span>
              </div>
            </div>

            {/* address */}
            <div className="flex flex-wrap gap-x-10 gap-y-4 border-t border-ink/8 px-6 py-5 text-sm sm:px-8">
              <p className="flex items-start gap-2 text-ink/65">
                <MapPin className="mt-0.5 size-4 shrink-0 text-forest" />
                <span>
                  {order.city} — {order.address}
                </span>
              </p>
              <p className="flex items-center gap-2 text-ink/65">
                <Phone className="size-4 shrink-0 text-forest" />
                <span dir="ltr">{order.phone}</span>
              </p>
            </div>
          </div>
        </Reveal>
      ) : (
        <Reveal delay={0.12}>
          <div className="mt-10 rounded-3xl border border-dashed border-ink/15 bg-white/70 p-10 text-center text-sm text-ink/55">
            تم تأكيد طلبك بنجاح — لم نتمكن من عرض التفاصيل الآن، لكن لا تقلق، طلبك في
            أيدٍ أمينة.
          </div>
        </Reveal>
      )}

      <Reveal delay={0.2}>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-forest px-8 py-4 text-sm font-bold text-white transition hover:bg-forest-deep"
          >
            متابعة التسوق
          </Link>
          <Link
            href="/"
            className="rounded-full border-2 border-ink/10 bg-white px-8 py-[14px] text-sm font-bold text-ink/70 transition hover:border-forest hover:text-forest"
          >
            الرئيسية
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
