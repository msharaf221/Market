import crypto from "crypto";
import { cookies } from "next/headers";

/**
 * مصادقة الأدمن: كلمة مرور من البيئة + كوكي httpOnly موقعة (HMAC).
 * من غير ADMIN_PASSWORD في .env → الوضع التجريبي بكلمة "admin123".
 */

export const ADMIN_COOKIE = "qanawi_admin";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 ساعة

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || "qanawi-dev-secret-change-me";
}

function password(): string {
  return process.env.ADMIN_PASSWORD || "admin123";
}

/** هل المشروع شغال بكلمة المرور التجريبية الافتراضية؟ */
export function isDemoAdminPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

export function verifyPassword(pw: string): boolean {
  if (!pw) return false;
  return pw === password();
}

function hmac(data: string): string {
  return crypto.createHmac("sha256", secret()).update(data).digest("base64url");
}

export function signToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(`admin.${exp}`).toString("base64url");
  return `${payload}.${hmac(payload)}`;
}

export function verifyToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = hmac(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const [role, expStr] = Buffer.from(payload, "base64url").toString("utf8").split(".");
    if (role !== "admin") return false;
    return Number(expStr) > Date.now();
  } catch {
    return false;
  }
}

/** للصفحات: هل الجلسة سارية؟ */
export async function isAdminSession(): Promise<boolean> {
  const jar = await cookies();
  return verifyToken(jar.get(ADMIN_COOKIE)?.value);
}

/** لروابط API: ترجع true لو سارية (وإلا الصفحة/الراوت لازم ترجع 401) */
export async function requireAdminSession(): Promise<boolean> {
  return isAdminSession();
}
