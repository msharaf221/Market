import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reviews } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const productSlug = String(body.productSlug ?? "");
    const author = String(body.author ?? "").trim().slice(0, 40);
    const comment = String(body.comment ?? "").trim().slice(0, 280);
    const rating = Math.round(Number(body.rating));

    if (!Number.isInteger(productId) || productId <= 0) {
      return Response.json({ ok: false }, { status: 400 });
    }
    if (author.length < 2 || comment.length < 4) {
      return Response.json({ ok: false }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return Response.json({ ok: false }, { status: 400 });
    }

    await db.insert(reviews).values({ productId, author, comment, rating });

    if (productSlug) revalidatePath(`/products/${productSlug}`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
