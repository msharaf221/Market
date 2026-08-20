import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgePercent,
  CheckCircle2,
  Flame,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Truck,
  Undo2,
} from "lucide-react";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { RatingStars } from "@/components/rating-stars";
import { HeroReveal, Reveal } from "@/components/motion";
import {
  getCategories,
  getFeaturedProducts,
  getLatestTopReviews,
  getSaleProducts,
  getStoreStats,
} from "@/lib/data";
import { formatDateAR } from "@/lib/format";

export const dynamic = "force-dynamic";

const MARQUEE_ITEMS = [
  "خضروات وفاكهة طازجة يومياً",
  "مخبوزات سخنة كل ساعة",
  "توصيل خلال ساعتين",
  "الدفع عند الاستلام",
  "جودة مضمونة 100%",
  "أسعار السوق البلدي",
];

const VALUES = [
  { icon: Truck, title: "توصيل سريع", desc: "خلال ساعتين داخل القاهرة والجيزة" },
  { icon: ShieldCheck, title: "جودة مضمونة", desc: "نفرز كل حبة باليد قبل التغليف" },
  { icon: BadgePercent, title: "سعر عادل", desc: "أسعار السوق البلدي بدون زيادة" },
  { icon: Undo2, title: "استرجاع سهل", desc: "مش عاجبك؟ نبدله فوراً بدون أسئلة" },
];

export default async function HomePage() {
  const [cats, featured, sale, topReviews, stats] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getSaleProducts(4),
    getLatestTopReviews(6),
    getStoreStats(),
  ]);

  return (
    <div className="overflow-hidden">
      {/* ================= HERO ================= */}
      <section className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(52rem 30rem at 85% -10%, rgb(224 165 46 / 0.12), transparent 60%), radial-gradient(40rem 26rem at 0% 110%, rgb(29 77 56 / 0.10), transparent 60%)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:pb-24 lg:pt-16">
          {/* copy */}
          <div className="relative z-10 text-center lg:text-right">
            <HeroReveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-[13px] font-bold text-forest shadow-sm">
                <Sparkles className="size-4 text-saffron" />
                ماركت بلدي أونلاين — مفتوح كل يوم
              </span>
            </HeroReveal>

            <HeroReveal delay={0.12}>
              <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.15] tracking-tight text-forest-deep sm:text-6xl lg:text-[4.2rem]">
                خيرات بلدك،
                <br />
                <span className="text-flourish text-clay">
                  توصل لحد باب بيتك
                  <svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden>
                    <path
                      d="M2 9C30 3 62 2 118 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
            </HeroReveal>

            <HeroReveal delay={0.24}>
              <p className="mx-auto mt-6 max-w-md text-base leading-8 text-ink/60 lg:mx-0 lg:text-lg lg:leading-9">
                قناوي ماركت بيجيبلك الطازج من المزرعة والفرن والمزرعة كل صباح:
                خضار بلدي، أجبان دمياطي، عيش سخن، وقهوتك المفضلة — بأسعار السوق
                وتوصيل خلال ساعتين.
              </p>
            </HeroReveal>

            <HeroReveal delay={0.36}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link
                  href="/products"
                  className="group inline-flex items-center gap-2 rounded-full bg-forest px-8 py-4 text-base font-bold text-white shadow-[0_12px_30px_-10px_rgb(29_77_56/0.55)] transition hover:bg-forest-deep"
                >
                  تسوق دلوقتي
                  <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
                </Link>
                <Link
                  href="/products?sale=1"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-7 py-[14px] text-base font-bold text-clay transition hover:border-clay/40"
                >
                  <Flame className="size-5" />
                  عروض الأسبوع
                </Link>
              </div>
            </HeroReveal>

            <HeroReveal delay={0.48}>
              <div className="mt-10 flex items-center justify-center gap-6 text-center lg:justify-start lg:gap-8">
                {[
                  { n: "12K+", l: "طلب سعيد" },
                  { n: `${stats.avgRating}/5`, l: "تقييم عملائنا" },
                  { n: "+2,500", l: "منتج طازج" },
                ].map((s, i) => (
                  <div key={s.l} className={i > 0 ? "border-r border-ink/10 pr-6 lg:pr-8" : ""}>
                    <p className="font-display text-2xl font-extrabold text-forest-deep sm:text-3xl">
                      {s.n}
                    </p>
                    <p className="mt-1 text-xs font-medium text-ink/50">{s.l}</p>
                  </div>
                ))}
              </div>
            </HeroReveal>
          </div>

          {/* visual */}
          <HeroReveal delay={0.2} className="relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="arch relative aspect-[4/5] overflow-hidden shadow-[0_40px_80px_-30px_rgb(17_48_31/0.5)]">
                <Image
                  src="/images/hero.jpg"
                  alt="تشكيلة خيرات طازجة من قناوي ماركت"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 44vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/25 via-transparent to-transparent" />
              </div>

              {/* spinning badge */}
              <div className="absolute -top-4 right-6 grid size-28 place-items-center sm:-right-6">
                <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow">
                  <defs>
                    <path id="circ" d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
                  </defs>
                  <circle cx="50" cy="50" r="49" className="fill-saffron" />
                  <text className="fill-forest-deep text-[10.5px] font-bold" style={{ fontFamily: "var(--font-body)" }}>
                    <textPath href="#circ">قناوي ماركت • طازج يومياً • توصيل سريع •</textPath>
                  </text>
                </svg>
                <Leaf className="relative size-8 text-forest-deep" strokeWidth={1.8} />
              </div>

              {/* floating chips */}
              <div className="absolute -left-3 top-1/4 animate-float rounded-2xl border border-ink/8 bg-white/95 px-4 py-3 shadow-[0_16px_40px_-16px_rgb(27_26_21/0.35)] backdrop-blur sm:-left-8">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-full bg-forest/10 text-forest">
                    <Truck className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-[13px] font-bold">توصيل خلال ساعتين</p>
                    <p className="text-[11px] text-ink/50">للقاهرة والجيزة</p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 right-8 animate-float-slow rounded-2xl border border-ink/8 bg-white/95 p-3 shadow-[0_16px_40px_-16px_rgb(27_26_21/0.35)] backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className="relative size-12 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src="https://images.pexels.com/photos/17041732/pexels-photo-17041732.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=200&w=200"
                      alt="فراولة طازجة"
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[13px] font-bold">فراولة الموسم</p>
                    <p className="mt-0.5 text-[12px] font-bold text-forest">45 ج.م <span className="font-normal text-ink/40">/ علبة</span></p>
                  </div>
                  <span className="mr-1 grid size-8 place-items-center rounded-full bg-clay/10 text-clay">
                    <ShoppingBasket className="size-4" />
                  </span>
                </div>
              </div>
            </div>
          </HeroReveal>
        </div>

        {/* marquee */}
        <div className="marquee border-y border-ink/8 bg-sand/70 py-4">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${dup}-${item}`} className="flex items-center" dir="rtl">
                    <span className="mx-6 font-display text-sm font-bold text-forest-deep/80 sm:text-base">
                      {item}
                    </span>
                    <span className="inline-block size-2 rotate-45 rounded-[2px] bg-saffron" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= VALUES ================= */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <div className="flex h-full flex-col items-center gap-3 rounded-3xl border border-ink/8 bg-white p-6 text-center shadow-sm transition hover:border-forest/25">
                <span className="grid size-12 place-items-center rounded-2xl bg-forest/8 text-forest">
                  <v.icon className="size-6" strokeWidth={1.8} />
                </span>
                <h3 className="font-display text-base font-bold">{v.title}</h3>
                <p className="text-xs leading-5 text-ink/50">{v.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-clay">
                <span className="h-px w-8 bg-clay" />
                تسوق براحتك
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-forest-deep sm:text-4xl">
                اختار من أقسامنا
              </h2>
            </div>
            <Link
              href="/products"
              className="link-sweep hidden items-center gap-2 text-sm font-bold text-forest sm:flex"
            >
              كل المنتجات
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </Reveal>

        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {cats.slice(0, 8).map((cat, i) => (
            <Reveal key={cat.slug} delay={i * 0.06} className="snap-start">
              <Link
                href={`/products?category=${cat.slug}`}
                className="group relative block w-60 overflow-hidden rounded-3xl sm:w-64 lg:w-auto"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 1024px) 240px, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/15 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="font-display text-lg font-extrabold">{cat.name}</p>
                  <p className="mt-1 text-xs text-white/70">
                    {cat.tagline} • {cat.productCount} منتج
                  </p>
                  <span className="mt-3 inline-flex size-8 items-center justify-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-saffron group-hover:text-forest-deep">
                    <ArrowLeft className="size-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= FEATURED ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-clay">
                <span className="h-px w-8 bg-clay" />
                مختارات قناوي
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-forest-deep sm:text-4xl">
                منتجات مميزة تستاهل التجربة
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-ink/55">
                أعلى المنتجات تقييماً من عملائنا — جربها وانت مغمض.
              </p>
            </div>
            <Link
              href="/products?sort=popular"
              className="link-sweep hidden items-center gap-2 text-sm font-bold text-forest sm:flex"
            >
              عرض الكل
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.07}>
              <ProductCard product={p} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= SALE BAND ================= */}
      <section className="relative my-10 overflow-hidden bg-forest-deep py-16 text-cream lg:my-16 lg:py-20">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-25" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-saffron/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-saffron">
                  <Flame className="size-4" />
                  لفترة محدودة
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
                  عروض الأسبوع وفّر بجد
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-cream/60">
                  خصومات حقيقية على أكتر منتجات بتتطلب — لحد ما المخزون يخلص.
                </p>
              </div>
              <Link
                href="/products?sale=1"
                className="inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 text-sm font-bold text-forest-deep transition hover:bg-cream"
              >
                شوف كل العروض
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {sale.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.07}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= STORY ================= */}
      <section id="story" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative order-2 lg:order-1">
            <div className="arch-sm relative mx-auto aspect-[4/5] max-w-md overflow-hidden shadow-[0_40px_80px_-30px_rgb(17_48_31/0.4)]">
              <Image
                src="/images/story.jpg"
                alt="سوق قناوي البلدي"
                fill
                sizes="(max-width: 1024px) 90vw, 44vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-4 rounded-3xl border border-ink/8 bg-white p-5 shadow-[0_20px_50px_-20px_rgb(27_26_21/0.35)] sm:left-10">
              <p className="font-display text-4xl font-extrabold text-clay">27+</p>
              <p className="mt-1 text-xs font-medium text-ink/55">سنة خبرة في اختيار الخيرات</p>
            </div>
          </Reveal>

          <div className="order-1 lg:order-2">
            <Reveal>
              <p className="flex items-center gap-2 text-sm font-bold text-clay">
                <span className="h-px w-8 bg-clay" />
                قصتنا
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-snug text-forest-deep sm:text-4xl">
                من عربية خضار في 1998…
                <br />
                لماركت بيوصل لبابك
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 text-base leading-8 text-ink/60">
                بدأ الحاج قناوي بعربية خضار صغيرة في سوق الدقي، وكان عنده قاعدة
                واحدة: «اللي مش ياكله لعيالي، مش هبيعه لحد». النهاردة الجيل
                التاني كمّل المشوار بنفس القاعدة — بس بوابة أونلاين وتوصيل أسرع.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <ul className="mt-8 space-y-4">
                {[
                  "نشتري مباشرة من المزارع من غير وسطاء",
                  "فرز يدوي لكل طلب قبل ما يخرج من المخزن",
                  "ثلاجات نقل مبردة للحوم والألبان",
                  "لو أي حاجة مش طازة — نرجع فلوسك فوراً",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[15px] font-medium text-ink/75">
                    <CheckCircle2 className="size-5 shrink-0 text-forest" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.26}>
              <Link
                href="/products"
                className="mt-9 inline-flex items-center gap-2 rounded-full bg-forest px-8 py-4 text-sm font-bold text-white transition hover:bg-forest-deep"
              >
                اكتشف أقسامنا
                <ArrowLeft className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      {topReviews.length > 0 && (
        <section className="bg-sand/60 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <div className="mb-10 text-center">
                <p className="flex items-center justify-center gap-2 text-sm font-bold text-clay">
                  <span className="h-px w-8 bg-clay" />
                  كلام عملائنا
                  <span className="h-px w-8 bg-clay" />
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-forest-deep sm:text-4xl">
                  ناس جربت وحكت
                </h2>
              </div>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {topReviews.map((r, i) => (
                <Reveal key={r.id} delay={(i % 3) * 0.08}>
                  <figure className="flex h-full flex-col rounded-3xl border border-ink/8 bg-white p-6 shadow-sm">
                    <RatingStars rating={r.rating} />
                    <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-ink/75">
                      “{r.comment}”
                    </blockquote>
                    <figcaption className="mt-5 flex items-center justify-between border-t border-ink/8 pt-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-full bg-forest/10 font-display text-sm font-bold text-forest">
                          {r.author.charAt(0)}
                        </span>
                        <div>
                          <p className="text-sm font-bold">{r.author}</p>
                          <p className="text-[11px] text-ink/45">{formatDateAR(r.createdAt)}</p>
                        </div>
                      </div>
                      <Link
                        href={`/products/${r.productSlug}`}
                        className="max-w-28 truncate text-[11px] font-bold text-forest underline-offset-4 hover:underline"
                      >
                        {r.productName}
                      </Link>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= NEWSLETTER ================= */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-l from-forest to-forest-deep px-6 py-14 text-center text-cream sm:px-12 lg:py-20">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-20" />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-saffron/20 blur-3xl"
            />
            <div className="relative">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-saffron text-forest-deep">
                <Leaf className="size-7" />
              </span>
              <h2 className="mx-auto mt-6 max-w-xl font-display text-3xl font-extrabold leading-snug sm:text-4xl">
                عروض كل خميس توصلك قبل ما تخلص
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-cream/65">
                اشترك في نشرتنا وهنبعتلك أفضل العروض والمنتجات الموسمية الجديدة —
                رسالة واحدة في الأسبوع، من غير إزعاج.
              </p>
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
