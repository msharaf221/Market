import { validateCoupon } from "@/lib/data";

export const dynamic = "force-dynamic";

/**
 * GET /api/coupons?code=WELCOME10&subtotal=12345
 * تحقق من كود الخصم مقابل قيمة السلة الحالية.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code") ?? "";
  const subtotal = Number(url.searchParams.get("subtotal") ?? "0");

  if (!code.trim()) {
    return Response.json({ ok: false, message: "اكتب كود الخصم" }, { status: 400 });
  }
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    return Response.json({ ok: false, message: "قيمة السلة غير صحيحة" }, { status: 400 });
  }

  const result = await validateCoupon(code, subtotal);
  if (!result.ok) {
    return Response.json({ ok: false, message: result.message }, { status: 400 });
  }
  return Response.json({
    ok: true,
    code: result.code,
    discountCents: result.discountCents,
    description: result.description,
  });
}
