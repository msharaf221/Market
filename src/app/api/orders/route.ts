import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { DELIVERY_FEES, deliveryFeeFor } from "@/lib/format";
import { recordCouponUse, validateCoupon } from "@/lib/data";
import { notifyOrderCreated } from "@/lib/notify";

export const dynamic = "force-dynamic";

type IncomingItem = { id: number; qty: number };

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customer = body.customer ?? {};
    const paymentMethod = String(body.paymentMethod ?? "cash");
    const items: IncomingItem[] = Array.isArray(body.items) ? body.items : [];
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : "";
    const walletCode = body.walletCode ? String(body.walletCode).trim() : "";

    const name = String(customer.name ?? "").trim();
    const phone = String(customer.phone ?? "").replace(/[\s-]/g, "");
    const email = String(customer.email ?? "").trim() || null;
    const city = String(customer.city ?? "");
    const address = String(customer.address ?? "").trim();
    const notes = String(customer.notes ?? "").trim() || null;

    if (name.length < 3) return Response.json({ ok: false, message: "اكتب الاسم بالكامل" }, { status: 400 });
    if (!/^01[0-9]{9}$/.test(phone)) return Response.json({ ok: false, message: "رقم الموبايل غير صحيح — مثال: 01012345678" }, { status: 400 });
    if (!(city in DELIVERY_FEES)) return Response.json({ ok: false, message: "اختار المدينة" }, { status: 400 });
    if (address.length < 10) return Response.json({ ok: false, message: "اكتب العنوان بالتفصيل" }, { status: 400 });
    if (!["cash", "fawry", "wallet", "card", "instapay"].includes(paymentMethod)) {
      return Response.json({ ok: false, message: "طريقة دفع غير صحيحة" }, { status: 400 });
    }
    if (paymentMethod === "wallet" && walletCode.length < 6) {
      return Response.json({ ok: false, message: "اكتب كود تحويل المحفظة (6 أرقام على الأقل)" }, { status: 400 });
    }

    const cleanItems = items
      .map((i) => ({ id: Number(i.id), qty: Math.floor(Number(i.qty)) }))
      .filter((i) => Number.isInteger(i.id) && i.id > 0 && i.qty > 0 && i.qty <= 50);

    if (cleanItems.length === 0) {
      return Response.json({ ok: false, message: "السلة فارغة" }, { status: 400 });
    }

    const ids = [...new Set(cleanItems.map((i) => i.id))];
    const dbProducts = await db.select().from(products).where(inArray(products.id, ids));

    if (dbProducts.length !== ids.length) {
      return Response.json({ ok: false, message: "بعض المنتجات لم تعد متاحة" }, { status: 400 });
    }

    const priceMap = new Map(dbProducts.map((p) => [p.id, p]));
    let subtotal = 0;
    const orderLines = cleanItems.map((i) => {
      const p = priceMap.get(i.id)!;
      subtotal += p.priceCents * i.qty;
      return {
        productId: p.id,
        name: p.name,
        unit: p.unit,
        image: p.images[0] ?? "",
        priceCents: p.priceCents,
        qty: i.qty,
      };
    });

    // كود الخصم — نتحقق منه تاني على السيرفر (مفيش ثقة في الأرقام الجاية من الواجهة)
    let discount = 0;
    if (couponCode) {
      const check = await validateCoupon(couponCode, subtotal);
      if (!check.ok) {
        return Response.json({ ok: false, message: check.message }, { status: 400 });
      }
      discount = check.discountCents;
    }

    const delivery = deliveryFeeFor(city, subtotal - discount);
    const total = Math.max(0, subtotal - discount) + delivery;
    const orderNumber = `QM-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
    const fawryRef =
      paymentMethod === "fawry"
        ? `F${Math.floor(1000000000 + Math.random() * 9000000000)}`
        : null;
    // الكاش بيتجهز على طول — الباقي (فوري/محفظة/كارت/انستا باي) لحد تأكيد الدفع
    const status = paymentMethod === "cash" ? "قيد التجهيز" : "بانتظار الدفع";

    const [order] = await db
      .insert(orders)
      .values({
        orderNumber,
        customerName: name,
        phone,
        email,
        city,
        address,
        notes,
        paymentMethod,
        couponCode: couponCode || null,
        discountCents: discount,
        fawryRef,
        walletCode: paymentMethod === "wallet" ? walletCode : null,
        subtotalCents: subtotal,
        deliveryCents: delivery,
        totalCents: total,
        status,
      })
      .returning();

    await db.insert(orderItems).values(orderLines.map((l) => ({ ...l, orderId: order.id })));

    if (discount > 0) await recordCouponUse(couponCode);

    // إشعارات (مش حرجة — فشلها ما يوقفش الطلب)
    void notifyOrderCreated({ ...order, items: orderLines });

    return Response.json({
      ok: true,
      orderNumber,
      payment: {
        method: paymentMethod,
        fawryRef,
        amountCents: total,
      },
    });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ في السيرفر — جرب تاني" }, { status: 500 });
  }
}
