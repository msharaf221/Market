import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ProductDelete } from "@/components/admin/product-delete";
import { ProductForm } from "@/components/admin/product-form";
import { getCategoriesPlain, getProductFull } from "@/lib/admin-data";

export const metadata = { title: "تعديل منتج" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  const [product, categories] = await Promise.all([getProductFull(productId), getCategoriesPlain()]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-forest-deep">تعديل: {product.name}</h1>
          <p className="mt-1 text-[13px] text-ink/50">
            الرابط: <span className="font-mono" dir="ltr">{product.slug}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ProductDelete id={product.id} name={product.name} />
          <Link
            href="/products"
            className="rounded-full border-2 border-ink/10 bg-white px-5 py-2.5 text-[13px] font-bold text-ink/60 transition hover:border-forest hover:text-forest"
          >
            عرض في المتجر
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center gap-1.5 text-sm font-bold text-ink/50 transition hover:text-forest"
          >
            <ArrowRight className="size-4" />
            رجوع
          </Link>
        </div>
      </div>
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
