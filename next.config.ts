import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // سماح لـ dev resources (HMR) من مضيف المعاينة
  allowedDevOrigins: ["*.e2b.app"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
    // في بيئة Dev: المتصفح بيحمل صور Pexels مباشرة (بدون تمرير عبر السيرفر)
    // في الإنتاج تقدر تشيلها لتفعيل الـ optimization
    // Dev keeps the direct browser load (see the note above). Production uses the
    // built-in optimizer, so the hero and story photos are served as AVIF/WebP at the
    // size the layout actually asks for instead of the full 365KB JPEG.
    unoptimized: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;
