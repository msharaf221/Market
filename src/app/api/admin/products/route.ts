import { eq, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, products } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function unauthorized() {
  return Response.json({ ok: false, message: "مفيش صلاحية" }, { status: 401 });
}

export type ProductPayload = {
  name?: string;
  slug?: string;
  shortDesc?: string;
  description?: string;
  categoryId?: number;
  price?: number; // جنيه مصري
  compareAt?: number | null;
  unit?: string;
  origin?: string;
  stock?: number;
  badge?: string | null;
  isFeatured?: boolean;
  images?: string[] | string;
};

function parseImages(raw: string[] | string | undefined): string[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? raw.split(/[\n,]+/)
      : [];
  return list
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\/\S+$/i.test(s));
}

function cleanSlug(raw: string | undefined): string {
  const s = (raw ?? "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  return s;
}

function validate(p: ProductPayload, { requireAll = true }: { requireAll?: boolean } = {}) {
  const errors: string[] = [];
  const name = String(p.name ?? "").trim();
  const price = Number(p.price);
  const categoryId = Number(p.categoryId);
  const stock = Number(p.stock ?? 0);
  const images = parseImages(p.images);

  if (requireAll) {
    if (name.length < 3) errors.push("اسم المنتج لازم يكون 3 حروف على الأقل");
    if (!Number.isInteger(categoryId) || categoryId <= 0) errors.push("اختار الفئة");
    if (!Number.isFinite(price) || price <= 0) errors.push("السعر لازم يكون رقم أكبر من صفر");
    if (!Number.isInteger(stock) || stock < 0) errors.push("المخزون رقم صحيح 0 أو أكثر");
    if (images.length === 0) errors.push("ضع رابط صورة واحدة على الأقل (https://…)");
  }
  const compareAt = p.compareAt ? Number(p.compareAt) : null;
  if (compareAt !== null && (!Number.isFinite(compareAt) || compareAt <= 0)) {
    errors.push("سعر المقارنة لازم يكون رقم صحيح");
  }
  if (compareAt && Number.isFinite(price) && compareAt <= price) {
    errors.push("سعر المقارنة لازم يكون أعلى من السعر الحالي");
  }
  return { errors, name, price, categoryId, stock, images, compareAt };
}

/** POST — منتج جديد */
export async function POST(req: Request) {
  if (!(await requireAdminSession())) return unauthorized();
  try {
    const body: ProductPayload = await req.json();
    const v = validate(body);
    if (v.errors.length) return Response.json({ ok: false, message: v.errors.join(" • ") }, { status: 400 });

    const [cat] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, v.categoryId)).limit(1);
    if (!cat) return Response.json({ ok: false, message: "الفئة مش موجودة" }, { status: 400 });

    let slug = cleanSlug(body.slug);
    if (!slug) slug = `prod-${Date.now().toString(36)}`;
    const [dup] = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
    if (dup) return Response.json({ ok: false, message: "اسم الرابط (slug) متستخدم — اختار تاني" }, { status: 400 });

    const [row] = await db
      .insert(products)
      .values({
        slug,
        name: v.name,
        shortDesc: String(body.shortDesc ?? "").trim(),
        description: String(body.description ?? "").trim(),
        categoryId: v.categoryId,
        images: v.images,
        priceCents: Math.round(v.price * 100),
        compareAtCents: v.compareAt ? Math.round(v.compareAt * 100) : null,
        unit: String(body.unit ?? "قطعة").trim() || "قطعة",
        origin: String(body.origin ?? "محلي").trim() || "محلي",
        stock: v.stock,
        badge: String(body.badge ?? "").trim() || null,
        isFeatured: Boolean(body.isFeatured),
      })
      .returning();

    return Response.json({ ok: true, id: row.id, slug: row.slug });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ — جرب تاني" }, { status: 500 });
  }
}

/** PUT — تعديل منتج */
export async function PUT(req: Request) {
  if (!(await requireAdminSession())) return unauthorized();
  try {
    const body: ProductPayload & { id?: number } = await req.json();
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) return Response.json({ ok: false, message: "المش موجد مش صحيح" }, { status: 400 });

    const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    if (!existing) return Response.json({ ok: false, message: "المنتج مش موجود" }, { status: 404 });

    const merged: ProductPayload = {
      name: body.name ?? existing.name,
      slug: body.slug !== undefined ? body.slug : existing.slug,
      shortDesc: body.shortDesc !== undefined ? body.shortDesc : existing.shortDesc,
      description: body.description !== undefined ? body.description : existing.description,
      categoryId: body.categoryId ? Number(body.categoryId) : existing.categoryId,
      price: body.price !== undefined && body.price !== null ? Number(body.price) : existing.priceCents / 100,
      compareAt: body.compareAt !== undefined ? (body.compareAt ? Number(body.compareAt) : null) : existing.compareAtCents ? existing.compareAtCents / 100 : null,
      unit: body.unit !== undefined ? body.unit : existing.unit,
      origin: body.origin !== undefined ? body.origin : existing.origin,
      stock: body.stock !== undefined ? Number(body.stock) : existing.stock,
      badge: body.badge !== undefined ? (String(body.badge).trim() || null) : existing.badge,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
      images: body.images !== undefined ? body.images : existing.images,
    };

    const v = validate(merged);
    if (v.errors.length) return Response.json({ ok: false, message: v.errors.join(" • ") }, { status: 400 });

    if (v.categoryId !== existing.categoryId) {
      const [cat] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, v.categoryId)).limit(1);
      if (!cat) return Response.json({ ok: false, message: "الفئة مش موجودة" }, { status: 400 });
    }

    const slug = cleanSlug(merged.slug) || existing.slug;
    if (slug !== existing.slug) {
      const [dup] = await db
        .select({ id: products.id })
        .from(products)
        .where(or(eq(products.slug, slug), eq(products.slug, existing.slug)))
        .limit(1);
      if (dup && dup.id !== id) {
        return Response.json({ ok: false, message: "اسم الرابط (slug) متستخدم — اختار تاني" }, { status: 400 });
      }
    }

    await db
      .update(products)
      .set({
        slug,
        name: v.name,
        shortDesc: String(merged.shortDesc ?? "").trim(),
        description: String(merged.description ?? "").trim(),
        categoryId: v.categoryId,
        images: v.images,
        priceCents: Math.round(v.price * 100),
        compareAtCents: v.compareAt ? Math.round(v.compareAt * 100) : null,
        unit: String(merged.unit ?? "قطعة").trim() || "قطعة",
        origin: String(merged.origin ?? "محلي").trim() || "محلي",
        stock: v.stock,
        badge: String(merged.badge ?? "").trim() || null,
        isFeatured: Boolean(merged.isFeatured),
      })
      .where(eq(products.id, id));

    return Response.json({ ok: true, id, slug });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ — جرب تاني" }, { status: 500 });
  }
}

/** DELETE — حذف منتج (نفرّغ productId في الطلبات القديمة عشان FK) */
export async function DELETE(req: Request) {
  if (!(await requireAdminSession())) return unauthorized();
  try {
    const body = await req.json();
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) return Response.json({ ok: false, message: "المش موجد مش صحيح" }, { status: 400 });

    const [existing] = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
    if (!existing) return Response.json({ ok: false, message: "المنتج مش موجود" }, { status: 404 });

    await db.update(orderItems).set({ productId: null }).where(eq(orderItems.productId, id));
    await db.delete(products).where(eq(products.id, id));

    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ — جرب تاني" }, { status: 500 });
  }
}
