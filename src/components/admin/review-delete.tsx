"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export function ReviewDelete({ id, author }: { id: number; author: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const del = async () => {
    if (!confirm(`تحذف تقييم «${author}»؟`)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        toast.success("تم حذف التقييم");
        router.refresh();
      } else {
        toast.error(data.message ?? "حصل خطأ");
      }
    } catch {
      toast.error("مشكلة في الاتصال");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={del}
      disabled={busy}
      className="grid size-9 shrink-0 place-items-center rounded-full text-ink/30 transition hover:bg-clay/10 hover:text-clay disabled:opacity-40"
      aria-label="حذف التقييم"
    >
      <Trash2 className="size-4" />
    </button>
  );
}
