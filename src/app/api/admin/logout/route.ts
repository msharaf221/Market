import { ADMIN_COOKIE } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** POST /api/admin/logout → مسح كوكي الجلسة */
export async function POST() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${ADMIN_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
    },
  });
}
