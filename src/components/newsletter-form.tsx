"use client";

import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { toast } from "sonner";

export function NewsletterForm() {
  const [email, setEmail] = useState("");

  return (
    <form
      className="mx-auto mt-8 flex w-full max-w-md items-center gap-2 rounded-full border border-white/20 bg-white/10 p-1.5 backdrop-blur"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          toast.error("اكتب بريد إلكتروني صحيح");
          return;
        }
        toast.success("تم الاشتراك بنجاح", {
          description: "هتوصلك عروضنا الأسبوعية قبل أي حد",
        });
        setEmail("");
      }}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-cream">
        <Mail className="size-4.5" />
      </span>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="بريدك الإلكتروني"
        className="min-w-0 flex-1 bg-transparent px-2 text-sm text-cream placeholder:text-cream/50 focus:outline-none"
        dir="rtl"
      />
      <button
        type="submit"
        className="flex shrink-0 items-center gap-1.5 rounded-full bg-saffron px-5 py-2.5 text-sm font-bold text-forest-deep transition hover:bg-cream"
      >
        اشترك
        <Send className="size-4" />
      </button>
    </form>
  );
}
