import { and, desc, eq, gte, ilike, isNotNull, lte, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, products, reviews } from "@/db/schema";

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
