"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

export function ReviewForm({
  productId,
  productSlug,
}: {
  productId: number;
  productSlug: string;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="rounded-3xl border border-white/[0.07] bg-surface p-6 shadow-sm sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (author.trim().length < 2) {
          toast.error("اكتب اسمك من فضلك");
          return;
        }
        if (comment.trim().length < 4) {
          toast.error("اكتب تعليقاً عن المنتج");
          return;
        }
        startTransition(async () => {
          const res = await fetch("/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              productId,
              productSlug,
              author: author.trim(),
              rating,
              comment: comment.trim(),
            }),
          });
          if (res.ok) {
            toast.success("شكراً لك!", { description: "تم نشر تقييمك بنجاح" });
            setAuthor("");
            setComment("");
            setRating(5);
            router.refresh();
          } else {
            toast.error("حصل خطأ — جرب مرة تانية");
          }
        });
      }}
    >
      <h3 className="font-display text-lg font-bold text-ink">شاركنا رأيك</h3>
      <p className="mt-1 text-sm text-muted">تقييمك بيساعد ناس كتير تختار صح</p>

      <div className="mt-5 flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRating(i)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            aria-label={`${i} نجوم`}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`size-7 ${
                i <= (hover || rating)
                  ? "fill-saffron text-saffron"
                  : "fill-white/10 text-white/10"
              } transition-colors`}
              strokeWidth={1}
            />
          </button>
        ))}
        <span className="mr-2 text-sm font-bold text-muted">
          {["", "ضعيف", "مقبول", "جيد", "جامد", "ممتاز"][hover || rating]}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="اسمك"
          className="input-base"
          maxLength={40}
        />
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="رأيك في المنتج…"
          className="input-base"
          maxLength={280}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 rounded-full bg-gradient-to-br from-forest to-forest-deep px-8 py-3.5 text-sm font-bold text-[#04140e] transition hover:brightness-110 disabled:opacity-50"
      >
        {pending ? "جاري النشر…" : "انشر التقييم"}
      </button>
    </form>
  );
}
