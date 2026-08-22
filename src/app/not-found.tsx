import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <span className="grid size-24 place-items-center rounded-full bg-elevated text-forest/50">
        <ShoppingBasket className="size-12" strokeWidth={1.4} />
      </span>
      <p className="mt-8 font-display text-7xl font-extrabold text-forest/15">404</p>
      <h1 className="mt-2 font-display text-2xl font-extrabold text-ink">
        الصفحة دي مش على الرف
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-7 text-muted">
        يمكن الرابط اتكتب غلط أو الصفحة اتنقلت. خد لفة في الأقسام وهتلاقي اللي
        بتدور عليه.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className="rounded-full bg-gradient-to-br from-forest to-forest-deep px-8 py-4 text-sm font-bold text-[#04140e] transition hover:brightness-110"
        >
          تسوق المنتجات
        </Link>
        <Link
          href="/"
          className="rounded-full border-2 border-white/10 bg-surface px-8 py-[14px] text-sm font-bold text-espresso transition hover:border-forest hover:text-forest"
        >
          الرئيسية
        </Link>
      </div>
    </div>
  );
}
