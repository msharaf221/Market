"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search } from "lucide-react";

const SUGGESTIONS = ["طماطم بلدي", "عسل", "جبنة رومي", "عيش بلدي", "فراولة", "قهوة", "تمر", "دجاج"];

export function SearchBox() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const currentQ = searchParams.get("q") ?? "";
  const [q, setQ] = useState(currentQ);

  // debounce البحث المباشر
  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== currentQ) {
        startTransition(() => {
          router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search", { scroll: false });
        });
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div>
      <div className="relative mx-auto w-full max-w-2xl">
        <Search className="absolute right-5 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="إيه اللي ناوي تشتريه؟ خضار، عسل، عيش سخن…"
          className="w-full rounded-full border-2 border-white/10 bg-surface py-5 pl-6 pr-14 text-base font-semibold shadow-[0_24px_60px_-24px_rgb(27_26_21/0.35)] outline-none transition placeholder:font-normal placeholder:text-muted focus:border-forest"
        />
      </div>
      <div className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-center gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setQ(s)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
              q === s
                ? "border-forest bg-gradient-to-br from-forest to-forest-deep text-[#04140e]"
                : "border-white/10 bg-surface text-muted hover:border-forest/40 hover:text-forest"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
