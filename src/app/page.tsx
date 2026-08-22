import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgePercent,
  ChevronLeft,
  Clock3,
  CreditCard,
  Flame,
  LayoutGrid,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/motion";
import { getCategories, getProducts, getSaleProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

const SERVICES = [
  { icon: Truck, title: "توصيل سريع", text: "خلال ساعتين" },
  { icon: CreditCard, title: "دفع بالطريقة المناسبة", text: "كاش أو أونلاين" },
  { icon: ShieldCheck, title: "استرجاع سهل", text: "لو المنتج مش مناسب" },
  { icon: Clock3, title: "اطلب في أي وقت", text: "يومياً حتى منتصف الليل" },
];

export default async function HomePage() {
  const [categories, saleProducts, catalog] = await Promise.all([
    getCategories(),
    getSaleProducts(4),
    getProducts({ sort: "popular" }),
  ]);

  const categoryRows = categories
    .map((category) => ({
      category,
      products: catalog.items
        .filter((product) => product.categoryId === category.id)
        .slice(0, 4),
    }))
    .filter((row) => row.products.length > 0);

  return (
    <div>
      {/* Store intro — one direct shopping banner, no brand story. */}
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-5 sm:px-6 sm:pt-7">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-black/[0.07] bg-[#e8f3e5] shadow-soft">
            <div className="grid min-h-[380px] lg:grid-cols-[1.05fr_0.95fr]">
              <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-forest shadow-sm">
                  <LayoutGrid className="size-3.5" />
                  كل احتياجات البيت متقسمة وواضحة
                </span>
                <h1 className="max-w-xl font-display text-4xl font-extrabold leading-[1.25] text-ink sm:text-5xl lg:text-[3.45rem]">
                  اختار القسم،
                  <br />
                  <span className="text-forest">وهات طلب البيت كله</span>
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-7 text-espresso sm:text-base">
                  خضار، ألبان، بقالة، لحوم، مخبوزات ومشروبات — كل حاجة في قسمها وسعرها واضح.
                </p>

                <form
                  action="/products"
                  className="mt-7 flex max-w-xl items-center overflow-hidden rounded-2xl border border-black/10 bg-white p-1.5 shadow-[0_14px_35px_-20px_rgb(18_48_27/0.35)] focus-within:border-forest focus-within:ring-4 focus-within:ring-forest/10"
                >
                  <Search className="mr-3 size-5 shrink-0 text-muted" />
                  <input
                    name="q"
                    type="search"
                    aria-label="ابحث عن منتج"
                    placeholder="بتدور على إيه؟"
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted"
                  />
                  <button className="rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-deep" type="submit">
                    بحث
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link href="/products" className="btn-primary px-6 py-3 text-sm">
                    كل المنتجات
                    <ArrowLeft className="size-4" />
                  </Link>
                  <Link href="/products?sale=1" className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-bold text-clay transition hover:text-ink">
                    <Flame className="size-4" />
                    شوف عروض اليوم
                  </Link>
                </div>
              </div>

              <div className="relative min-h-72 lg:min-h-full">
                <Image
                  src="/images/story.jpg"
                  alt="منتجات قناوي ماركت"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 46vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#e8f3e5]/25 lg:bg-gradient-to-l lg:from-transparent lg:via-transparent lg:to-[#e8f3e5]" />
                <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-xl bg-white/95 px-4 py-3 text-xs font-bold text-ink shadow-lift backdrop-blur">
                  <Truck className="size-4 text-forest" />
                  التوصيل يبدأ من 35 ج.م
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Practical service strip */}
      <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-soft lg:grid-cols-4">
          {SERVICES.map((service, index) => (
            <div
              key={service.title}
              className={`flex items-center gap-3 px-4 py-4 sm:px-5 ${
                index % 2 !== 0 ? "border-r border-black/[0.07]" : ""
              } ${index > 1 ? "border-t border-black/[0.07] lg:border-t-0" : ""} ${
                index > 0 ? "lg:border-r" : "lg:border-r-0"
              }`}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage text-forest">
                <service.icon className="size-5" strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-xs font-bold text-ink sm:text-sm">{service.title}</p>
                <p className="mt-0.5 text-[10px] text-muted sm:text-xs">{service.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category-first navigation */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <Reveal>
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">أقسام المتجر</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                تسوق حسب القسم
              </h2>
            </div>
            <Link href="/products" className="hidden items-center gap-1 text-sm font-bold text-forest transition hover:text-forest-deep sm:flex">
              كل المنتجات
              <ChevronLeft className="size-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          {categories.map((category, index) => (
            <Reveal key={category.slug} delay={(index % 4) * 0.04}>
              <Link
                href={`/products?category=${category.slug}`}
                className="group flex h-full items-center gap-3 rounded-2xl border border-black/[0.08] bg-white p-2.5 shadow-soft transition hover:-translate-y-0.5 hover:border-forest/30 hover:shadow-lift sm:p-3"
              >
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-elevated sm:size-20">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0 py-1">
                  <span className="block font-display text-[13px] font-extrabold leading-5 text-ink transition group-hover:text-forest sm:text-sm">
                    {category.name}
                  </span>
                  <span className="mt-1 block text-[10px] text-muted sm:text-xs">
                    {category.productCount} منتج
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Offers */}
      {saleProducts.length > 0 && (
        <section className="border-y border-black/[0.07] bg-[#fff7ed] py-11 lg:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <div className="mb-7 flex items-end justify-between gap-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-clay">
                    <BadgePercent className="size-4" />
                    أسعار أقل لفترة محدودة
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    عروض اليوم
                  </h2>
                </div>
                <Link href="/products?sale=1" className="inline-flex items-center gap-1 text-sm font-bold text-clay transition hover:text-ink">
                  كل العروض
                  <ChevronLeft className="size-4" />
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              {saleProducts.map((product, index) => (
                <Reveal key={product.id} delay={index * 0.05}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* The catalog itself, grouped by category. */}
      <div className="mx-auto max-w-7xl px-4 pb-4 pt-8 sm:px-6 lg:pt-12">
        {categoryRows.map(({ category, products }, rowIndex) => (
          <section key={category.slug} className="border-b border-black/[0.07] py-9 last:border-b-0 lg:py-11">
            <Reveal>
              <div className="mb-6 flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-elevated">
                    <Image src={category.image} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-xl font-extrabold text-ink sm:text-2xl">
                      {category.name}
                    </h2>
                    <p className="mt-0.5 hidden truncate text-xs text-muted sm:block">{category.tagline}</p>
                  </div>
                </div>
                <Link
                  href={`/products?category=${category.slug}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-forest/15 bg-sage/60 px-3.5 py-2 text-xs font-bold text-forest transition hover:bg-forest hover:text-white sm:text-sm"
                >
                  عرض القسم
                  <ChevronLeft className="size-3.5" />
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              {products.map((product, index) => (
                <Reveal key={product.id} delay={(index + rowIndex) * 0.03}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
