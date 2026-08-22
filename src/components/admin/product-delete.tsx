"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export function ProductDelete({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const del = async () => {
    if (!confirm(`متأكد إنك عايز تحذف «${name}»؟ لاقيصه عن ده.`)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        toast.success("تم حذف المنتج");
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
      className="grid size-9 place-items-center rounded-full text-ink/35 transition hover:bg-clay/10 hover:text-clay disabled:opacity-40"
      aria-label={`حذف ${name}`}
    >
      <Trash2 className="size-4" />
    </button>
  );
}
