"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  Banknote,
  CreditCard,
  Landmark,
  Leaf,
  Lock,
  MapPin,
  Phone,
  QrCode,
  ShoppingBasket,
  Tag,
  Trash2,
  Truck,
  User,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart";
import {
  DELIVERY_FEES,
  deliveryFeeFor,
  formatEGP,
  FREE_DELIVERY_THRESHOLD,
  STORE_WALLET_NUMBER,
} from "@/lib/format";

const PAYMENTS = [
  { value: "cash", label: "الدفع عند الاستلام", desc: "كاش أو بالمحفظة للمندوب", icon: Banknote },
  { value: "card", label: "بطاقة بنكية", desc: "Visa / Mastercard / ميزة", icon: CreditCard },
  { value: "instapay", label: "انستا باي", desc: "تحويل من تطبيق بنكه", icon: Landmark },
  { value: "fawry", label: "فوري", desc: "ادفع من أي ماكينة ATM أو منفذ فوري", icon: QrCode },
  { value: "wallet", label: "محفظة إلكترونية", desc: "فودافون كاش / أورانج ماني", icon: Wallet },
] as const;

type AppliedCoupon = { code: string; discountCents: number; description: string };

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
  const [walletCode, setWalletCode] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  useEffect(() => setMounted(true), []); // eslint-disable-line react-hooks/set-state-in-effect -- hydration guard

  const subtotal = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
  const discount = coupon ? Math.min(coupon.discountCents, subtotal) : 0;
  const delivery = deliveryFeeFor(city, subtotal - discount);
  const total = Math.max(0, subtotal - discount) + delivery;

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setCheckingCoupon(true);
    try {
      const res = await fetch(
        `/api/coupons?code=${encodeURIComponent(code)}&subtotal=${subtotal}`
      );
      const data = await res.json();
      if (res.ok && data.ok) {
        setCoupon({ code: data.code, discountCents: data.discountCents, description: data.description });
        setCouponInput("");
        toast.success(`تم تطبيق ${data.code} — مبروك!`);
      } else {
        toast.error(data.message ?? "الكود مش شغال");
      }
    } catch {
      toast.error("مشكلة في الاتصال — جرب تاني");
    } finally {
      setCheckingCoupon(false);
    }
  };

  // لو السلة اتغيرت والخصم بقى أكبر من الإجمالي، نلغي الكود (السيرفر بيراجع تاني عند التأكيد)
  useEffect(() => {
    if (coupon && coupon.discountCents > subtotal) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- مزامنة حالة مشتقة من بيانات السلة الخارجية
      setCoupon(null);
      toast.error("كود الخصم مش شغال على قيمة السلة الجديدة");
    }
  }, [subtotal]); // eslint-disable-line react-hooks/exhaustive-deps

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
        <span className="grid size-20 place-items-center rounded-full bg-elevated text-forest/50">
          <ShoppingBasket className="size-9" strokeWidth={1.5} />
        </span>
        <h2 className="font-display text-2xl font-bold text-ink">سلتك فاضية</h2>
        <p className="max-w-sm text-sm text-muted">
          لازم تضيف منتجات للسلة الأول قبل إتمام الطلب.
        </p>
        <Link
          href="/products"
          className="mt-2 rounded-full bg-gradient-to-br from-forest to-forest-deep px-8 py-4 text-sm font-bold text-[#04140e] transition hover:brightness-110"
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
            couponCode: coupon?.code ?? "",
            walletCode: payment === "wallet" ? walletCode : "",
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
        <section className="rounded-3xl border border-white/[0.07] bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-ink">
            <span className="grid size-9 place-items-center rounded-full bg-forest/10 text-forest">
              <Truck className="size-4.5" />
            </span>
            بيانات التوصيل
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="relative">
              <User className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم بالكامل *"
                className="input-base pr-11"
              />
            </div>
            <div className="relative">
              <Phone className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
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
              <label className="mb-2 block text-xs font-bold text-muted">المدينة *</label>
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
              <MapPin className="pointer-events-none absolute right-4 top-4 size-4 text-muted" />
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
        <section className="rounded-3xl border border-white/[0.07] bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-ink">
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
                    ? "border-forest bg-forest/5 shadow-[0_8px_20px_-10px_rgb(16_185_129/0.35)]"
                    : "border-white/10 hover:border-white/20"
                }`}
              >
                <span
                  className={`grid size-10 place-items-center rounded-full transition ${
                    payment === p.value ? "bg-gradient-to-br from-forest to-forest-deep text-[#04140e]" : "bg-white/10 text-muted"
                  }`}
                >
                  <p.icon className="size-5" strokeWidth={1.8} />
                </span>
                <span className="text-sm font-bold">{p.label}</span>
                <span className="text-[11px] leading-4 text-muted">{p.desc}</span>
              </button>
            ))}
          </div>

          {/* تعليمات طريقة الدفع */}
          {payment === "card" && (
            <p className="mt-4 rounded-2xl bg-surface/70 px-4 py-3 text-[12px] leading-6 text-muted">
              بعد تأكيد الطلب هتلاقي نموذج الدفع على صفحة الطلب — ادفع بالبطاقة وهنبدأ
              التجهيز فور تأكيد العملية.
            </p>
          )}
          {payment === "instapay" && (
            <p className="mt-4 rounded-2xl bg-surface/70 px-4 py-3 text-[12px] leading-6 text-muted">
              بعد تأكيد الطلب هتختار بنكك وتكمل التحويل من تطبيق البنك (انستا باي) —
              الطلب بيتأكد فور وصول التحويل.
            </p>
          )}
          {payment === "fawry" && (
            <p className="mt-4 rounded-2xl bg-surface/70 px-4 py-3 text-[12px] leading-6 text-muted">
              بعد تأكيد الطلب هيظهرلك <b>رقم مرجعي فوري</b> — ادفع الإجمالي من أي
              ماكينة ATM أو منفذ فوري خلال 72 ساعة، وهنبدأ التجهيز فور وصول الدفع.
            </p>
          )}
          {payment === "wallet" && (
            <div className="mt-4">
              <label className="mb-2 block text-xs font-bold text-muted">
                حوّل {formatEGP(total)} على رقم المحفظة:
                <span className="mr-1 font-mono text-forest" dir="ltr">
                  {STORE_WALLET_NUMBER}
                </span>{" "}
                (فودافون كاش / أورانج ماني)
              </label>
              <input
                required
                value={walletCode}
                onChange={(e) => setWalletCode(e.target.value)}
                placeholder="كود التحويل (رسالة الإيصال) *"
                className="input-base font-mono"
                dir="ltr"
                style={{ textAlign: "right" }}
              />
              <p className="mt-2 text-[11px] text-muted">
                بنأكد التحويل بالكود قبل بدء التجهيز — ولو فيه أي مشكلة هنتواصل معاك
                تليفونياً.
              </p>
            </div>
          )}
          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted">
            <Lock className="size-3.5" />
            بياناتك محمية — هذه نسخة تجريبية ولن يتم خصم أي مبلغ فعلي.
          </p>
        </section>
      </div>

      {/* ------- summary side ------- */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <section className="rounded-3xl border border-white/[0.07] bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="flex items-center justify-between font-display text-lg font-bold text-ink">
              ملخص الطلب
              <span className="rounded-full bg-elevated px-3 py-1 text-xs font-bold text-muted">
                {items.reduce((n, i) => n + i.qty, 0)} منتج
              </span>
            </h2>

            <ul className="mt-5 max-h-72 space-y-3 overflow-y-auto pl-1">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-elevated">
                    <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
                    <span className="absolute bottom-0.5 left-0.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-black/70 px-1 text-[10px] font-bold text-white">
                      {i.qty}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{i.name}</p>
                    <p className="text-[11px] text-muted">{i.unit}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-forest">
                    {formatEGP(i.priceCents * i.qty)}
                  </p>
                </li>
              ))}
            </ul>

            {/* coupon */}
            <div className="mt-5 border-t border-dashed border-white/10 pt-5">
              {coupon ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-forest/6 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Tag className="size-4 shrink-0 text-forest" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-extrabold text-forest">{coupon.code}</p>
                      <p className="truncate text-[11px] text-muted">{coupon.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCoupon(null)}
                    aria-label="إلغاء الكود"
                    className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-clay/10 hover:text-clay"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="عندك كود خصم؟ (مثلاً WELCOME10)"
                        className="input-base pr-10 !py-3 text-[13px] uppercase"
                        dir="ltr"
                        style={{ textAlign: "right" }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={!couponInput.trim() || checkingCoupon}
                      className="shrink-0 rounded-full border-2 border-forest px-5 py-3 text-[13px] font-bold text-forest transition hover:bg-forest hover:text-[#04140e] disabled:opacity-40"
                    >
                      {checkingCoupon ? "…" : "تطبيق"}
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-muted">
                    جرّب: <b className="text-forest">WELCOME10</b> أو{" "}
                    <b className="text-forest">BALADI50</b>
                  </p>
                </>
              )}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-dashed border-white/10 pt-5 text-sm">
              <div className="flex justify-between text-muted">
                <span>المجموع الفرعي</span>
                <span className="font-bold text-ink">{formatEGP(subtotal)}</span>
              </div>
              {coupon && (
                <div className="flex justify-between font-bold text-forest">
                  <span className="flex items-center gap-1.5">
                    <Tag className="size-3.5" />
                    خصم {coupon.code}
                  </span>
                  <span dir="ltr">- {formatEGP(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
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
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-display text-base font-bold">الإجمالي</span>
                <span className="font-display text-2xl font-extrabold text-forest">
                  {formatEGP(total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="mt-6 w-full rounded-full bg-gradient-to-br from-forest to-forest-deep py-4.5 text-base font-bold text-[#04140e] shadow-[0_14px_34px_-12px_rgb(16_185_129/0.55)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              {pending ? "جاري تأكيد الطلب…" : `تأكيد الطلب — ${formatEGP(total)}`}
            </button>
            <p className="mt-3 text-center text-[11px] leading-5 text-muted">
              بتأكيد الطلب أنت توافق على سياسة الاستبدال والاسترجاع الخاصة بقناوي ماركت.
            </p>
          </section>
        </div>
      </div>
    </form>
  );
}
