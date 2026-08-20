import type { Metadata } from "next";
import { Almarai, IBM_Plex_Sans_Arabic, Geist } from "next/font/google";
import { Toaster } from "sonner";
import { CartDrawer } from "@/components/cart";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["300", "400", "700", "800"],
  variable: "--font-almarai",
  display: "swap",
});

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "قناوي ماركت | بقالة طازجة توصل لباب بيتك",
    template: "%s | قناوي ماركت",
  },
  description:
    "قناوي ماركت — متجر بقالة مصري أصيل. خضروات وفاكهة طازجة، ألبان وأجبان بلدي، مخبوزات سخنة كل ساعة، وتوصيل خلال ساعتين داخل القاهرة والجيزة.",
  keywords: ["بقالة", "ماركت", "خضروات طازجة", "توصيل بقالة", "قناوي"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cn("font-sans", geist.variable)}>
      <body className={`${almarai.variable} ${plex.variable} grain min-h-screen`}>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <CartDrawer />
        <Toaster
          position="bottom-center"
          dir="rtl"
          toastOptions={{
            style: {
              fontFamily: "var(--font-body)",
              borderRadius: "16px",
            },
          }}
        />
      </body>
    </html>
  );
}
