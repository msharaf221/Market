"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export function TrackForm({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = q.trim();
    if (!clean) return;
    router.push(`/track?q=${encodeURIComponent(clean)}`);
  };

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-xl items-center gap-2 rounded-full border-2 border-white/10 bg-surface p-2 shadow-[0_16px_40px_-18px_rgb(27_26_21/0.3)] transition focus-within:border-forest"
    >
      <Search className="mr-2 size-5 shrink-0 text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="اكتب رقم طلبك (QM-123456) أو رقم موبايلك (01xxxxxxxxx)"
        className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted"
        dir="rtl"
      />
      <button
        type="submit"
        disabled={!q.trim()}
        className="shrink-0 rounded-full bg-gradient-to-br from-forest to-forest-deep px-7 py-3.5 text-sm font-bold text-[#04140e] transition hover:brightness-110 disabled:opacity-40"
      >
        تتبع
      </button>
    </form>
  );
}
