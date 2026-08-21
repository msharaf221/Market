import {
  detectBrand,
  isExpiryValid,
  luhnCheck,
  isValidCvv,
  BRAND_LABELS,
} from "./card";

/**
 * طبقة بوابات الدفع — Paymob (فيزا/ماستركارد/ميزة + انستا باي).
 *
 * الوضع:
 *  - **Live**: لما تكون PAYMOB_AUTH_TOKEN مضبوطة في .env → نكلم API Paymob حقيقي.
 *  - **Demo**: من غير كيز → محاكاة كاملة بنفس سلوك البوابة (رفض/قبول/رسائل).
 */

export type GatewayMode = "live" | "demo";

export type PayResult =
  | { ok: true; receiptId: string; mode: GatewayMode; brand?: string }
  | { ok: false; message: string };

const PAYMOB_BASE = "https://api.paymob.com";

function env(): { authToken: string; privateKey: string } {
  return {
    authToken: process.env.PAYMOB_AUTH_TOKEN ?? "",
    privateKey: process.env.PAYMOB_PRIVATE_KEY ?? "",
  };
}

export function gatewayMode(): GatewayMode {
  return env().authToken ? "live" : "demo";
}

function newReceiptId(): string {
  return `RCPT-${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;
}

/* ---------------- بطاقة بنكية ---------------- */

export type CardInput = {
  number: string;
  expiry: string;
  cvv: string;
};

/**
 * دفع ببطاقة. في وضع Demo:
 *  - 4242 4242 4242 4242 → قبول (تستعملها للتجربة)
 *  - 4000 0000 0000 0002 → رفض (card_declined)
 */
export async function payWithCard(card: CardInput, amountCents: number): Promise<PayResult> {
  const digits = card.number.replace(/\D/g, "");
  const brand = detectBrand(digits);

  if (!luhnCheck(digits)) {
    return { ok: false, message: "رقم البطاقة مش صحيح — اتأكد منه" };
  }
  if (!isExpiryValid(card.expiry)) {
    return { ok: false, message: "تاريخ الانتهاء مش صحيح أو البطاقة منتهية" };
  }
  if (!isValidCvv(card.cvv)) {
    return { ok: false, message: "رمز الأمان (CVV) لازم يكون 3 أو 4 أرقام" };
  }

  if (gatewayMode() === "live") {
    try {
      const { authToken, privateKey } = env();
      // 1) إنشاء أمر عند Paymob
      const orderRes = await fetch(`${PAYMOB_BASE}/ecommerce/auth/v2/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": authToken,
        },
        body: JSON.stringify({
          auth_token: authToken,
          amount_total: amountCents,
          currency: "EGP",
          structure: { type: "ECOMMERCE" },
          reference_id: newReceiptId(),
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData?.message ?? "paymob_order_failed");

      // 2) توثيق البطاقة وإتمام الدفع (token بيجي من الواجهة في تكامل حقيقي)
      const capRes = await fetch(`${PAYMOB_BASE}/ecommerce/auth/v2/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": authToken,
        },
        body: JSON.stringify({
          auth_token: authToken,
          amount: amountCents,
          amount_auth: amountCents,
          currency: "EGP",
          order_id: orderData.id,
          private_key: privateKey,
          card_token: card.cvv, // في التكامل الحقيقي ده token من الـ widget مش الـ CVV
          capture_method: "FINAL_CAPTURE",
        }),
      });
      const capData = await capRes.json();
      if (!capRes.ok) {
        return { ok: false, message: capData?.message ?? "البنك رفض العملية — جرب بطاقة تانية" };
      }
      return { ok: true, receiptId: newReceiptId(), mode: "live", brand: BRAND_LABELS[brand] };
    } catch (e) {
      console.error("[paymob] card error:", e);
      return { ok: false, message: "مشكلة في بوابة الدفع — جرب تاني أو اختار طريقة تانية" };
    }
  }

  // وضع المحاكاة
  if (digits === "4000000000000002") {
    return { ok: false, message: "البنك رفض البطاقة (card_declined) — جرب بطاقة تانية" };
  }
  return { ok: true, receiptId: newReceiptId(), mode: "demo", brand: BRAND_LABELS[brand] };
}

/* ---------------- انستا باي ---------------- */

export async function payWithInstaPay(bankCode: string, amountCents: number): Promise<PayResult> {
  const { EGYPTIAN_BANKS } = await import("@/lib/format");
  const bank = EGYPTIAN_BANKS.find((b) => b.code === bankCode);
  if (!bank) {
    return { ok: false, message: "اختار بنك من القايمة" };
  }

  if (gatewayMode() === "live") {
    try {
      const { authToken } = env();
      // إنشاء أمر انستا باي — بيرجّع مرجع/QR يخلص به العميل التحويل من تطبيق بنكه
      const res = await fetch(`${PAYMOB_BASE}/ecommerce/auth/v2/instapay/payment_method/tokens`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-KEY": authToken },
        body: JSON.stringify({
          auth_token: authToken,
          bank_code: bank.code,
          amount: amountCents,
          currency: "EGP",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, message: data?.message ?? "تعذر إنشاء عملية انستا باي" };
      }
      return { ok: true, receiptId: data.id ?? newReceiptId(), mode: "live" };
    } catch (e) {
      console.error("[paymob] instapay error:", e);
      return { ok: false, message: "مشكلة في بوابة الدفع — جرب تاني" };
    }
  }

  // وضع المحاكاة: بنعتبر التحويل اتأكد من تطبيق البنك
  return { ok: true, receiptId: newReceiptId(), mode: "demo" };
}
