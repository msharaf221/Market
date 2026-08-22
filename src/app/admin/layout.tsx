import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, ShoppingBasket } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutForm } from "@/components/admin/logout-form";
import { isAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata = { title: { default: "لوحة التحكم", template: "%s | لوحة قناوي" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdminSession();
  if (!authed) redirect("/login");

  return (
    <div className="min-h-screen bg-cream">
      {/* top bar */}
      <header className="bg-forest-deep text-cream">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-saffron text-forest-deep">
              <ShoppingBasket className="size-5.5" strokeWidth={1.9} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-lg font-extrabold">
                قناوي <span className="text-saffron">ماركت</span>
              </p>
              <p className="text-[11px] text-cream/55">لوحة التحكم</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-cream/20 px-4 py-2 text-[13px] font-bold text-cream/80 transition hover:border-saffron hover:text-saffron sm:flex"
            >
              <ExternalLink className="size-4" />
              عرض المتجر
            </Link>
            <LogoutForm />
          </div>
        </div>
      </header>

      <AdminNav />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
