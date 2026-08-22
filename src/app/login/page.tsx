import { ShieldCheck, ShoppingBag } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { isDemoAdminPassword } from "@/lib/admin-auth";

export const metadata = { title: "دخول الأدمن" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl border border-white/10 bg-surface p-8 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)]">
          <div className="text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-forest to-forest-deep text-[#04140e] shadow-[0_12px_32px_-10px_rgb(16_185_129/0.55)]">
              <ShoppingBag className="size-7" strokeWidth={2} />
            </span>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-ink">
              لوحة تحكم قناوي ماركت
            </h1>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-muted">
              <ShieldCheck className="size-4 text-forest" />
              منطقة خاصة — الدخول للمشرفين بس
            </p>
          </div>
          <div className="mt-7">
            <LoginForm demo={isDemoAdminPassword()} />
          </div>
        </div>
      </div>
    </div>
  );
}
