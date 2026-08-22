import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-auth";
import { notifyOrderStatus } from "@/lib/notify";

export const dynamic = "force-dynamic";

type UpdateBody = { id?: number; action?: string };

/**
 * POST /api/admin/orders
 * تحديث حالة الطلب:
 *  - confirm-payment:  بانتظار الدفع → قيد التجهيز (تأكيد الدفع يدوي)
 *  - start-delivery:   قيد التجهيز → خرج للتوصيل
 *  - delivered:        خرج للتوصيل → تم التوصيل
 *  - cancel:           أي حالة → ملغي
 */
export async function POST(req: Request) {
  if (!(await requireAdminSession())) {
    return Response.json({ ok: false, message: "مفيش صلاحية" }, { status: 401 });
  }
  try {
    const body: UpdateBody = await req.json();
    const id = Number(body?.id);
    const action = String(body?.action ?? "");
    if (!Number.isInteger(id) || id <= 0) {
      return Response.json({ ok: false, message: "الطلب مش موجود" }, { status: 400 });
    }
    if (!["confirm-payment", "start-delivery", "delivered", "cancel"].includes(action)) {
      return Response.json({ ok: false, message: "إجراء غير معروف" }, { status: 400 });
    }

    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return Response.json({ ok: false, message: "الطلب مش موجود" }, { status: 404 });

    let nextStatus: string;
    if (action === "confirm-payment") {
      if (order.status !== "بانتظار الدفع") {
        return Response.json({ ok: false, message: "الطلب ده لسه ما بانتش الدفع" }, { status: 400 });
      }
      nextStatus = "قيد التجهيز";
    } else if (action === "start-delivery") {
      if (order.status !== "قيد التجهيز") {
        return Response.json({ ok: false, message: "الطلب لسه مقعدش التجهيز" }, { status: 400 });
      }
      nextStatus = "خرج للتوصيل";
    } else if (action === "delivered") {
      if (order.status !== "خرج للتوصيل") {
        return Response.json({ ok: false, message: "المندوب لسه ما خرجش بالطلب" }, { status: 400 });
      }
      nextStatus = "تم التوصيل";
    } else {
      if (order.status === "ملغي" || order.status === "تم التوصيل") {
        return Response.json({ ok: false, message: "مفيش معنى نلغي الطلب ده" }, { status: 400 });
      }
      nextStatus = "ملغي";
    }

    await db
      .update(orders)
      .set({
        status: nextStatus,
        ...(action === "confirm-payment" ? { paidAt: new Date() } : {}),
      })
      .where(eq(orders.id, id));

    // إشعار العميل بتغيير الحالة
    const statusMessages: Record<string, string> = {
      "قيد التجهيز": "فريق قناوي بيجهز طلبك دلوقتي",
      "خرج للتوصيل": "المندوب خرج بطلبك في الطريق",
      "تم التوصيل": "تم توصيل طلبك — استمتع 🎉",
      "ملغي": "نأسف، طلبك اتلغي",
    };
    const msg = statusMessages[nextStatus];
    if (msg) void notifyOrderStatus({ ...order, status: nextStatus, items: [] }, msg);

    return Response.json({ ok: true, status: nextStatus });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ — جرب تاني" }, { status: 500 });
  }
}
