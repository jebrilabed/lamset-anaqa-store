import type { Metadata } from "next";
import { Tajawal, Cormorant_Garamond, Plus_Jakarta_Sans, Amiri } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  weight: ["300", "400", "500", "700"],
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic-serif",
  weight: ["400", "700"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "لمسة أناقة | Lamset Anaqa — Luxury Women's Fashion",
    template: "%s | لمسة أناقة • Lamset Anaqa",
  },
  description:
    "متجر لمسة أناقة للأزياء النسائية الراقية — فساتين سهرة، بدلات رسمية مفصّلة، وإطلالات عصرية مع خدمة الدفع عند الاستلام.",
  openGraph: {
    title: "لمسة أناقة | Lamset Anaqa",
    description: "Luxury Women's Fashion Boutique — Effortless elegance delivered to your door.",
    type: "website",
  },
};

const initScript = `
(function() {
  try {
    var theme = localStorage.getItem('lamset_theme');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body
        suppressHydrationWarning
        className={`${tajawal.variable} ${amiri.variable} ${cormorant.variable} ${jakarta.variable} font-sans antialiased selection:bg-plum-700 selection:text-white`}
      >
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
