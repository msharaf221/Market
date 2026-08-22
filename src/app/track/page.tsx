import Link from "next/link";
import { PackageSearch, SearchX } from "lucide-react";
import { OrderCard } from "@/components/order-card";
import { TrackForm } from "@/components/track-form";
import { Reveal } from "@/components/motion";
import { trackOrders } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "تتبع طلبك" };

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const result = q ? await trackOrders(q) : null;
  const searched = !!result && result.kind !== "idle";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <Reveal>
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-[13px] font-bold text-forest shadow-sm">
            <PackageSearch className="size-4 text-saffron" />
            اتابع طلبك لحظة بلحظة
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold text-forest-deep sm:text-4xl">
            فين طلبك دلوقتي؟
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink/55">
            اكتب رقم الطلب اللي وصلك بعد التأكيد، أو رقم الموبايل اللي طلبت عليه
            — وهتشوف كل طلباتك وحالتها.
          </p>
          <div className="mt-7 flex justify-center">
            <TrackForm defaultValue={q ?? ""} />
          </div>
        </div>
      </Reveal>

      {searched && (
        <Reveal delay={0.1}>
          {result!.orders.length === 0 ? (
            <div className="mt-12 flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-ink/15 bg-white/70 py-20 text-center">
              <span className="grid size-20 place-items-center rounded-full bg-sand text-forest/50">
                <SearchX className="size-9" strokeWidth={1.5} />
              </span>
              <h2 className="font-display text-xl font-bold">
                {result!.kind === "invalid"
                  ? "رقم غير واضح"
                  : "مفيش طلبات بالمعلومات دي"}
              </h2>
              <p className="max-w-sm text-sm leading-6 text-ink/50">
                {result!.kind === "invalid"
                  ? "اكتب رقم طلب بيبدأ بـ QM- (زي ما وصلك بعد التأكيد)، أو رقم موبايل 11 رقم بيبدأ بـ 01."
                  : "تأكد إنك كتبته صح — رقم الطلب بيبدأ بـ QM-، ورقم الموبايل 11 رقم بيبدأ بـ 01. لو لسه مخلصتش طلبك، ابدأ التسوق الأول."}
              </p>
              <Link
                href="/products"
                className="mt-2 rounded-full bg-forest px-7 py-3 text-sm font-bold text-white transition hover:bg-forest-deep"
              >
                تسوق دلوقتي
              </Link>
            </div>
          ) : (
            <div className="mt-12 space-y-6">
              <p className="text-sm font-bold text-ink/55">
                {result!.orders.length === 1
                  ? "لقت طلبك — ده حالته:"
                  : `كل طلباتك (${result!.orders.length} طلب) — الأحدث أول: `}
              </p>
              {result!.orders.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </div>
          )}
        </Reveal>
      )}
    </div>
  );
}
