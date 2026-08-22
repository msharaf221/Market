"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Ban, Banknote, Truck } from "lucide-react";
import { toast } from "sonner";

type Props = {
  id: number;
  status: string;
};

const BTN =
  "flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold transition disabled:opacity-40";

/** أزرار تغيير حالة الطلب حسب مرحلته الحالية */
export function OrderActions({ id, status }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const act = async (action: string, successMsg: string) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        toast.success(successMsg);
        router.refresh();
      } else {
        toast.error(data.message ?? "حصل خطأ");
      }
    } catch {
      toast.error("مشكلة في الاتصال");
    } finally {
      setBusy(false);
    }
  };

  const isCancelled = status.includes("ملغي");
  const isDelivered = status.includes("تم التوصيل");

  if (isCancelled || isDelivered) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "بانتظار الدفع" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => act("confirm-payment", "اتأكد الدفع — الطلب بقى في التجهيز")}
          className={`${BTN} bg-gradient-to-br from-forest to-forest-deep text-[#04140e] hover:brightness-110`}
        >
          <Banknote className="size-4" />
          تأكيد الدفع يدوياً
        </button>
      )}
      {status === "قيد التجهيز" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => act("start-delivery", "المندوب خرج بالطلب")}
          className={`${BTN} bg-saffron text-ink hover:bg-honey`}
        >
          <Truck className="size-4" />
          بدء التوصيل
        </button>
      )}
      {status === "خرج للتوصيل" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => act("delivered", "تم التوصيل — طلب سعيد 🎉")}
          className={`${BTN} bg-gradient-to-br from-forest to-forest-deep text-[#04140e] hover:brightness-110`}
        >
          <BadgeCheck className="size-4" />
          تم التوصيل
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (!confirm("متأكد إنك عايز تلغي الطلب ده؟")) return;
          act("cancel", "تم إلغاء الطلب");
        }}
        className={`${BTN} border border-clay/30 text-clay hover:bg-clay/10`}
      >
        <Ban className="size-4" />
        إلغاء
      </button>
    </div>
  );
}
