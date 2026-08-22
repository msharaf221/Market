import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, ShoppingBag } from "lucide-react";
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
      <header className="border-b border-black/[0.08] bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-forest to-forest-deep text-white">
              <ShoppingBag className="size-5" strokeWidth={2} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-lg font-extrabold text-ink">
                قناوي{" "}
                <span className="bg-gradient-to-l from-forest to-saffron bg-clip-text text-transparent">
                  ماركت
                </span>
              </p>
              <p className="text-[11px] text-muted">لوحة التحكم</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-black/10 px-4 py-2 text-[13px] font-bold text-espresso transition hover:border-forest/40 hover:text-forest sm:flex"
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
