import { CheckCircle2, CreditCard, Package } from "lucide-react";
import { CheckoutForm } from "@/components/checkout-form";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export const metadata = { title: "إتمام الطلب" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Reveal>
        <div className="mb-9">
          <p className="flex items-center gap-2 text-sm font-bold text-clay">
            <span className="h-px w-8 bg-clay" />
            خطوة أخيرة
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            إتمام الطلب
          </h1>

          {/* steps */}
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-bold sm:gap-3">
            {[
              { icon: Package, label: "سلة التسوق", state: "done" },
              { icon: CreditCard, label: "البيانات والدفع", state: "current" },
              { icon: CheckCircle2, label: "تأكيد الطلب", state: "next" },
            ].map((s, i) => (
              <div key={s.label} className="flex items-center gap-2 sm:gap-3">
                {i > 0 && <span className="h-px w-6 bg-white/10 sm:w-10" />}
                <span
                  className={`flex items-center gap-2 rounded-full px-4 py-2 ${
                    s.state === "current"
                      ? "bg-gradient-to-br from-forest to-forest-deep text-[#04140e] shadow"
                      : s.state === "done"
                        ? "bg-forest/10 text-forest"
                        : "bg-surface text-muted"
                  }`}
                >
                  <s.icon className="size-4" />
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <CheckoutForm />
      </Reveal>
    </div>
  );
}
