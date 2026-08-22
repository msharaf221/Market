"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";

export function LoginForm({ demo }: { demo: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          router.push("/admin");
          router.refresh();
        } else {
          toast.error(data.message ?? "كلمة المرور مش صحيحة");
        }
      } catch {
        toast.error("مشكلة في الاتصال — جرب تاني");
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="relative">
        <KeyRound className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="password"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="كلمة المرور"
          className="input-base pr-11"
        />
      </div>
      <button
        type="submit"
        disabled={pending || !password}
        className="w-full rounded-full bg-gradient-to-br from-forest to-forest-deep py-4 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgb(16_185_129/0.55)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50"
      >
        {pending ? "جاري التحقق…" : "دخول اللوحة"}
      </button>
      {demo && (
        <p className="rounded-xl border border-black/[0.08] bg-elevated px-4 py-3 text-center text-[12px] font-semibold text-muted">
          وضع تجريبي — كلمة المرور:{" "}
          <b className="font-mono text-ink" dir="ltr">
            admin123
          </b>
        </p>
      )}
    </form>
  );
}
