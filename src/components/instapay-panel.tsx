"use client";

import { useState, useTransition } from "react";
import { Landmark, Lock, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { EGYPTIAN_BANKS, formatEGP } from "@/lib/format";
import { PaymentDone } from "./payment-done";

/** لوحة دفع انستا باي: اختيار البنك → إتمام التحويل */
export function InstaPayPanel({
  orderNumber,
  totalCents,
}: {
  orderNumber: string;
  totalCents: number;
}) {
  const [bank, setBank] = useState<string>("");
  const [pending, startTransition] = useTransition();
  const [step, setStep] = useState<"pick" | "confirming">("pick");
  const [done, setDone] = useState<{ receiptId: string } | null>(null);

  const pay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bank) return toast.error("اختار بنكك الأول");
    setStep("confirming");
    startTransition(async () => {
      try {
        const res = await fetch("/api/payments/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber, method: "instapay", bankCode: bank }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          setDone({ receiptId: data.receiptId });
        } else {
          setStep("pick");
          toast.error(data.message ?? "تعذر إتمام التحويل — جرب تاني");
        }
      } catch {
        setStep("pick");
        toast.error("مشكلة في الاتصال — جرب تاني");
      }
    });
  };

  if (done) {
    return <PaymentDone receiptId={done.receiptId} amountLabel={formatEGP(totalCents)} />;
  }

  return (
    <form
      onSubmit={pay}
      className="rounded-3xl border-2 border-dashed border-forest/30 bg-surface p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          <Landmark className="size-5 text-forest" />
          ادفع عن طريق انستا باي
        </p>
        <span className="rounded-full bg-elevated px-3 py-1 text-[12px] font-bold text-forest">
          {formatEGP(totalCents)}
        </span>
      </div>

      {step === "pick" ? (
        <>
          <p className="mt-4 text-[12px] font-bold text-muted">اختار بنكك:</p>
          <div className="mt-3 grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pl-1 sm:grid-cols-2">
            {EGYPTIAN_BANKS.map((b) => (
              <button
                key={b.code}
                type="button"
                onClick={() => setBank(b.code)}
                className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 text-right text-[13px] font-bold transition ${
                  bank === b.code
                    ? "border-forest bg-forest/5 text-ink"
                    : "border-white/10 text-espresso hover:border-white/20"
                }`}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full text-[9px] font-extrabold ${
                    bank === b.code ? "bg-gradient-to-br from-forest to-forest-deep text-[#04140e]" : "bg-white/10 text-muted"
                  }`}
                >
                  {b.code.slice(0, 3)}
                </span>
                {b.name}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={!bank}
            className="mt-5 w-full rounded-full bg-gradient-to-br from-forest to-forest-deep py-4 text-base font-bold text-[#04140e] shadow-[0_14px_34px_-12px_rgb(16_185_129/0.55)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-40"
          >
            متابعة الدفع بإنستا باي
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <Smartphone className="size-3.5" />
            في التكامل الحقيقي هيتحوّل تلقائياً على تطبيق البنك بتاعك.
          </p>
        </>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-4 py-6 text-center">
          <div className="size-12 animate-spin rounded-full border-4 border-forest/15 border-t-forest" />
          <p className="text-sm font-bold text-ink">
            جاري إتمام التحويل من تطبيق البنك…
          </p>
          <p className="max-w-xs text-[12px] leading-6 text-muted">
            اتأكد إن التحويل من المحفظة البنكية — مش من رصيد المحفظة على الجوال.
          </p>
        </div>
      )}

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <Lock className="size-3.5" />
        انستا باي خدمة تابعة للبنك المركزي المصري — معاملة آمنة 100%.
      </p>
    </form>
  );
}
