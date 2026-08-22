"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Leaf, Menu, Phone, Search, ShoppingBasket, X } from "lucide-react";
import { CartButton } from "@/components/cart";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "كل المنتجات" },
  { href: "/products?sale=1", label: "عروض الأسبوع", icon: Flame },
  { href: "/#story", label: "قصتنا" },
  { href: "/#contact", label: "تواصل معنا" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false); // eslint-disable-line react-hooks/set-state-in-effect -- إغلاق القائمة عند التنقل
  }, [pathname]);

  return (
    <>
      {/* announcement bar */}
      <div className="bg-forest-deep text-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-[12px] font-medium sm:text-[13px]">
          <Leaf className="size-3.5 text-saffron" />
          <span>توصيل مجاني للطلبات فوق 1000 ج.م — خيرات بلدك توصل لحد بابك</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-[70] transition-all duration-300 ${
          scrolled
            ? "bg-cream/85 shadow-[0_8px_30px_-12px_rgb(27_26_21/0.18)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          {/* logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="grid size-11 place-items-center rounded-2xl bg-forest text-saffron shadow-[0_6px_16px_-6px_rgb(29_77_56/0.6)] transition-transform duration-300 group-hover:rotate-6">
              <ShoppingBasket className="size-6" strokeWidth={1.9} />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl font-extrabold tracking-tight text-forest-deep">
                قناوي <span className="text-clay">ماركت</span>
              </span>
              <span className="mt-1 block text-[10px] font-medium tracking-wide text-ink/45">
                بقالة طازجة كل يوم
              </span>
            </span>
          </Link>

          {/* desktop nav */}
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href.startsWith("/products")
                    ? pathname === "/products"
                    : false;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  data-active={isActive && !item.href.includes("sale")}
                  className={`link-sweep flex items-center gap-1.5 text-[15px] font-semibold transition-colors ${
                    item.href.includes("sale")
                      ? "text-clay hover:text-clay/80"
                      : "text-ink/75 hover:text-forest"
                  }`}
                >
                  {item.icon && <item.icon className="size-4" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="tel:19777"
              className="hidden items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2.5 text-sm font-bold text-forest transition hover:border-forest md:flex"
            >
              <Phone className="size-4" />
              <span dir="ltr">19777</span>
            </a>
            <Link
              href="/search"
              aria-label="البحث في المنتجات"
              className="hidden size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink transition hover:border-forest hover:text-forest sm:grid"
            >
              <Search className="size-5" strokeWidth={1.8} />
            </Link>
            <CartButton />
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="القائمة"
              className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white transition hover:border-forest lg:hidden"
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
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-ink/8 bg-cream/95 backdrop-blur-xl lg:hidden"
            >
              <div className="space-y-1 px-5 py-4">
                {NAV.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-2 rounded-xl px-4 py-3 text-[15px] font-semibold transition ${
                      item.href.includes("sale")
                        ? "text-clay"
                        : "text-ink/80 hover:bg-white hover:text-forest"
                    }`}
                  >
                    {item.icon && <item.icon className="size-4" />}
                    {item.label}
                  </Link>
                ))}
                <a
                  href="tel:19777"
                  className="flex items-center gap-2 rounded-xl bg-forest px-4 py-3 text-[15px] font-bold text-white"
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
