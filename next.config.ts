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
    unoptimized: true,
  },
};

export default nextConfig;
