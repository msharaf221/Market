import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** POST /api/admin/reviews { id } → حذف تقييم */
export async function POST(req: Request) {
  if (!(await requireAdminSession())) {
    return Response.json({ ok: false, message: "مفيش صلاحية" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return Response.json({ ok: false, message: "التقييم مش موجود" }, { status: 400 });
    }
    const [row] = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.id, id)).limit(1);
    if (!row) return Response.json({ ok: false, message: "التقييم مش موجود" }, { status: 404 });
    await db.delete(reviews).where(eq(reviews.id, id));
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, message: "حصل خطأ — جرب تاني" }, { status: 500 });
  }
}
