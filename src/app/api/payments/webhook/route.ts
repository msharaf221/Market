import { eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { gatewayMode } from "@/lib/payments/gateway";

export const dynamic = "force-dynamic";

/**
 * POST /api/payments/webhook
 * نقطة استقبال إشعارات Paymob (وضع Live).
 * في وضع Demo بيرجّع 200 بس من غير معالج (مفيش معالج حقيقي بيتصل بينا).
 */
export async function POST(req: Request) {
  if (gatewayMode() !== "live") {
    return Response.json({ received: true, mode: "demo", note: "الويب هوك شغال في وضع Live بس" });
  }

  try {
    // التحقق من توقيع HMAC (اختياري في وضع Live)
    const secret = process.env.PAYMOB_WEBHOOK_SECRET;
    if (secret) {
      const hmac = req.headers.get("x-paymob-hmac");
      if (hmac !== secret) {
        return Response.json({ ok: false, message: "invalid signature" }, { status: 401 });
      }
    }

    const data = await req.json();
    const resource = data?.data?.resource as string | undefined;
    if (resource !== "payment") {
      return Response.json({ received: true, ignored: true });
    }

    const status = data?.data?.attributes?.transaction_status as string | undefined;
    const reference = data?.data?.attributes?.reference_id as string | undefined;
    if (!reference) return Response.json({ received: true, ignored: true });

    // reference_id = رقم الطلب عندنا (بنحطه وقت إنشاء الأمر)
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, reference))
      .limit(1);
    if (!order) return Response.json({ received: true, ignored: true });

    if (status === "SUCCEEDED" && order.status.includes("بانتظار الدفع")) {
      await db
        .update(orders)
        .set({ status: "قيد التجهيز", paidAt: new Date() })
        .where(eq(orders.id, order.id));
    } else if (status === "FAILED" && isNull(orders.paidAt)) {
      await db
        .update(orders)
        .set({ status: "ملغي — فشل الدفع" })
        .where(eq(orders.id, order.id));
    }

    return Response.json({ received: true, handled: true });
  } catch (e) {
    console.error("[paymob] webhook error:", e);
    return Response.json({ ok: false, message: "webhook error" }, { status: 500 });
  }
}
