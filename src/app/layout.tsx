import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "sonner";
// خطوط self-hosted (npm) — مفيش أي اعتماد على Google Fonts وقت البناء
import "@fontsource/almarai/300.css";
import "@fontsource/almarai/400.css";
import "@fontsource/almarai/700.css";
import "@fontsource/almarai/800.css";
import "@fontsource/almarai/arabic-300.css";
import "@fontsource/almarai/arabic-400.css";
import "@fontsource/almarai/arabic-700.css";
import "@fontsource/almarai/arabic-800.css";
import "@fontsource/ibm-plex-sans-arabic/300.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-300.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-500.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import { CartDrawer } from "@/components/cart";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = GeistSans;

export const metadata: Metadata = {
  title: {
    default: "قناوي ماركت | بقالة طازجة توصل لباب بيتك",
    template: "%s | قناوي ماركت",
  },
  description:
    "قناوي ماركت — متجر بقالة مصري حديث. خضروات وفاكهة طازجة، ألبان وأجبان، مخبوزات، وتوصيل خلال ساعتين داخل القاهرة والجيزة.",
  keywords: ["بقالة", "ماركت", "خضروات طازجة", "توصيل بقالة", "قناوي"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cn("font-sans", geist.variable)}>
      <body className="grain min-h-screen bg-cream text-ink antialiased">
        <SiteHeader />
        <main className="min-h-[60vh]">{children}</main>
        <SiteFooter />
        <CartDrawer />
        <Toaster
          theme="light"
          position="bottom-center"
          dir="rtl"
          toastOptions={{
            style: {
              fontFamily: "var(--font-body)",
              borderRadius: "14px",
              background: "#ffffff",
              border: "1px solid rgba(23,35,26,0.1)",
              color: "#17231a",
              boxShadow: "0 16px 40px -20px rgba(18,48,27,0.3)",
            },
          }}
        />
      </body>
    </html>
  );
}
