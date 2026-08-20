import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { DELIVERY_FEES, deliveryFeeFor } from "@/lib/format";

export const dynamic = "force-dynamic";

type IncomingItem = { id: number; qty: number };

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customer = body.customer ?? {};
    const paymentMethod = String(body.paymentMethod ?? "cash");
    const items: IncomingItem[] = Array.isArray(body.items) ? body.items : [];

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
    if (!["cash", "card", "wallet"].includes(paymentMethod)) return Response.json({ ok: false, message: "طريقة دفع غير صحيحة" }, { status: 400 });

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

    const delivery = deliveryFeeFor(city, subtotal);
    const total = subtotal + delivery;
    const orderNumber = `QM-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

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
        subtotalCents: subtotal,
        deliveryCents: delivery,
        totalCents: total,
      })
      .returning();

    await db.insert(orderItems).values(orderLines.map((l) => ({ ...l, orderId: order.id })));

    return Response.json({ ok: true, orderNumber });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ في السيرفر — جرب تاني" }, { status: 500 });
  }
}
