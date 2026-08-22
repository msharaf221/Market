import { asc, desc, eq, inArray, ilike, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, notifications, orderItems, orders, products, reviews } from "@/db/schema";

/* ---------- dashboard stats ---------- */
export async function getAdminStats() {
  try {
    const [o] = await db
      .select({
        total: sql<number>`count(${orders.id})::int`,
        pending: sql<number>`count(case when ${orders.status} = 'بانتظار الدفع' then 1 end)::int`,
        delivered: sql<number>`count(case when ${orders.status} = 'تم التوصيل' then 1 end)::int`,
        todayRevenue: sql<number>`coalesce(sum(case when ${orders.status} <> 'ملغي' and ${orders.createdAt} >= date_trunc('day', now()) then ${orders.totalCents} else 0 end), 0)::int`,
      })
      .from(orders);

    const [p] = await db
      .select({
        total: sql<number>`count(${products.id})::int`,
        lowStock: sql<number>`count(case when ${products.stock} > 0 and ${products.stock} < 5 then 1 end)::int`,
        outOfStock: sql<number>`count(case when ${products.stock} = 0 then 1 end)::int`,
      })
      .from(products);

    const [rv] = await db
      .select({ total: sql<number>`count(${reviews.id})::int` })
      .from(reviews);

    const recentOrders = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        phone: orders.phone,
        totalCents: orders.totalCents,
        status: orders.status,
        paymentMethod: orders.paymentMethod,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(6);

    const lowStock = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        stock: products.stock,
      })
      .from(products)
      .where(lt(products.stock, 5))
      .orderBy(asc(products.stock))
      .limit(6);

    return { orders: o, products: p, reviewsTotal: rv.total, recentOrders, lowStock };
  } catch {
    return {
      orders: { total: 0, pending: 0, delivered: 0, todayRevenue: 0 },
      products: { total: 0, lowStock: 0, outOfStock: 0 },
      reviewsTotal: 0,
      recentOrders: [],
      lowStock: [],
    };
  }
}

/* ---------- products ---------- */
export async function listAdminProducts(q?: string) {
  try {
    const where = q
      ? or(ilike(products.name, `%${q}%`), ilike(products.slug, `%${q}%`))
      : undefined;
    return await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        priceCents: products.priceCents,
        compareAtCents: products.compareAtCents,
        stock: products.stock,
        badge: products.badge,
        isFeatured: products.isFeatured,
        categoryId: products.categoryId,
        categoryName: categories.name,
        image: sql<string>`coalesce((${products.images})[1], '')`,
        createdAt: products.createdAt,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .where(where)
      .orderBy(desc(products.createdAt), desc(products.id));
  } catch {
    return [];
  }
}

export async function getProductFull(id: number) {
  try {
    const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getCategoriesPlain() {
  try {
    return await db
      .select({ id: categories.id, name: categories.name, slug: categories.slug })
      .from(categories)
      .orderBy(asc(categories.sortOrder));
  } catch {
    return [];
  }
}

/* ---------- orders ---------- */
export type OrderStatusFilter = "all" | "pending" | "preparing" | "out" | "delivered" | "cancelled";

export const ORDER_STATUS_FILTERS: Record<Exclude<OrderStatusFilter, "all">, string> = {
  pending: "بانتظار الدفع",
  preparing: "قيد التجهيز",
  out: "خرج للتوصيل",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

export async function listAdminOrders(filter: OrderStatusFilter = "all", limit = 40) {
  try {
    const where = filter !== "all" ? eq(orders.status, ORDER_STATUS_FILTERS[filter]) : undefined;
    const rows = await db
      .select()
      .from(orders)
      .where(where)
      .orderBy(desc(orders.createdAt), desc(orders.id))
      .limit(limit);

    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    const allItems = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, ids));
    const byOrder = new Map<number, (typeof allItems)[number][]>();
    for (const item of allItems) {
      const arr = byOrder.get(item.orderId) ?? [];
      arr.push(item);
      byOrder.set(item.orderId, arr);
    }
    return rows.map((r) => ({ ...r, items: byOrder.get(r.id) ?? [] }));
  } catch {
    return [];
  }
}

/* ---------- reviews ---------- */
export async function listAdminReviews(limit = 50) {
  try {
    return await db
      .select({
        id: reviews.id,
        author: reviews.author,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        productId: reviews.productId,
        productName: products.name,
        productSlug: products.slug,
        productImage: sql<string>`coalesce((${products.images})[1], '')`,
      })
      .from(reviews)
      .innerJoin(products, eq(products.id, reviews.productId))
      .orderBy(desc(reviews.createdAt))
      .limit(limit);
  } catch {
    return [];
  }
}

/* ---------- notifications ---------- */
export async function listAdminNotifications(limit = 60) {
  try {
    return await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt), desc(notifications.id))
      .limit(limit);
  } catch {
    return [];
  }
}

/** إجماليات سريعة للفلترز */
export async function getOrdersCountByStatus() {
  try {
    const rows = await db
      .select({ status: orders.status, count: sql<number>`count(${orders.id})::int` })
      .from(orders)
      .groupBy(orders.status);
    const map: Record<string, number> = { all: 0 };
    for (const r of rows) {
      map.all += r.count;
      const key = (Object.entries(ORDER_STATUS_FILTERS).find(([, v]) => v === r.status)?.[0]) ?? "other";
      map[key] = (map[key] ?? 0) + r.count;
    }
    return map;
  } catch {
    return { all: 0 };
  }
}
