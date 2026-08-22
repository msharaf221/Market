import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgePercent,
  CheckCircle2,
  Flame,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Undo2,
  Zap,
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
  "دفع آمن متعدد الطرق",
  "جودة مضمونة 100%",
  "أسعار شفافة بدون مفاجآت",
];

const VALUES = [
  {
    icon: Truck,
    title: "توصيل سريع",
    desc: "خلال ساعتين داخل القاهرة والجيزة",
  },
  {
    icon: ShieldCheck,
    title: "جودة مضمونة",
    desc: "فرز دقيق قبل التغليف والشحن",
  },
  {
    icon: BadgePercent,
    title: "سعر عادل",
    desc: "أسعار واضحة وتنافسية كل يوم",
  },
  {
    icon: Undo2,
    title: "استرجاع سهل",
    desc: "مش عاجبك؟ نبدله فوراً بدون أسئلة",
  },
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
              "radial-gradient(56rem 32rem at 90% -5%, rgb(16 185 129 / 0.16), transparent 55%), radial-gradient(40rem 28rem at 0% 100%, rgb(56 189 248 / 0.08), transparent 55%)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:pb-24 lg:pt-14">
          {/* copy */}
          <div className="relative z-10 text-center lg:text-right">
            <HeroReveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-forest/25 bg-forest/10 px-4 py-2 text-[13px] font-bold text-moss shadow-[0_0_24px_-8px_rgb(16_185_129/0.5)]">
                <Sparkles className="size-4 text-saffron" />
                متجر بقالة أونلاين — مفتوح 24/7
              </span>
            </HeroReveal>

            <HeroReveal delay={0.1}>
              <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.12] tracking-tight text-ink sm:text-6xl lg:text-[4.1rem]">
                تسوّق أذكى،
                <br />
                <span className="text-flourish bg-gradient-to-l from-forest via-moss to-saffron bg-clip-text text-transparent">
                  واستلم أسرع
                  <svg
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M2 9C30 3 62 2 118 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
            </HeroReveal>

            <HeroReveal delay={0.2}>
              <p className="mx-auto mt-6 max-w-md text-base leading-8 text-muted lg:mx-0 lg:text-lg lg:leading-9">
                قناوي ماركت يجمع لك الطازج كل يوم: خضار، فاكهة، ألبان، مخبوزات
                ومؤن — بواجهة حديثة، دفع آمن، وتوصيل خلال ساعتين لباب بيتك.
              </p>
            </HeroReveal>

            <HeroReveal delay={0.3}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link href="/products" className="btn-primary text-base">
                  تسوق دلوقتي
                  <ArrowLeft className="size-5" />
                </Link>
                <Link
                  href="/products?sale=1"
                  className="btn-secondary text-base text-clay"
                >
                  <Flame className="size-5" />
                  عروض الأسبوع
                </Link>
              </div>
            </HeroReveal>

            <HeroReveal delay={0.4}>
              <div className="mt-10 flex items-center justify-center gap-6 text-center lg:justify-start lg:gap-8">
                {[
                  { n: "12K+", l: "طلب سعيد" },
                  { n: `${stats.avgRating}/5`, l: "تقييم العملاء" },
                  { n: "2h", l: "متوسط التوصيل" },
                ].map((s, i) => (
                  <div
                    key={s.l}
                    className={
                      i > 0 ? "border-r border-white/10 pr-6 lg:pr-8" : ""
                    }
                  >
                    <p className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                      {s.n}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted">{s.l}</p>
                  </div>
                ))}
              </div>
            </HeroReveal>
          </div>

          {/* visual */}
          <HeroReveal delay={0.15} className="relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)]">
                <Image
                  src="/images/hero.jpg"
                  alt="تشكيلة منتجات طازجة من قناوي ماركت"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 44vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cream via-cream/10 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-br from-forest/15 via-transparent to-sky/10" />
              </div>

              {/* floating badge */}
              <div className="absolute -top-3 right-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-surface/90 px-3.5 py-2.5 shadow-lift backdrop-blur-xl sm:-right-4">
                <span className="grid size-9 place-items-center rounded-xl bg-forest/15 text-forest">
                  <Zap className="size-4.5" />
                </span>
                <div className="leading-tight">
                  <p className="text-[12px] font-bold text-ink">توصيل Express</p>
                  <p className="text-[11px] text-muted">خلال ساعتين</p>
                </div>
              </div>

              <div className="absolute -bottom-4 left-4 animate-float rounded-2xl border border-white/10 bg-surface/95 p-3 shadow-lift backdrop-blur-xl sm:left-0">
                <div className="flex items-center gap-3">
                  <span className="relative size-12 overflow-hidden rounded-xl bg-elevated">
                    <Image
                      src="https://images.pexels.com/photos/17041732/pexels-photo-17041732.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=200&w=200"
                      alt="فراولة طازجة"
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[13px] font-bold text-ink">فراولة الموسم</p>
                    <p className="mt-0.5 text-[12px] font-bold text-forest">
                      45 ج.م{" "}
                      <span className="font-normal text-muted">/ علبة</span>
                    </p>
                  </div>
                  <span className="mr-1 grid size-8 place-items-center rounded-full bg-forest/15 text-forest">
                    <ShoppingBag className="size-4" />
                  </span>
                </div>
              </div>
            </div>
          </HeroReveal>
        </div>

        {/* marquee */}
        <div className="marquee border-y border-white/8 bg-surface/70 py-3.5">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {MARQUEE_ITEMS.map((item) => (
                  <span
                    key={`${dup}-${item}`}
                    className="flex items-center"
                    dir="rtl"
                  >
                    <span className="mx-6 font-display text-sm font-bold text-espresso sm:text-base">
                      {item}
                    </span>
                    <span className="inline-block size-1.5 rounded-full bg-forest shadow-[0_0_8px_rgb(16_185_129/0.8)]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= VALUES ================= */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.06}>
              <div className="flex h-full flex-col items-start gap-3 rounded-2xl border border-white/[0.07] bg-surface p-5 transition hover:border-forest/30 hover:brightness-110-2 sm:p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-forest/12 text-forest">
                  <v.icon className="size-5.5" strokeWidth={1.8} />
                </span>
                <h3 className="font-display text-base font-bold text-ink">
                  {v.title}
                </h3>
                <p className="text-xs leading-5 text-muted">{v.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">تسوّق بالأقسام</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                اختار اللي محتاجه
              </h2>
            </div>
            <Link
              href="/products"
              className="link-sweep hidden items-center gap-2 text-sm font-bold text-moss sm:flex"
            >
              كل المنتجات
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </Reveal>

        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {cats.slice(0, 8).map((cat, i) => (
            <Reveal key={cat.slug} delay={i * 0.05} className="snap-start">
              <Link
                href={`/products?category=${cat.slug}`}
                className="group relative block w-60 overflow-hidden rounded-2xl border border-white/[0.07] sm:w-64 lg:w-auto"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-elevated">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 1024px) 240px, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cream via-cream/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-forest/0 via-transparent to-forest/20 opacity-0 transition group-hover:opacity-100" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-display text-lg font-extrabold text-ink">
                    {cat.name}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {cat.tagline} • {cat.productCount} منتج
                  </p>
                  <span className="mt-3 inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-ink backdrop-blur transition group-hover:border-forest/40 group-hover:bg-forest group-hover:text-[#04140e]">
                    <ArrowLeft className="size-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= FEATURED ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">مختارات قناوي</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                منتجات مميزة
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                أعلى المنتجات تقييماً من عملائنا — جاهزة للطلب الآن.
              </p>
            </div>
            <Link
              href="/products?sort=popular"
              className="link-sweep hidden items-center gap-2 text-sm font-bold text-moss sm:flex"
            >
              عرض الكل
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06}>
              <ProductCard product={p} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= SALE BAND ================= */}
      <section className="relative my-8 overflow-hidden border-y border-white/8 bg-surface py-14 lg:my-12 lg:py-18">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-clay/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full bg-forest/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-clay">
                  <Flame className="size-4" />
                  لفترة محدودة
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                  عروض الأسبوع
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                  خصومات حقيقية على أكتر منتجات بتتطلب — لحد ما المخزون يخلص.
                </p>
              </div>
              <Link
                href="/products?sale=1"
                className="inline-flex items-center gap-2 rounded-full bg-clay px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgb(244_63_94/0.55)] transition hover:brightness-110"
              >
                شوف كل العروض
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {sale.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.06}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= STORY ================= */}
      <section
        id="story"
        className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 lg:py-20"
      >
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-2xl border border-white/10 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)]">
              <Image
                src="/images/story.jpg"
                alt="فريق قناوي ماركت"
                fill
                sizes="(max-width: 1024px) 90vw, 44vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cream/50 to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-4 rounded-2xl border border-white/10 bg-surface/95 p-5 shadow-lift backdrop-blur-xl sm:left-8">
              <p className="font-display text-4xl font-extrabold text-forest">
                27+
              </p>
              <p className="mt-1 text-xs font-medium text-muted">
                سنة خبرة في اختيار المنتجات
              </p>
            </div>
          </Reveal>

          <div className="order-1 lg:order-2">
            <Reveal>
              <p className="eyebrow">قصتنا</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
                من محل حيّ…
                <br />
                لمنصّة توصيل حديثة
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 text-base leading-8 text-muted">
                بدأ قناوي كمحل بقالة محلّي بقاعدة واحدة: الجودة أولاً. النهاردة
                نفس المعيار — بتجربة رقمية سريعة، دفع متعدد، وتتبع لحظي للطلبات.
              </p>
            </Reveal>
            <Reveal delay={0.14}>
              <ul className="mt-8 space-y-3.5">
                {[
                  "موردين مباشرين بدون وسطاء زيادة",
                  "فرز وفحص قبل خروج كل طلب",
                  "نقل مبرّد للحوم والألبان",
                  "استرجاع فوري لو أي حاجة مش مطابقة",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-[15px] font-medium text-espresso"
                  >
                    <CheckCircle2 className="size-5 shrink-0 text-forest" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.2}>
              <Link href="/products" className="btn-primary mt-9 text-sm">
                اكتشف الأقسام
                <ArrowLeft className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      {topReviews.length > 0 && (
        <section className="border-y border-white/8 bg-surface/50 py-14 lg:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
              <div className="mb-10 text-center">
                <p className="eyebrow mx-auto justify-center">
                  آراء العملاء
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                  ناس جربت وحكت
                </h2>
              </div>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {topReviews.map((r, i) => (
                <Reveal key={r.id} delay={(i % 3) * 0.07}>
                  <figure className="flex h-full flex-col rounded-2xl border border-white/[0.07] bg-surface p-6">
                    <RatingStars rating={r.rating} />
                    <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-espresso">
                      “{r.comment}”
                    </blockquote>
                    <figcaption className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-full bg-forest/15 font-display text-sm font-bold text-forest">
                          {r.author.charAt(0)}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-ink">
                            {r.author}
                          </p>
                          <p className="text-[11px] text-muted">
                            {formatDateAR(r.createdAt)}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/products/${r.productSlug}`}
                        className="max-w-28 truncate text-[11px] font-bold text-moss underline-offset-4 hover:underline"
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
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-surface-2 via-surface to-cream px-6 py-14 text-center sm:px-12 lg:py-16">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-forest/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -left-16 -top-16 size-64 rounded-full bg-sky/10 blur-3xl"
            />
            <div className="relative">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-forest to-forest-deep text-[#04140e] shadow-[0_12px_32px_-10px_rgb(16_185_129/0.6)]">
                <Sparkles className="size-7" />
              </span>
              <h2 className="mx-auto mt-6 max-w-xl font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
                عروض حصرية توصل لبريدك
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                اشترك في نشرتنا وهنبعتلك أفضل العروض والمنتجات الجديدة — رسالة
                واحدة في الأسبوع، من غير إزعاج.
              </p>
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
