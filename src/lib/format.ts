export function formatEGP(cents: number): string {
  const value = cents / 100;
  const formatted = new Intl.NumberFormat("ar-EG-u-nu-latn", {
    minimumFractionDigits: 0,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
  return `${formatted} ج.م`;
}

export function formatDateAR(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function discountPercent(priceCents: number, compareAtCents: number | null) {
  if (!compareAtCents || compareAtCents <= priceCents) return null;
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}

export const DELIVERY_FEES: Record<string, number> = {
  القاهرة: 4000,
  الجيزة: 4000,
  الإسكندرية: 6000,
  المنصورة: 7000,
  طنطا: 7000,
};

export const FREE_DELIVERY_THRESHOLD = 100000; // 1000 ج.م

export function deliveryFeeFor(city: string, subtotalCents: number): number {
  if (subtotalCents >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_FEES[city] ?? 5000;
}

export const PAYMENT_METHODS: Record<string, string> = {
  cash: "الدفع عند الاستلام",
  fawry: "فوري",
  wallet: "محفظة إلكترونية",
};

export const STORE_WALLET_NUMBER = "01112345678";

export const ORDER_STEPS = [
  { key: "received", label: "تم الاستلام" },
  { key: "preparing", label: "قيد التجهيز" },
  { key: "out", label: "في الطريق" },
  { key: "delivered", label: "تم التوصيل" },
] as const;

/** خريطة حالة الطلب لمرحلة التتبع (0..3) */
export function orderStepIndex(status: string): number {
  if (status.includes("تم التوصيل")) return 3;
  if (status.includes("الطريق") || status.includes("خرج")) return 2;
  return 1; // قيد التجهيز / بانتظار الدفع
}

export function orderIsPaid(status: string, paymentMethod: string): boolean {
  if (paymentMethod === "cash") return true;
  return !status.includes("بانتظار الدفع");
}
