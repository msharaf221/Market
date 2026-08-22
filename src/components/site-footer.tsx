"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Clock,
  CreditCard,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";

function InstagramIcon({ className = "size-4.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "size-4.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function XIcon({ className = "size-4.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SHOP_LINKS = [
  { href: "/products?category=fruits-vegetables", label: "خضروات وفاكهة" },
  { href: "/products?category=dairy-cheese", label: "ألبان وأجبان" },
  { href: "/products?category=bakery", label: "مخبوزات طازجة" },
  { href: "/products?category=meat-poultry", label: "لحوم ودواجن" },
  { href: "/products?category=pantry", label: "بقالة ومؤن" },
  { href: "/products?category=beverages", label: "قهوة ومشروبات" },
];

const HELP_LINKS = [
  { href: "/track", label: "تتبع طلبك" },
  { href: "/search", label: "البحث" },
  { href: "/products?sale=1", label: "العروض" },
  { href: "/#story", label: "عن قناوي" },
  { href: "/#contact", label: "تواصل معنا" },
  { href: "/checkout", label: "إتمام الطلب" },
  { href: "/products", label: "كل المنتجات" },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/login") return null;

  return (
    <footer
      id="contact"
      className="relative mt-8 overflow-hidden border-t border-white/8 bg-elevated text-ink"
    >
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-forest/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-forest to-forest-deep text-[#04140e] shadow-[0_8px_24px_-8px_rgb(16_185_129/0.55)]">
                <ShoppingBag className="size-5" strokeWidth={2.1} />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight">
                قناوي{" "}
                <span className="bg-gradient-to-l from-forest to-saffron bg-clip-text text-transparent">
                  ماركت
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
              متجر بقالة أونلاين بتجربة حديثة: منتجات طازجة، أسعار واضحة، دفع
              آمن، وتوصيل سريع لباب بيتك.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {[InstagramIcon, FacebookIcon, XIcon].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="تابعنا"
                  className="grid size-10 place-items-center rounded-full border border-white/10 bg-surface/[0.03] text-espresso transition hover:border-forest/50 hover:text-forest"
                >
                  <Icon className="size-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* shop links */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold text-ink">الأقسام</h4>
            <ul className="mt-5 space-y-3">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted transition hover:text-forest"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* help links */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold text-ink">روابط سريعة</h4>
            <ul className="mt-5 space-y-3">
              {HELP_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted transition hover:text-forest"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div className="lg:col-span-4">
            <h4 className="text-sm font-bold text-ink">تواصل معنا</h4>
            <ul className="mt-5 space-y-4 text-sm text-muted">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4.5 shrink-0 text-forest" />
                <span>14 شارع التحرير، الدقي، الجيزة — القاهرة الكبرى</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4.5 shrink-0 text-forest" />
                <span>
                  الخط الساخن:{" "}
                  <b className="text-ink" dir="ltr">
                    19777
                  </b>{" "}
                  — والواتساب
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="size-4.5 shrink-0 text-forest" />
                <span>كل أيام الأسبوع من 7 صباحاً حتى 12 منتصف الليل</span>
              </li>
              <li className="flex items-center gap-3">
                <Truck className="size-4.5 shrink-0 text-forest" />
                <span>توصيل خلال ساعتين داخل القاهرة والجيزة</span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {[
                { icon: Wallet, label: "الدفع عند الاستلام" },
                { icon: CreditCard, label: "فيزا / ميزة" },
                { icon: Phone, label: "فودافون كاش" },
                { icon: Zap, label: "توصيل سريع" },
              ].map((b) => (
                <span
                  key={b.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-surface/[0.03] px-3 py-1.5 text-[11px] font-semibold text-espresso"
                >
                  <b.icon className="size-3.5 text-forest" /> {b.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/8 pt-6 sm:flex-row">
          <p className="text-xs text-muted">
            © 2026 قناوي ماركت — جميع الحقوق محفوظة.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <span className="inline-block size-1.5 rounded-full bg-forest shadow-[0_0_8px_rgb(16_185_129/0.8)]" />
            تجربة تسوق حديثة · صُنع في مصر
          </p>
        </div>
      </div>
    </footer>
  );
}
