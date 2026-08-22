/*
 * Read-only catalog used when a database is not connected (local previews and
 * first-run installs). Real database rows always take precedence.
 */

const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=900`;

export const FALLBACK_CATEGORIES = [
  { id: 1, slug: "fruits-vegetables", name: "خضروات وفاكهة", tagline: "طازة كل يوم", image: pexels(5425794), productCount: 2, sortOrder: 1 },
  { id: 2, slug: "dairy-cheese", name: "ألبان وأجبان", tagline: "أساسيات الفطار", image: pexels(3756498), productCount: 2, sortOrder: 2 },
  { id: 3, slug: "bakery", name: "مخبوزات طازجة", tagline: "من الفرن مباشرة", image: pexels(27394088), productCount: 2, sortOrder: 3 },
  { id: 4, slug: "meat-poultry", name: "لحوم ودواجن", tagline: "طازة ومغلفة بأمان", image: pexels(6107719), productCount: 2, sortOrder: 4 },
  { id: 5, slug: "pantry", name: "بقالة ومؤن", tagline: "أساسيات المطبخ", image: pexels(7418387), productCount: 2, sortOrder: 5 },
  { id: 6, slug: "beverages", name: "قهوة ومشروبات", tagline: "لمزاجك طول اليوم", image: pexels(32610298), productCount: 2, sortOrder: 6 },
  { id: 7, slug: "sweets", name: "حلويات وسناكس", tagline: "حاجة حلوة وسريعة", image: pexels(38377147), productCount: 2, sortOrder: 7 },
  { id: 8, slug: "honey-dates", name: "عسل وتمور", tagline: "خيرات طبيعية", image: pexels(11771949), productCount: 2, sortOrder: 8 },
] as const;

type FallbackProduct = {
  id: number;
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  unit: string;
  origin: string;
  images: string[];
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  badge: string | null;
  isFeatured: boolean;
  categoryId: number;
  avgRating: number;
  reviewCount: number;
  createdAt: Date;
};

function product(
  data: Omit<FallbackProduct, "description" | "avgRating" | "reviewCount" | "createdAt"> &
    Partial<Pick<FallbackProduct, "description" | "avgRating" | "reviewCount">>
): FallbackProduct {
  return {
    ...data,
    description: data.description ?? data.shortDesc,
    avgRating: data.avgRating ?? 4.8,
    reviewCount: data.reviewCount ?? 12,
    createdAt: new Date("2026-08-01T10:00:00Z"),
  };
}

export const FALLBACK_PRODUCTS: FallbackProduct[] = [
  product({ id: 1, categoryId: 1, slug: "tomat-balady", name: "طماطم بلدي", shortDesc: "حمراء ناضجة للسلطة والطبخ.", unit: "1 كجم", origin: "الإسماعيلية", images: [pexels(4247677)], priceCents: 3200, compareAtCents: 3800, stock: 60, badge: null, isFeatured: true }),
  product({ id: 2, categoryId: 1, slug: "farawla-fresh", name: "فراولة طازجة", shortDesc: "حلوة وطازة من مزارع القليوبية.", unit: "علبة 250 جم", origin: "القليوبية", images: [pexels(17041732)], priceCents: 4500, compareAtCents: null, stock: 30, badge: "جديد", isFeatured: true }),
  product({ id: 3, categoryId: 2, slug: "laban-fresh", name: "حليب كامل الدسم", shortDesc: "حليب طازج ومبستر بعناية.", unit: "1 لتر", origin: "الدقهلية", images: [pexels(36183642)], priceCents: 4600, compareAtCents: null, stock: 70, badge: null, isFeatured: true }),
  product({ id: 4, categoryId: 2, slug: "gebna-roumy", name: "جبنة رومي معتقة", shortDesc: "طعم غني ومناسبة للفطار والسندوتشات.", unit: "1 كجم", origin: "القاهرة", images: [pexels(3758132)], priceCents: 32000, compareAtCents: 36000, stock: 35, badge: null, isFeatured: false }),
  product({ id: 5, categoryId: 3, slug: "eish-baladi", name: "عيش بلدي بالردة", shortDesc: "طازج من الفرن وعلى مدار اليوم.", unit: "5 أرغفة", origin: "مخبز قناوي", images: [pexels(36444994)], priceCents: 2500, compareAtCents: null, stock: 90, badge: "الأكثر مبيعاً", isFeatured: true }),
  product({ id: 6, categoryId: 3, slug: "cinnabon-pecan", name: "سينابون بالقرفة", shortDesc: "عجينة هشة وصوص قرفة غني.", unit: "قطعة", origin: "مخبز قناوي", images: [pexels(27244307)], priceCents: 5500, compareAtCents: 6500, stock: 25, badge: null, isFeatured: false }),
  product({ id: 7, categoryId: 4, slug: "chicken-breast", name: "صدور دجاج طازجة", shortDesc: "مخلية من العظم والجلد وجاهزة للطبخ.", unit: "1 كجم", origin: "الشرقية", images: [pexels(5769374)], priceCents: 19500, compareAtCents: null, stock: 40, badge: null, isFeatured: true }),
  product({ id: 8, categoryId: 4, slug: "lahma-mofrooma", name: "لحم مفروم بقري", shortDesc: "لحم بقري طازج بنسبة دهن مضبوطة.", unit: "1 كجم", origin: "الواحات", images: [pexels(27104034)], priceCents: 42000, compareAtCents: 46000, stock: 25, badge: null, isFeatured: false }),
  product({ id: 9, categoryId: 5, slug: "roz-masry", name: "أرز مصري فاخر", shortDesc: "حبة عريضة ومفروز بعناية.", unit: "5 كجم", origin: "كفر الشيخ", images: [pexels(3737639)], priceCents: 34000, compareAtCents: null, stock: 50, badge: null, isFeatured: false }),
  product({ id: 10, categoryId: 5, slug: "zeit-zaytoon-bkr", name: "زيت زيتون بكر", shortDesc: "عصرة أولى على البارد.", unit: "500 مل", origin: "سيوة", images: [pexels(38490960)], priceCents: 29500, compareAtCents: 35000, stock: 30, badge: null, isFeatured: true }),
  product({ id: 11, categoryId: 6, slug: "qahwa-arabia", name: "قهوة عربية بالهيل", shortDesc: "محمصة ومطحونة طازة.", unit: "250 جم", origin: "اليمن", images: [pexels(16033200)], priceCents: 17000, compareAtCents: null, stock: 40, badge: null, isFeatured: true }),
  product({ id: 12, categoryId: 6, slug: "shay-akhdar", name: "شاي أخضر بالنعناع", shortDesc: "شاي خفيف بأوراق نعناع بلدي.", unit: "100 كيس", origin: "مصر", images: [pexels(17612825)], priceCents: 11000, compareAtCents: null, stock: 50, badge: null, isFeatured: false }),
  product({ id: 13, categoryId: 7, slug: "baskot-sheofan", name: "بسكويت الشوفان بالعسل", shortDesc: "سناك مقرمش من غير سكر مضاف.", unit: "300 جم", origin: "مشغل قناوي", images: [pexels(10311439)], priceCents: 8500, compareAtCents: null, stock: 45, badge: null, isFeatured: false }),
  product({ id: 14, categoryId: 7, slug: "baskot-choco", name: "بسكويت بالشوكولاتة", shortDesc: "بسكويت زبدة برقائق شوكولاتة.", unit: "250 جم", origin: "مشغل قناوي", images: [pexels(5379466)], priceCents: 9500, compareAtCents: 11000, stock: 55, badge: null, isFeatured: false }),
  product({ id: 15, categoryId: 8, slug: "asal-nahl", name: "عسل نحل برسيم", shortDesc: "عسل طبيعي من مناحل البحيرة.", unit: "500 جم", origin: "البحيرة", images: [pexels(11771949)], priceCents: 32000, compareAtCents: null, stock: 30, badge: null, isFeatured: true }),
  product({ id: 16, categoryId: 8, slug: "tamr-magdool", name: "تمر مجدول فاخر", shortDesc: "حبات كبيرة وطرية بطعم الكراميل.", unit: "1 كجم", origin: "فلسطين", images: [pexels(20632755)], priceCents: 14500, compareAtCents: null, stock: 35, badge: null, isFeatured: true }),
];
