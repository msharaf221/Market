"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Star, ClipboardList, BellRing } from "lucide-react";

const LINKS = [
  { href: "/admin", label: "الداشبورد", icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/orders", label: "الطلبات", icon: ClipboardList },
  { href: "/admin/reviews", label: "التقييمات", icon: Star },
  { href: "/admin/notifications", label: "الإشعارات", icon: BellRing },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="border-b border-black/[0.08] bg-sand/50">
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
        {LINKS.map((l) => {
          const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition ${
                active
                  ? "border-forest text-forest"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              <l.icon className="size-4" />
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
