"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  CreditCard,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

const SHOP_LINKS = [
  { href: "/products?category=fruits-vegetables", label: "خضروات وفاكهة" },
  { href: "/products?category=dairy-cheese", label: "ألبان وأجبان" },
  { href: "/products?category=bakery", label: "مخبوزات طازجة" },
  { href: "/products?category=meat-poultry", label: "لحوم ودواجن" },
  { href: "/products?category=pantry", label: "بقالة ومؤن" },
  { href: "/products?category=beverages", label: "قهوة ومشروبات" },
  { href: "/products?category=sweets", label: "حلويات وسناكس" },
  { href: "/products?category=honey-dates", label: "عسل وتمور" },
];

const QUICK_LINKS = [
  { href: "/products", label: "كل المنتجات" },
  { href: "/products?sale=1", label: "العروض والخصومات" },
  { href: "/search", label: "البحث" },
  { href: "/track", label: "تتبع طلبك" },
  { href: "/checkout", label: "إتمام الطلب" },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/login") return null;

  return (
    <footer id="contact" className="mt-12 border-t border-black/[0.08] bg-[#eef4ec] text-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-forest to-forest-deep text-white shadow-sm">
                <ShoppingBag className="size-5" strokeWidth={2.1} />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight">
                قناوي <span className="text-forest">ماركت</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-7 text-muted">
              كل احتياجات البيت في مكان واحد، بأقسام واضحة وتوصيل سريع لبابك.
            </p>
            <a
              href="tel:19777"
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm font-bold text-forest transition hover:border-forest/35"
            >
              <Phone className="size-4" />
              <span dir="ltr">19777</span>
            </a>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display text-sm font-extrabold text-ink">أقسام المتجر</h4>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-forest">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display text-sm font-extrabold text-ink">روابط سريعة</h4>
            <ul className="mt-5 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-forest">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="font-display text-sm font-extrabold text-ink">التوصيل والدفع</h4>
            <ul className="mt-5 space-y-3.5 text-sm text-muted">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4.5 shrink-0 text-forest" />
                <span>التوصيل متاح داخل القاهرة والجيزة</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="size-4.5 shrink-0 text-forest" />
                <span>يومياً من 7 صباحاً حتى 12 منتصف الليل</span>
              </li>
              <li className="flex items-center gap-3">
                <Truck className="size-4.5 shrink-0 text-forest" />
                <span>متوسط التوصيل خلال ساعتين</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[11px] font-bold text-espresso">
                <CreditCard className="size-3.5 text-forest" /> دفع آمن
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[11px] font-bold text-espresso">
                <ShieldCheck className="size-3.5 text-forest" /> استرجاع سهل
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-black/[0.08] pt-6 text-xs text-muted sm:flex-row">
          <p>© 2026 قناوي ماركت — جميع الحقوق محفوظة.</p>
          <p>الدفع عند الاستلام · فيزا · ميزة · انستا باي · فوري</p>
        </div>
      </div>
    </footer>
  );
}
