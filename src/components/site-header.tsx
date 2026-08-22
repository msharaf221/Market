"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Flame,
  LayoutGrid,
  MapPin,
  PackageSearch,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { CartButton } from "@/components/cart";

const CATEGORY_NAV = [
  { slug: "fruits-vegetables", label: "خضروات وفاكهة" },
  { slug: "dairy-cheese", label: "ألبان وأجبان" },
  { slug: "bakery", label: "مخبوزات" },
  { slug: "meat-poultry", label: "لحوم ودواجن" },
  { slug: "pantry", label: "بقالة ومؤن" },
  { slug: "beverages", label: "مشروبات" },
  { slug: "sweets", label: "حلويات وسناكس" },
  { slug: "honey-dates", label: "عسل وتمور" },
];

function StoreSearch({ mobile = false }: { mobile?: boolean }) {
  return (
    <form
      action="/products"
      className={`${mobile ? "flex md:hidden" : "hidden max-w-2xl flex-1 md:flex"} items-center overflow-hidden rounded-xl border border-black/10 bg-surface-2 transition focus-within:border-forest focus-within:bg-white focus-within:ring-4 focus-within:ring-forest/8`}
    >
      <Search className="mr-4 size-4.5 shrink-0 text-muted" />
      <input
        name="q"
        type="search"
        aria-label="ابحث في المنتجات"
        placeholder="ابحث عن منتج..."
        className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-medium text-ink outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        className="m-1.5 rounded-lg bg-forest px-4 py-2 text-xs font-bold text-white transition hover:bg-forest-deep"
      >
        بحث
      </button>
    </form>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/admin") || pathname === "/login") return null;

  return (
    <>
      <div className="border-b border-forest-deep/10 bg-forest text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[11px] font-semibold sm:text-xs">
          <Truck className="size-3.5" />
          <span>توصيل مجاني للطلبات فوق 1000 ج.م</span>
          <span className="hidden opacity-60 sm:inline">•</span>
          <span className="hidden sm:inline">توصيل خلال ساعتين داخل القاهرة والجيزة</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-[70] border-b border-black/[0.08] bg-white/95 backdrop-blur-xl transition-shadow ${
          scrolled ? "shadow-[0_12px_34px_-24px_rgb(18_48_27/0.35)]" : ""
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-7">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="قناوي ماركت - الرئيسية">
            <span className="relative grid size-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-forest to-forest-deep text-white shadow-[0_8px_20px_-10px_rgb(23_122_62/0.7)] transition-transform group-hover:scale-105">
              <ShoppingBag className="size-5" strokeWidth={2.1} />
              <span className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent" />
            </span>
            <span className="whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
              قناوي <span className="text-forest">ماركت</span>
            </span>
          </Link>

          <StoreSearch />

          <div className="mr-auto flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/track"
              className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-espresso transition hover:bg-surface-2 hover:text-forest lg:flex"
            >
              <PackageSearch className="size-4.5" />
              تتبع طلبك
            </Link>
            <Link
              href="/track"
              aria-label="تتبع طلبك"
              className="grid size-10 place-items-center rounded-full border border-black/10 bg-white text-espresso transition hover:border-forest/40 hover:text-forest lg:hidden"
            >
              <PackageSearch className="size-4.5" />
            </Link>
            <CartButton className="bg-white" />
          </div>
        </div>

        <div className="px-4 pb-3 sm:px-6 md:hidden">
          <StoreSearch mobile />
        </div>

        <nav className="border-t border-black/[0.06]" aria-label="أقسام المتجر">
          <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6">
            <Link
              href="/products"
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-[12px] font-bold transition sm:text-[13px] ${
                pathname === "/products"
                  ? "border-forest text-forest"
                  : "border-transparent text-espresso hover:text-forest"
              }`}
            >
              <LayoutGrid className="size-3.5" />
              كل المنتجات
            </Link>
            <Link
              href="/products?sale=1"
              className="flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-3 py-3 text-[12px] font-bold text-clay transition hover:border-clay sm:text-[13px]"
            >
              <Flame className="size-3.5" />
              العروض
            </Link>
            {CATEGORY_NAV.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className="shrink-0 border-b-2 border-transparent px-3 py-3 text-[12px] font-semibold text-espresso transition hover:border-forest hover:text-forest sm:text-[13px]"
              >
                {category.label}
              </Link>
            ))}
            <Link
              href="/track"
              className="mr-auto hidden shrink-0 items-center gap-1.5 px-3 py-3 text-[12px] font-semibold text-muted transition hover:text-forest xl:flex"
            >
              <MapPin className="size-3.5" />
              القاهرة والجيزة
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}
