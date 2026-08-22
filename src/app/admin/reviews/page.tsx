import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { RatingStars } from "@/components/rating-stars";
import { ReviewDelete } from "@/components/admin/review-delete";
import { listAdminReviews } from "@/lib/admin-data";

export const metadata = { title: "التقييمات" };

export default async function AdminReviewsPage() {
  const reviews = await listAdminReviews(60);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-forest-deep">التقييمات</h1>
        <p className="mt-1 text-[13px] text-ink/50">{reviews.length} تقييم — الأحدث الأول</p>
      </div>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-ink/15 bg-white/60 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-sand text-forest/50">
            <Star className="size-8" strokeWidth={1.5} />
          </span>
          <p className="font-display text-lg font-bold">مفيش تقييمات</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <article key={r.id} className="flex items-start gap-4 rounded-3xl border border-ink/8 bg-white p-5 shadow-sm">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                {r.productImage && (
                  <Image src={r.productImage} alt={r.productName} fill sizes="48px" className="object-cover" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-[14px] font-extrabold text-forest-deep">{r.author}</p>
                  <RatingStars rating={r.rating} className="scale-90 origin-right" />
                  <Link
                    href={`/products/${r.productSlug}`}
                    className="truncate text-[12px] font-bold text-clay hover:underline"
                  >
                    {r.productName}
                  </Link>
                  <span className="mr-auto text-[11px] text-ink/40">
                    {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium" }).format(r.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-[13px] leading-6 text-ink/65">{r.comment}</p>
              </div>
              <ReviewDelete id={r.id} author={r.author} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
