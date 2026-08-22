import { CheckCircle2 } from "lucide-react";

/** بطاقة "تم الدفع" المشتركة بين الفيزا وانستا باي */
export function PaymentDone({
  receiptId,
  brand,
  amountLabel,
}: {
  receiptId: string;
  brand?: string | null;
  amountLabel?: string;
}) {
  return (
    <div className="rounded-3xl border-2 border-forest/25 bg-forest/5 p-6 text-center sm:p-8">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-deep text-[#04140e]">
        <CheckCircle2 className="size-8" strokeWidth={1.8} />
      </span>
      <h3 className="mt-4 font-display text-xl font-extrabold text-ink">
        تم الدفع بنجاح 🎉
      </h3>
      <p className="mt-2 text-sm leading-7 text-muted">
        {brand && <span className="font-bold text-forest">{brand}</span>}
        {brand && amountLabel ? " — " : ""}
        {amountLabel ? `المبلغ ${amountLabel}` : "الطلب بقى في التجهيز دلوقتي"}
        {" — "}وهنتواصل معاك لتأكيد ميعاد التوصيل.
      </p>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-[12px] font-bold text-muted shadow-sm">
        رقم الإيصال:
        <span className="font-mono text-forest" dir="ltr">
          {receiptId}
        </span>
      </p>
    </div>
  );
}
