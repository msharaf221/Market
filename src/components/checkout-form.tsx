"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  Banknote,
  CreditCard,
  Leaf,
  Lock,
  MapPin,
  Phone,
  ShoppingBasket,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart";
import { DELIVERY_FEES, deliveryFeeFor, formatEGP, FREE_DELIVERY_THRESHOLD } from "@/lib/format";

const PAYMENTS = [
  { value: "cash", label: "الدفع عند الاستلام", desc: "كاش أو بالمحفظة للمندوب", icon: Banknote },
  { value: "card", label: "بطاقة بنكية", desc: "فيزا / ماستركارد / ميزة", icon: CreditCard },
  { value: "wallet", label: "محفظة إلكترونية", desc: "فودافون كاش وأورانج ماني", icon: Wallet },
] as const;

export function CheckoutForm() {
  const router = useRouter();
  const { items, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("القاهرة");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<string>("cash");

  useEffect(() => setMounted(true), []);

  const subtotal = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
  const delivery = deliveryFeeFor(city, subtotal);
  const total = subtotal + delivery;

  if (!mounted) {
    return (
      <div className="grid place-items-center py-32">
        <div className="size-10 animate-spin rounded-full border-4 border-forest/15 border-t-forest" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-28 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-sand text-forest/50">
          <ShoppingBasket className="size-9" strokeWidth={1.5} />
        </span>
        <h2 className="font-display text-2xl font-bold text-forest-deep">سلتك فاضية</h2>
        <p className="max-w-sm text-sm text-ink/50">
          لازم تضيف منتجات للسلة الأول قبل إتمام الطلب.
        </p>
        <Link
          href="/products"
          className="mt-2 rounded-full bg-forest px-8 py-4 text-sm font-bold text-white transition hover:bg-forest-deep"
        >
          ابدأ التسوق
        </Link>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer: { name, phone, email, city, address, notes },
            paymentMethod: payment,
            items: items.map((i) => ({ id: i.id, qty: i.qty })),
          }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          const orderNumber = data.orderNumber as string;
          clear();
          router.push(`/checkout/success?o=${orderNumber}`);
        } else {
          toast.error(data.message ?? "حصل خطأ — راجع بياناتك وجرب تاني");
        }
      } catch {
        toast.error("مشكلة في الاتصال — جرب مرة تانية");
      }
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-12">
      {/* ------- form side ------- */}
      <div className="space-y-6 lg:col-span-7">
        {/* delivery info */}
        <section className="rounded-3xl border border-ink/8 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-forest-deep">
            <span className="grid size-9 place-items-center rounded-full bg-forest/10 text-forest">
              <Truck className="size-4.5" />
            </span>
            بيانات التوصيل
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="relative">
              <User className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم بالكامل *"
                className="input-base pr-11"
              />
            </div>
            <div className="relative">
              <Phone className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
                placeholder="رقم الموبايل (01xxxxxxxxx) *"
                inputMode="numeric"
                className="input-base pr-11"
                dir="ltr"
                style={{ textAlign: "right" }}
              />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="البريد الإلكتروني (اختياري)"
              className="input-base sm:col-span-2"
            />
            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-ink/55">المدينة *</label>
              <div className="flex flex-wrap gap-2">
                {Object.keys(DELIVERY_FEES).map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setCity(c)}
                    data-active={city === c}
                    className="chip"
                  >
                    {c}
                    <span className="text-[11px] opacity-70">
                      {subtotal >= FREE_DELIVERY_THRESHOLD ? "مجاني" : `${DELIVERY_FEES[c] / 100} ج`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="relative sm:col-span-2">
              <MapPin className="pointer-events-none absolute right-4 top-4 size-4 text-ink/30" />
              <textarea
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="العنوان بالتفصيل: اسم الشارع، رقم العمارة، الدور، الشقة، علامة مميزة… *"
                rows={3}
                className="input-base resize-none pr-11"
              />
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ملاحظات للمندوب (اختياري): بقجة، ميعاد معين…"
              rows={2}
              className="input-base resize-none sm:col-span-2"
            />
          </div>
        </section>

        {/* payment */}
        <section className="rounded-3xl border border-ink/8 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-forest-deep">
            <span className="grid size-9 place-items-center rounded-full bg-forest/10 text-forest">
              <CreditCard className="size-4.5" />
            </span>
            طريقة الدفع
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {PAYMENTS.map((p) => (
              <button
                type="button"
                key={p.value}
                onClick={() => setPayment(p.value)}
                className={`flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-right transition ${
                  payment === p.value
                    ? "border-forest bg-forest/5 shadow-[0_8px_20px_-10px_rgb(29_77_56/0.4)]"
                    : "border-ink/10 hover:border-ink/25"
                }`}
              >
                <span
                  className={`grid size-10 place-items-center rounded-full transition ${
                    payment === p.value ? "bg-forest text-white" : "bg-ink/6 text-ink/50"
                  }`}
                >
                  <p.icon className="size-5" strokeWidth={1.8} />
                </span>
                <span className="text-sm font-bold">{p.label}</span>
                <span className="text-[11px] leading-4 text-ink/50">{p.desc}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-ink/45">
            <Lock className="size-3.5" />
            بياناتك محمية — هذه نسخة تجريبية ولن يتم خصم أي مبلغ فعلي.
          </p>
        </section>
      </div>

      {/* ------- summary side ------- */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <section className="rounded-3xl border border-ink/8 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="flex items-center justify-between font-display text-lg font-bold text-forest-deep">
              ملخص الطلب
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-ink/60">
                {items.reduce((n, i) => n + i.qty, 0)} منتج
              </span>
            </h2>

            <ul className="mt-5 max-h-72 space-y-3 overflow-y-auto pl-1">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
                    <span className="absolute bottom-0.5 left-0.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-ink/75 px-1 text-[10px] font-bold text-white">
                      {i.qty}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{i.name}</p>
                    <p className="text-[11px] text-ink/45">{i.unit}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-forest">
                    {formatEGP(i.priceCents * i.qty)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-dashed border-ink/12 pt-5 text-sm">
              <div className="flex justify-between text-ink/60">
                <span>المجموع الفرعي</span>
                <span className="font-bold text-ink">{formatEGP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink/60">
                <span>التوصيل — {city}</span>
                <span className={`font-bold ${delivery === 0 ? "text-forest" : "text-ink"}`}>
                  {delivery === 0 ? "مجاني" : formatEGP(delivery)}
                </span>
              </div>
              {subtotal < FREE_DELIVERY_THRESHOLD && (
                <p className="flex items-center gap-1.5 rounded-xl bg-saffron/12 px-3 py-2 text-[11px] font-bold text-honey">
                  <Leaf className="size-3.5" />
                  أضف {formatEGP(FREE_DELIVERY_THRESHOLD - subtotal)} وخد توصيل مجاني
                </p>
              )}
              <div className="flex items-center justify-between border-t border-ink/10 pt-3">
                <span className="font-display text-base font-bold">الإجمالي</span>
                <span className="font-display text-2xl font-extrabold text-forest">
                  {formatEGP(total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="mt-6 w-full rounded-full bg-forest py-4.5 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgb(29_77_56/0.6)] transition hover:bg-forest-deep active:scale-[0.99] disabled:opacity-60"
            >
              {pending ? "جاري تأكيد الطلب…" : `تأكيد الطلب — ${formatEGP(total)}`}
            </button>
            <p className="mt-3 text-center text-[11px] leading-5 text-ink/45">
              بتأكيد الطلب أنت توافق على سياسة الاستبدال والاسترجاع الخاصة بقناوي ماركت.
            </p>
          </section>
        </div>
      </div>
    </form>
  );
}
