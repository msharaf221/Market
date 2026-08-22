import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { payWithCard, payWithInstaPay } from "@/lib/payments/gateway";
import type { CardInput } from "@/lib/payments/gateway";
import { notifyPaymentConfirmed } from "@/lib/notify";

export const dynamic = "force-dynamic";

/**
 * POST /api/payments/pay
 * { orderNumber, method: "card" | "instapay", card?: {number, expiry, cvv}, bankCode? }
 *
 * بيخلص الدفع على طلب لسه حالته "بانتظار الدفع" وبيحوّله "قيد التجهيز".
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderNumber = String(body.orderNumber ?? "").trim();
    const method = String(body.method ?? "");

    if (!/^qm-\d{6,}$/i.test(orderNumber)) {
      return Response.json({ ok: false, message: "رقم الطلب مش صحيح" }, { status: 400 });
    }
    if (!["card", "instapay"].includes(method)) {
      return Response.json({ ok: false, message: "طريقة دفع غير مدعومة" }, { status: 400 });
    }

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber.toUpperCase()))
      .limit(1);
    if (!order) {
      return Response.json({ ok: false, message: "الطلب مش موجود" }, { status: 404 });
    }
    if (order.paymentMethod !== method) {
      return Response.json({ ok: false, message: "طريقة الدفع مش مطابقة للطلب" }, { status: 400 });
    }
    if (!order.status.includes("بانتظار الدفع")) {
      return Response.json({ ok: false, message: "الطلب ده اتسدد بالفعل" }, { status: 400 });
    }

    let result: Awaited<ReturnType<typeof payWithCard>>;
    if (method === "card") {
      const card: CardInput = {
        number: String(body.card?.number ?? ""),
        expiry: String(body.card?.expiry ?? ""),
        cvv: String(body.card?.cvv ?? ""),
      };
      result = await payWithCard(card, order.totalCents);
    } else {
      result = await payWithInstaPay(String(body.bankCode ?? ""), order.totalCents);
    }

    if (!result.ok) {
      return Response.json({ ok: false, message: result.message }, { status: 402 });
    }

    // تأكيد الدفع: تحديث الحالة + إيصال + التاريخ
    await db
      .update(orders)
      .set({ status: "قيد التجهيز", receiptId: result.receiptId, paidAt: new Date() })
      .where(eq(orders.id, order.id));

    // خصم المخزون (فقط للطلبات المكدّسة — لو المخزون مش كفاية يبقى صفر)
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    for (const item of items) {
      if (item.productId) {
        await db
          .update(products)
          .set({ stock: sql`GREATEST(${products.stock} - ${item.qty}, 0)` })
          .where(eq(products.id, item.productId));
      }
    }

    // إشعار تأكيد الدفع
    void notifyPaymentConfirmed({ ...order, status: "قيد التجهيز", items });

    return Response.json({
      ok: true,
      paid: true,
      receiptId: result.receiptId,
      mode: result.mode,
      brand: result.brand ?? null,
    });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ في السيرفر — جرب تاني" }, { status: 500 });
  }
}
