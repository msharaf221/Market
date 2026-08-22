"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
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
        <KeyRound className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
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
        className="w-full rounded-full bg-forest py-4 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgb(29_77_56/0.6)] transition hover:bg-forest-deep active:scale-[0.99] disabled:opacity-50"
      >
        {pending ? "جاري التحقق…" : "دخول اللوحة"}
      </button>
      {demo && (
        <p className="rounded-xl bg-sand/70 px-4 py-3 text-center text-[12px] font-semibold text-ink/60">
          وضع تجريبي — كلمة المرور: <b className="font-mono" dir="ltr">admin123</b>
        </p>
      )}
    </form>
  );
}
