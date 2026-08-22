"use client";

import { useState, useTransition } from "react";
import { CreditCard, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  BRAND_LABELS,
  detectBrand,
  formatCardNumber,
  formatExpiry,
  isExpiryValid,
  isValidCvv,
  luhnCheck,
} from "@/lib/payments/card";
import { formatEGP } from "@/lib/format";
import { PaymentDone } from "./payment-done";

/** نموذج دفع ببطاقة بنكية (Visa / Mastercard / ميزة) */
export function PaymentCardForm({
  orderNumber,
  totalCents,
}: {
  orderNumber: string;
  totalCents: number;
}) {
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState<{ receiptId: string; brand?: string | null } | null>(null);

  const digits = number.replace(/\D/g, "");
  const brand = detectBrand(digits);

  const pay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!luhnCheck(digits)) return toast.error("رقم البطاقة مش صحيح — اتأكد منه");
    if (!isExpiryValid(expiry)) return toast.error("تاريخ الانتهاء مش صحيح");
    if (!isValidCvv(cvv)) return toast.error("رمز الأمان لازم يكون 3 أو 4 أرقام");

    startTransition(async () => {
      try {
        const res = await fetch("/api/payments/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber,
            method: "card",
            card: { number: digits, expiry, cvv },
          }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          setDone({ receiptId: data.receiptId, brand: data.brand });
        } else {
          toast.error(data.message ?? "البنك رفض العملية — جرب بطاقة تانية");
        }
      } catch {
        toast.error("مشكلة في الاتصال — جرب تاني");
      }
    });
  };

  if (done) {
    return (
      <PaymentDone
        receiptId={done.receiptId}
        brand={done.brand ? BRAND_LABELS[detectBrand(digits)] ?? done.brand : null}
        amountLabel={formatEGP(totalCents)}
      />
    );
  }

  return (
    <form
      onSubmit={pay}
      className="rounded-3xl border-2 border-dashed border-forest/30 bg-surface p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          <CreditCard className="size-5 text-forest" />
          ادفع ببطاقتك دلوقتي
        </p>
        <span className="rounded-full bg-elevated px-3 py-1 text-[12px] font-bold text-forest">
          {formatEGP(totalCents)}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="relative sm:col-span-2">
          <input
            required
            value={number}
            onChange={(e) => setNumber(formatCardNumber(e.target.value))}
            placeholder="رقم البطاقة — 4580 1234 5678 9012"
            inputMode="numeric"
            autoComplete="cc-number"
            className="input-base font-mono"
            dir="ltr"
            style={{ textAlign: "right" }}
          />
          {brand !== "unknown" && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 rounded-md bg-forest/10 px-2 py-0.5 text-[11px] font-extrabold text-forest">
              {BRAND_LABELS[brand]}
            </span>
          )}
        </div>
        <div className="relative">
          <input
            required
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            placeholder="MM/YY"
            inputMode="numeric"
            autoComplete="cc-exp"
            className="input-base font-mono"
            dir="ltr"
            style={{ textAlign: "right" }}
          />
        </div>
        <div className="relative">
          <input
            required
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="CVV"
            inputMode="numeric"
            autoComplete="cc-csc"
            className="input-base font-mono"
            dir="ltr"
            style={{ textAlign: "right" }}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-6 w-full rounded-full bg-gradient-to-br from-forest to-forest-deep py-4 text-base font-bold text-[#04140e] shadow-[0_14px_34px_-12px_rgb(16_185_129/0.55)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
      >
        {pending ? "جاري إتمام الدفع…" : `ادفع ${formatEGP(totalCents)} بأمان`}
      </button>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <Lock className="size-3.5" />
        معاملة مشفرة — بنقدرش نشوف أو نخزن رقم بطاقتك.
      </p>
      <p className="mt-2 rounded-xl bg-surface/60 px-3 py-2 text-center text-[11px] leading-5 text-muted">
        <b>أرقام تجريبية:</b> قبول <span className="font-mono" dir="ltr">4242 4242 4242 4242</span> ·
        رفض <span className="font-mono" dir="ltr">4000 0000 0000 0002</span> — تاريخ مستقبلي و CVV
        أي 3 أرقام.
      </p>
    </form>
  );
}
