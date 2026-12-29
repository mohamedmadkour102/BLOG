import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { localeDir } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import "./globals.css";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ahmedmadkour.vercel.app"),
  title: {
    default: "أحمد مدكور — باحث ومفكر",
    template: "%s | أحمد مدكور",
  },
  description: "موقع الباحث والمفكر والمدرس الأكاديمي أحمد مدكور: اقرأ عرب التية والكرسي الإبراهيمي المقدس.",
  openGraph: {
    title: "أحمد مدكور — باحث ومفكر",
    description: "اقرأ عرب التية والكرسي الإبراهيمي المقدس.",
    locale: "ar_SA",
    type: "website",
    images: ["/images/author-portrait.jpg"],
    siteName: "أحمد مدكور",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3eee4",
};

const themeScript = `
try {
  var stored = localStorage.getItem('blog-theme');
  var dark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) document.documentElement.classList.add('dark');
  var prefs = JSON.parse(localStorage.getItem('blog-read-prefs') || 'null');
  if (prefs && prefs.scale && prefs.leading && prefs.width) {
    document.documentElement.dataset.readScale = prefs.scale;
    document.documentElement.dataset.readLeading = prefs.leading;
    document.documentElement.dataset.readWidth = prefs.width;
  }
} catch (e) {}
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      className={`${amiri.variable} ${plex.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
