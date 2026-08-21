import Link from "next/link";
import {
  Clock,
  CreditCard,
  Leaf,
  MapPin,
  Phone,
  ShoppingBasket,
  Truck,
  Wallet,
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
  { href: "/search", label: "البحث في المنتجات" },
  { href: "/products?sale=1", label: "عروض الأسبوع" },
  { href: "/#story", label: "قصتنا" },
  { href: "/#contact", label: "تواصل معنا" },
  { href: "/checkout", label: "إتمام الطلب" },
  { href: "/products", label: "كل المنتجات" },
];

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-forest-deep text-cream">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.18]" />
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-11 place-items-center rounded-2xl bg-saffron text-forest-deep">
                <ShoppingBasket className="size-6" strokeWidth={1.9} />
              </span>
              <span className="font-display text-2xl font-extrabold tracking-tight">
                قناوي <span className="text-saffron">ماركت</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-cream/65">
              من قلب السوق البلدي لباب بيتك. بنختار خيرات بلدنا حبة حبة كل صباح،
              ونوصلهالك طازة في نفس اليوم — لأن أهلك يستاهلوا الأفضل.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[InstagramIcon, FacebookIcon, XIcon].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="تابعنا"
                  className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-saffron hover:text-saffron"
                >
                  <Icon className="size-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* shop links */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-base font-bold text-saffron">الأقسام</h4>
            <ul className="mt-5 space-y-3">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-cream/65 transition hover:text-cream"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* help links */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-base font-bold text-saffron">روابط سريعة</h4>
            <ul className="mt-5 space-y-3">
              {HELP_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-cream/65 transition hover:text-cream"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div className="lg:col-span-4">
            <h4 className="font-display text-base font-bold text-saffron">تواصل معنا</h4>
            <ul className="mt-5 space-y-4 text-sm text-cream/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4.5 shrink-0 text-saffron" />
                <span>14 شارع التحرير، الدقي، الجيزة — القاهرة الكبرى</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4.5 shrink-0 text-saffron" />
                <span>
                  الخط الساخن:{" "}
                  <b className="text-cream" dir="ltr">
                    19777
                  </b>{" "}
                  — والواتساب
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="size-4.5 shrink-0 text-saffron" />
                <span>كل أيام الأسبوع من 7 صباحاً حتى 12 منتصف الليل</span>
              </li>
              <li className="flex items-center gap-3">
                <Truck className="size-4.5 shrink-0 text-saffron" />
                <span>توصيل خلال ساعتين داخل القاهرة والجيزة</span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5 text-[11px] font-semibold text-cream/70">
                <Wallet className="size-3.5 text-saffron" /> الدفع عند الاستلام
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5 text-[11px] font-semibold text-cream/70">
                <CreditCard className="size-3.5 text-saffron" /> فوري / أي ماكينة ATM
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5 text-[11px] font-semibold text-cream/70">
                <Phone className="size-3.5 text-saffron" /> فودافون كاش / أورانج ماني
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5 text-[11px] font-semibold text-cream/70">
                <Leaf className="size-3.5 text-saffron" /> طازج 100%
              </span>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-6 sm:flex-row">
          <p className="text-xs text-cream/45">
            © 2026 قناوي ماركت — جميع الحقوق محفوظة. صُنع بحب في مصر.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-cream/45">
            <Leaf className="size-3.5 text-saffron" />
            خيرات بلدك… أصيلة زي ما هي
          </p>
        </div>
      </div>
    </footer>
  );
}
