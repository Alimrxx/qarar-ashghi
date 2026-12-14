import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Amiri, Vazirmatn } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { Nav, Footer } from "@/components/chrome";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: "variable",
  variable: "--font-vazirmatn",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "قرار عاشقی | ویژه‌برنامهٔ ماه رجب",
  description:
    "قرار عاشقی — ویژه‌برنامهٔ ماه مبارک رجب؛ ذکرشمار روزانه، تقویم و تاریخچه، گزارش پیشرفت، اعمال و مناسبت‌های ماه رجب.",
  keywords: ["قرار عاشقی", "ماه رجب", "ذکرشمار", "تقویم قمری", "اعمال ماه رجب"],
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "قرار عاشقی" },
  icons: { icon: "/icons/icon-192.svg", apple: "/icons/icon-192.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-theme="light"
      className={`${vazirmatn.variable} ${amiri.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <StoreProvider>
          <PwaRegister />
          <Nav />
          <div className="flex min-h-dvh flex-col pt-16">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
