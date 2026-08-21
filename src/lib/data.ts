import { and, desc, eq, gte, ilike, isNotNull, isNull, lte, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, coupons, orderItems, orders, products, reviews } from "@/db/schema";

/* ---------- types ---------- */
export type ProductListItem = {
  id: number;
  slug: string;
  name: string;
  shortDesc: string;
  unit: string;
  origin: string;
  images: string[];
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  badge: string | null;
  isFeatured: boolean;
  categoryId: number;
  avgRating: number;
  reviewCount: number;
};

export type CategoryWithCount = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  image: string;
  productCount: number;
};

export type SortKey = "newest" | "popular" | "rating" | "price-asc" | "price-desc";

export type ProductFilters = {
  categorySlug?: string;
  q?: string;
  minPrice?: number; // in EGP
  maxPrice?: number; // in EGP
  sale?: boolean;
  inStock?: boolean;
  sort?: SortKey;
};

const productColumns = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  shortDesc: products.shortDesc,
  unit: products.unit,
  origin: products.origin,
  images: products.images,
  priceCents: products.priceCents,
  compareAtCents: products.compareAtCents,
  stock: products.stock,
  badge: products.badge,
  isFeatured: products.isFeatured,
  categoryId: products.categoryId,
};

const ratingAgg = sql<number>`coalesce(round(avg(${reviews.rating})::numeric, 1)::float, 0)`;
const countAgg = sql<number>`count(${reviews.id})::int`;

/* ---------- categories ---------- */
export async function getCategories(): Promise<CategoryWithCount[]> {
  try {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        tagline: categories.tagline,
        image: categories.image,
        productCount: sql<number>`count(${products.id})::int`,
      })
      .from(categories)
      .leftJoin(products, eq(products.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(categories.sortOrder);
    return rows;
  } catch {
    return [];
  }
}

export async function getCategoryBySlug(slug: string) {
  try {
    const [row] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

/* ---------- products ---------- */
export async function getProducts(filters: ProductFilters = {}): Promise<{
  items: ProductListItem[];
  total: number;
}> {
  try {
    const conditions = [];
    if (filters.categorySlug) {
      conditions.push(
        sql`${products.categoryId} = (select id from ${categories} where ${categories.slug} = ${filters.categorySlug})`
      );
    }
    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(ilike(products.name, pattern), ilike(products.shortDesc, pattern))
      );
    }
    if (typeof filters.minPrice === "number")
      conditions.push(gte(products.priceCents, Math.round(filters.minPrice * 100)));
    if (typeof filters.maxPrice === "number")
      conditions.push(lte(products.priceCents, Math.round(filters.maxPrice * 100)));
    if (filters.sale) conditions.push(isNotNull(products.compareAtCents));
    if (filters.inStock) conditions.push(gte(products.stock, 1));

    const where = conditions.length ? and(...conditions) : undefined;

    const sort = filters.sort ?? "newest";
    const orderBy =
      sort === "price-asc"
        ? [sql`${products.priceCents} asc`]
        : sort === "price-desc"
          ? [sql`${products.priceCents} desc`]
          : sort === "popular"
            ? [sql`count(${reviews.id}) desc`, sql`${products.id} asc`]
            : sort === "rating"
              ? [sql`coalesce(avg(${reviews.rating}), 0) desc`, sql`count(${reviews.id}) desc`]
              : [desc(products.createdAt), desc(products.id)];

    const items = await db
      .select({ ...productColumns, avgRating: ratingAgg, reviewCount: countAgg })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id))
      .where(where)
      .groupBy(products.id)
      .orderBy(...orderBy);

    return { items, total: items.length };
  } catch {
    return { items: [], total: 0 };
  }
}

export async function getFeaturedProducts(limit = 8): Promise<ProductListItem[]> {
  try {
    return await db
      .select({ ...productColumns, avgRating: ratingAgg, reviewCount: countAgg })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id))
      .where(eq(products.isFeatured, true))
      .groupBy(products.id)
      .orderBy(sql`count(${reviews.id}) desc`)
      .limit(limit);
  } catch {
    return [];
  }
}

export async function getSaleProducts(limit = 4): Promise<ProductListItem[]> {
  try {
    return await db
      .select({ ...productColumns, avgRating: ratingAgg, reviewCount: countAgg })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id))
      .where(isNotNull(products.compareAtCents))
      .groupBy(products.id)
      .orderBy(sql`(${products.compareAtCents} - ${products.priceCents}) desc`)
      .limit(limit);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const [row] = await db
      .select({
        ...productColumns,
        description: products.description,
        createdAt: products.createdAt,
        avgRating: ratingAgg,
        reviewCount: countAgg,
      })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id))
      .where(eq(products.slug, slug))
      .groupBy(products.id)
      .limit(1);
    if (!row) return null;
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, row.categoryId))
      .limit(1);
    return { ...row, category: category ?? null };
  } catch {
    return null;
  }
}

export async function getRelatedProducts(
  categoryId: number,
  excludeId: number,
  limit = 4
): Promise<ProductListItem[]> {
  try {
    return await db
      .select({ ...productColumns, avgRating: ratingAgg, reviewCount: countAgg })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id))
      .where(and(eq(products.categoryId, categoryId), ne(products.id, excludeId)))
      .groupBy(products.id)
      .orderBy(sql`count(${reviews.id}) desc`)
      .limit(limit);
  } catch {
    return [];
  }
}

/* ---------- reviews ---------- */
export type ReviewRow = {
  id: number;
  author: string;
  rating: number;
  comment: string;
  createdAt: Date;
};

export async function getReviews(productId: number): Promise<ReviewRow[]> {
  try {
    return await db
      .select({
        id: reviews.id,
        author: reviews.author,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt))
      .limit(30);
  } catch {
    return [];
  }
}

export async function getLatestTopReviews(limit = 6) {
  try {
    return await db
      .select({
        id: reviews.id,
        author: reviews.author,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        productName: products.name,
        productSlug: products.slug,
      })
      .from(reviews)
      .innerJoin(products, eq(products.id, reviews.productId))
      .where(gte(reviews.rating, 4))
      .orderBy(desc(reviews.createdAt))
      .limit(limit);
  } catch {
    return [];
  }
}

/* ---------- orders ---------- */
export async function getOrderByNumber(orderNumber: string) {
  try {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);
    if (!order) return null;
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    return { ...order, items };
  } catch {
    return null;
  }
}

/* ---------- order tracking ---------- */
export type TrackedOrder = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: string;
  couponCode: string | null;
  discountCents: number;
  fawryRef: string | null;
  walletCode: string | null;
  receiptId: string | null;
  paidAt: Date | null;
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
  status: string;
  createdAt: Date;
  items: {
    id: number;
    name: string;
    unit: string;
    image: string;
    priceCents: number;
    qty: number;
  }[];
};

export type TrackQueryResult = {
  kind: "idle" | "invalid" | "order" | "orders";
  q: string;
  order: TrackedOrder | null;
  orders: TrackedOrder[];
};

async function loadOrderFull(order: typeof orders.$inferSelect): Promise<TrackedOrder> {
  const items = await db
    .select({
      id: orderItems.id,
      name: orderItems.name,
      unit: orderItems.unit,
      image: orderItems.image,
      priceCents: orderItems.priceCents,
      qty: orderItems.qty,
    })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  return { ...order, items };
}

/**
 * بحث عن طلبات: برقم الطلب (QM-…) أو رقم موبايل.
 * يرجع أحدث طلب لو الرقم يطابق طلب واحد، وكل الطلبات لو بحث بالموبايل.
 */
export async function trackOrders(qRaw: string): Promise<TrackQueryResult> {
  const q = qRaw.trim();
  if (!q) return { kind: "idle", q, order: null, orders: [] };
  try {
    const isOrderNumber = /^qm[-\s]?\d{6,}$/i.test(q);
    const isPhone = /^01\d{9}$/.test(q.replace(/[\s-]/g, ""));
    if (!isOrderNumber && !isPhone) return { kind: "invalid", q, order: null, orders: [] };

    let rows: typeof orders.$inferSelect[] = [];
    if (isOrderNumber) {
      const clean = "QM-" + q.replace(/[^0-9]/g, "");
      rows = await db.select().from(orders).where(eq(orders.orderNumber, clean)).limit(1);
    } else {
      const phone = q.replace(/[\s-]/g, "");
      rows = await db
        .select()
        .from(orders)
        .where(eq(orders.phone, phone))
        .orderBy(desc(orders.createdAt))
        .limit(20);
    }
    if (rows.length === 0) return { kind: "orders", q, order: null, orders: [] };

    const full = await Promise.all(rows.map(loadOrderFull));
    if (isOrderNumber) return { kind: "order", q, order: full[0], orders: full };
    return { kind: "orders", q, order: full[0], orders: full };
  } catch {
    return { kind: "invalid", q, order: null, orders: [] };
  }
}

/* ---------- coupons ---------- */
export type CouponCheck =
  | { ok: true; code: string; discountCents: number; description: string }
  | { ok: false; message: string };

export async function validateCoupon(
  codeRaw: string,
  subtotalCents: number
): Promise<CouponCheck> {
  const code = codeRaw.trim().toUpperCase();
  if (!code) return { ok: false, message: "اكتب الكود الأول" };
  try {
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, code))
      .limit(1);
    if (!coupon || !coupon.isActive) {
      return { ok: false, message: "الكود ده مش موجود — راجعه من جديد" };
    }
    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      return { ok: false, message: "الكود ده خلص تاريخه" };
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return { ok: false, message: "الكود ده وصل حد الاستخدما الأقصى" };
    }
    if (subtotalCents < coupon.minOrderCents) {
      const min = Math.round(coupon.minOrderCents / 100);
      return { ok: false, message: `الكود شغال للطلبات فوق ${min} ج.م فقط` };
    }
    const discountCents =
      coupon.discountType === "percent"
        ? Math.round((subtotalCents * coupon.discountValue) / 100)
        : Math.min(coupon.discountValue, subtotalCents);
    if (discountCents <= 0) {
      return { ok: false, message: "الخصم صفر على قيمة طلبك الحالية" };
    }
    return { ok: true, code, discountCents, description: coupon.description };
  } catch {
    return { ok: false, message: "حصل خطأ — جرب تاني" };
  }
}

export async function recordCouponUse(code: string): Promise<void> {
  try {
    await db
      .update(coupons)
      .set({ usedCount: sql`${coupons.usedCount} + 1` })
      .where(eq(coupons.code, code));
  } catch {
    /* غير حرج — عداد الاستخدام بس */
  }
}

/** كودات نشطة للعرض كنصيحة في الكاشير */
export async function getSuggestedCoupons(limit = 2) {
  try {
    return await db
      .select({ code: coupons.code, description: coupons.description })
      .from(coupons)
      .where(and(eq(coupons.isActive, true), or(isNull(coupons.expiresAt), gte(coupons.expiresAt, new Date()))))
      .orderBy(coupons.id)
      .limit(limit);
  } catch {
    return [];
  }
}

/* ---------- stats ---------- */
export async function getStoreStats() {
  try {
    const [row] = await db
      .select({
        productCount: sql<number>`count(distinct ${products.id})::int`,
        reviewCount: sql<number>`count(${reviews.id})::int`,
        avgRating: sql<number>`coalesce(round(avg(${reviews.rating})::numeric, 1)::float, 5)`,
      })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id));
    return row;
  } catch {
    return { productCount: 0, reviewCount: 0, avgRating: 5 };
  }
}
