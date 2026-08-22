import { ADMIN_COOKIE, signToken, verifyPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** POST /api/admin/login { password } → كوكي جلسة موقعة (httpOnly) */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const password = String(body.password ?? "");
    if (!verifyPassword(password)) {
      return Response.json({ ok: false, message: "كلمة المرور مش صحيحة — جرب تاني" }, { status: 401 });
    }
    const token = signToken();
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": `${ADMIN_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`,
      },
    });
  } catch {
    return Response.json({ ok: false, message: "طلب غير صالح" }, { status: 400 });
  }
}
