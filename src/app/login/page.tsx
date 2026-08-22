import { ShieldCheck, ShoppingBasket } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { isDemoAdminPassword } from "@/lib/admin-auth";

export const metadata = { title: "دخول الأدمن" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl border border-ink/8 bg-white p-8 shadow-[0_30px_80px_-30px_rgb(27_26_21/0.35)]">
          <div className="text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-forest text-saffron">
              <ShoppingBasket className="size-7" strokeWidth={1.9} />
            </span>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-deep">
              لوحة تحكم قناوي ماركت
            </h1>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-ink/50">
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
