import { eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications, orderItems, orders } from "@/db/schema";
import { formatEGP, PAYMENT_METHODS } from "@/lib/format";

/**
 * محرك الإشعارات: إيميل (Resend — Live مع RESEND_API_KEY) + واتساب (رابط wa.me).
 * كل إشعار بيتسجل في جدول notifications (simulated في الوضع التجريبي) ويظهر في اللوحة.
 * فشل الإشعار ما يوقفش العملية الأصلية أبداً.
 */

type OrderWithItems = {
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  paymentMethod: string;
  couponCode: string | null;
  discountCents: number;
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
  status: string;
  items: { name: string; unit: string; qty: number; priceCents: number }[];
};

function cfg() {
  return {
    resendKey: process.env.RESEND_API_KEY ?? "",
    fromEmail: process.env.FROM_EMAIL ?? "Qanawi Market <onboarding@resend.dev>",
    adminWhatsapp: process.env.ADMIN_WHATSAPP ?? "",
    adminEmail: process.env.ADMIN_EMAIL ?? "",
    siteUrl: process.env.SITE_URL ?? "",
  };
}

/** 01012345678 → 201012345678 */
function toIntlPhone(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("0")) d = "2" + d;
  return d;
}

export function waLink(phone: string, text: string): string {
  return `https://wa.me/${toIntlPhone(phone)}?text=${encodeURIComponent(text)}`;
}

function itemsText(o: OrderWithItems): string {
  return o.items.map((i) => `• ${i.name} ×${i.qty} (${i.unit}) — ${formatEGP(i.priceCents * i.qty)}`).join("\n");
}

function orderText(o: OrderWithItems): string {
  return [
    "🧺 قناوي ماركت — طلب جديد",
    `رقم الطلب: ${o.orderNumber}`,
    `العميل: ${o.customerName} (${o.phone})`,
    `العنوان: ${o.city} — ${o.address}`,
    `الدفع: ${PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}`,
    "",
    itemsText(o),
    "",
    `المجموع: ${formatEGP(o.subtotalCents)}`,
    o.discountCents > 0 && o.couponCode ? `خصم ${o.couponCode}: -${formatEGP(o.discountCents)}` : null,
    `التوصيل: ${o.deliveryCents === 0 ? "مجاني" : formatEGP(o.deliveryCents)}`,
    `الإجمالي: ${formatEGP(o.totalCents)}`,
    o.status ? `الحالة: ${o.status}` : null,
  ]
    .filter((l) => l !== null && l !== undefined)
    .join("\n");
}

function orderHtml(o: OrderWithItems): string {
  const rows = o.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ead8">${i.name} ×${i.qty} <span style="color:#8a857a">(${i.unit})</span></td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ead8;text-align:left;font-weight:700">${formatEGP(i.priceCents * i.qty)}</td>
      </tr>`
    )
    .join("");
  return `
  <div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;direction:rtl;background:#faf6ec;padding:24px">
    <div style="background:#11301f;border-radius:16px;padding:20px 24px;color:#fff">
      <h1 style="margin:0;font-size:20px">🧺 قناوي ماركت</h1>
      <p style="margin:6px 0 0;color:#e0a52e;font-weight:700">رقم الطلب: ${o.orderNumber}</p>
    </div>
    <div style="background:#fff;border-radius:16px;margin-top:16px;padding:20px 24px">
      <p style="margin:0 0 8px;color:#57534e">${o.customerName}، طلبك اتسجل وحالته: <b style="color:#1d4d38">${o.status}</b></p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rows}
        <tr><td style="padding:10px 12px;color:#57534e">المجموع</td><td style="padding:10px 12px;text-align:left">${formatEGP(o.subtotalCents)}</td></tr>
        ${o.discountCents > 0 ? `<tr><td style="padding:4px 12px;color:#1d4d38;font-weight:700">خصم ${o.couponCode}</td><td style="padding:4px 12px;text-align:left;color:#1d4d38;font-weight:700">-${formatEGP(o.discountCents)}</td></tr>` : ""}
        <tr><td style="padding:4px 12px;color:#57534e">التوصيل</td><td style="padding:4px 12px;text-align:left">${o.deliveryCents === 0 ? "مجاني" : formatEGP(o.deliveryCents)}</td></tr>
        <tr><td style="padding:10px 12px;font-weight:800;font-size:16px">الإجمالي</td><td style="padding:10px 12px;text-align:left;font-weight:800;font-size:16px;color:#1d4d38">${formatEGP(o.totalCents)}</td></tr>
      </table>
      <p style="margin:16px 0 0;color:#57534e;font-size:13px">
        📍 ${o.city} — ${o.address}<br/>
        💳 الدفع: ${PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}
      </p>
    </div>
    <p style="margin:16px 0 0;font-size:12px;color:#8a857a">خيرات بلدك… أصيلة زي ما هي 🌿</p>
  </div>`;
}

async function recordEmail(to: string, subject: string, html: string, orderNumber: string, mode: "sent" | "simulated" | "failed") {
  await db.insert(notifications).values({
    type: "order_email",
    channel: "email",
    recipient: to,
    subject,
    body: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 400),
    orderNumber,
    status: mode,
  });
}

async function recordWhatsapp(phone: string, subject: string, text: string, orderNumber: string, link: string) {
  await db.insert(notifications).values({
    type: "order_whatsapp",
    channel: "whatsapp",
    recipient: phone,
    subject,
    body: text.slice(0, 400),
    waLink: link,
    orderNumber,
    status: "simulated", // روابط wa.me: الادمن هو اللي بيفتحها
  });
}

async function sendEmail(to: string, subject: string, html: string, orderNumber: string): Promise<void> {
  const c = cfg();
  if (!c.resendKey) {
    await recordEmail(to, subject, html, orderNumber, "simulated");
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${c.resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: c.fromEmail, to: [to], subject, html }),
    });
    if (!res.ok) throw new Error(`resend ${res.status}: ${await res.text()}`);
    await recordEmail(to, subject, html, orderNumber, "sent");
  } catch (e) {
    console.error("[notify] email failed:", e);
    await recordEmail(to, subject, html, orderNumber, "failed");
  }
}

/** إشعار جديد طلب — للعميل (إيميل) وللأدمن (واتساب + إيميل) */
export async function notifyOrderCreated(o: OrderWithItems): Promise<void> {
  const c = cfg();
  try {
    if (o.email) {
      await sendEmail(
        o.email,
        `استلام طلبك ${o.orderNumber} — قناوي ماركت`,
        orderHtml(o),
        o.orderNumber
      );
    }
    if (c.adminWhatsapp) {
      await recordWhatsapp(c.adminWhatsapp, "طلب جديد", orderText(o), o.orderNumber, waLink(c.adminWhatsapp, orderText(o)));
    }
    if (c.adminEmail) {
      await sendEmail(c.adminEmail, `طلب جديد ${o.orderNumber} — ${o.customerName}`, orderHtml(o), o.orderNumber);
    }
  } catch (e) {
    console.error("[notify] order_created failed:", e);
  }
}

/** إشعار تأكيد الدفع */
export async function notifyPaymentConfirmed(o: OrderWithItems): Promise<void> {
  const c = cfg();
  try {
    const text = `💳 تم الدفع بنجاح\nطلبك ${o.orderNumber} اتسدد بـ ${PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}\nالإجمالي: ${formatEGP(o.totalCents)}\nطلبنا بدأ يجهز طلبك دلوقتي 🌿`;
    if (o.email) {
      await sendEmail(o.email, `تم الدفع — طلبك ${o.orderNumber}`, orderHtml(o), o.orderNumber);
    }
    if (c.adminWhatsapp) {
      await recordWhatsapp(c.adminWhatsapp, "تأكيد دفع", text, o.orderNumber, waLink(c.adminWhatsapp, text));
    }
  } catch (e) {
    console.error("[notify] payment failed:", e);
  }
}

/** إشعار تغيير حالة الطلب للعميل */
export async function notifyOrderStatus(o: OrderWithItems, message: string): Promise<void> {
  try {
    if (o.email) {
      const html = `
      <div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;background:#faf6ec;padding:24px">
        <div style="background:#fff;border-radius:16px;padding:24px">
          <h2 style="margin:0;color:#1d4d38">🚚 ${message}</h2>
          <p style="color:#57534e">طلبك <b>${o.orderNumber}</b> — الإجمالي ${formatEGP(o.totalCents)}.</p>
        </div>
      </div>`;
      await sendEmail(o.email, `${message} — ${o.orderNumber}`, html, o.orderNumber);
    }
  } catch (e) {
    console.error("[notify] status failed:", e);
  }
}

/** تحميل طلب بكل محتوياته للتعطيات الإشعارية */
export async function loadOrderNotify(orderNumber: string): Promise<OrderWithItems | null> {
  try {
    const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
    if (!order) return null;
    const items = await db
      .select({ name: orderItems.name, unit: orderItems.unit, qty: orderItems.qty, priceCents: orderItems.priceCents })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    return { ...order, items };
  } catch {
    return null;
  }
}
