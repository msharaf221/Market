"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutForm() {
  const router = useRouter();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
      }}
    >
      <button
        type="submit"
        className="flex items-center gap-1.5 rounded-full border border-cream/20 px-4 py-2 text-[13px] font-bold text-cream/80 transition hover:border-saffron hover:text-saffron"
      >
        <LogOut className="size-4" />
        خروج
      </button>
    </form>
  );
}
