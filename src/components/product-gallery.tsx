"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function ProductGallery({
  images,
  name,
  badge,
}: {
  images: string[];
  name: string;
  badge: string | null;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="lg:sticky lg:top-28">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-white/[0.07] bg-elevated shadow-[0_20px_60px_-30px_rgb(27_26_21/0.3)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={images[active]}
              alt={name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        {badge && (
          <span className="absolute right-4 top-4 z-10 rounded-full bg-saffron px-3.5 py-1.5 text-xs font-bold text-ink shadow">
            {badge}
          </span>
        )}
        <span className="absolute bottom-4 left-4 z-10 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">
          {active + 1} / {images.length}
        </span>
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`صورة ${i + 1}`}
              className={`relative aspect-square w-20 overflow-hidden rounded-2xl border-2 bg-elevated transition sm:w-24 ${
                active === i
                  ? "border-forest shadow-[0_8px_20px_-8px_rgb(16_185_129/0.45)]"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={img} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
