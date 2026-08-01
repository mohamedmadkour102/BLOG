import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getNovelSettings } from "@/lib/novel";
import "./globals.css";

const novel = getNovelSettings();

export const metadata: Metadata = {
  title: {
    default: novel.title,
    template: `%s | ${novel.title}`,
  },
  description: novel.description,
  openGraph: {
    title: novel.title,
    description: novel.description,
    locale: "ar_SA",
    type: "website",
    siteName: novel.title,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-screen flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
