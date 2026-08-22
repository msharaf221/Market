import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { getCategoriesPlain } from "@/lib/admin-data";

export const metadata = { title: "إضافة منتج" };

export default async function NewProductPage() {
  const categories = await getCategoriesPlain();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-forest-deep">منتج جديد</h1>
          <p className="mt-1 text-[13px] text-ink/50">املأ البيانات والمنتج هيظهر في المتجر على طول</p>
        </div>
        <Link
          href="/admin/products"
          className="flex items-center gap-1.5 text-sm font-bold text-ink/50 transition hover:text-forest"
        >
          <ArrowRight className="size-4" />
          رجوع للقائمة
        </Link>
      </div>
      <ProductForm product={null} categories={categories} />
    </div>
  );
}
