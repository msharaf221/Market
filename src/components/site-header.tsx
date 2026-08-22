"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Flame,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { CartButton } from "@/components/cart";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المنتجات" },
  { href: "/products?sale=1", label: "العروض", icon: Flame },
  { href: "/track", label: "تتبع الطلب" },
  { href: "/#story", label: "عنّا" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false); // eslint-disable-line react-hooks/set-state-in-effect -- إغلاق القائمة عند التنقل
  }, [pathname]);

  // hide store chrome on admin/login
  if (pathname?.startsWith("/admin") || pathname === "/login") return null;

  return (
    <>
      {/* announcement bar */}
      <div className="relative overflow-hidden border-b border-white/5 bg-surface text-[12px] text-espresso">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-forest/15 via-transparent to-sky/10"
        />
        <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 sm:text-[13px]">
          <Sparkles className="size-3.5 text-saffron" />
          <span>
            توصيل مجاني فوق{" "}
            <b className="text-ink">1000 ج.م</b> — توصيل خلال ساعتين داخل القاهرة
            والجيزة
          </span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-[70] transition-all duration-300 ${
          scrolled
            ? "border-b border-white/8 bg-cream/80 shadow-[0_12px_40px_-20px_rgb(0_0_0/0.7)] backdrop-blur-2xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-3.5">
          {/* logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="relative grid size-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-forest to-forest-deep text-[#04140e] shadow-[0_8px_24px_-8px_rgb(16_185_129/0.7)] transition-transform duration-300 group-hover:scale-105">
              <ShoppingBag className="size-5" strokeWidth={2.1} />
              <span className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                قناوي{" "}
                <span className="bg-gradient-to-l from-forest to-saffron bg-clip-text text-transparent">
                  ماركت
                </span>
              </span>
              <span className="mt-1 hidden text-[10px] font-medium tracking-wide text-muted sm:block">
                Fresh · Fast · Online
              </span>
            </span>
          </Link>

          {/* desktop nav */}
          <nav className="hidden items-center gap-1 rounded-full border border-white/8 bg-surface/[0.03] p-1 lg:flex">
            {NAV.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href.startsWith("/products") && !item.href.includes("sale")
                    ? pathname === "/products"
                    : item.href === "/track"
                      ? pathname === "/track"
                      : false;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-semibold transition-all ${
                    isActive
                      ? "bg-white/[0.06] text-ink shadow-sm"
                      : item.href.includes("sale")
                        ? "text-clay hover:bg-clay/10"
                        : "text-espresso hover:brightness-110/5 hover:text-ink"
                  }`}
                >
                  {item.icon && <item.icon className="size-3.5" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="tel:19777"
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-surface/[0.04] px-3.5 py-2 text-sm font-bold text-ink transition hover:border-forest/40 hover:bg-forest/10 md:flex"
            >
              <Phone className="size-3.5 text-forest" />
              <span dir="ltr">19777</span>
            </a>
            <Link
              href="/search"
              aria-label="البحث في المنتجات"
              className="hidden size-10 place-items-center rounded-full border border-white/10 bg-surface/[0.04] text-espresso transition hover:border-forest/40 hover:text-forest sm:grid"
            >
              <Search className="size-4.5" strokeWidth={1.9} />
            </Link>
            <CartButton />
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="القائمة"
              className="grid size-10 place-items-center rounded-full border border-white/10 bg-surface/[0.04] text-ink transition hover:border-forest/40 lg:hidden"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-white/8 bg-surface/95 backdrop-blur-xl lg:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {NAV.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-2 rounded-xl px-4 py-3 text-[15px] font-semibold transition ${
                      item.href.includes("sale")
                        ? "text-clay"
                        : "text-espresso hover:brightness-110/5 hover:text-ink"
                    }`}
                  >
                    {item.icon && <item.icon className="size-4" />}
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/search"
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-[15px] font-semibold text-espresso hover:brightness-110/5 hover:text-ink"
                >
                  <Search className="size-4" />
                  بحث
                </Link>
                <a
                  href="tel:19777"
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-forest to-forest-deep px-4 py-3 text-[15px] font-bold text-[#04140e]"
                >
                  <Phone className="size-4" />
                  اطلب تليفونياً: <span dir="ltr">19777</span>
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
