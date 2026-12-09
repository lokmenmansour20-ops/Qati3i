import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { FarmDataProvider } from "@/components/FarmDataProvider";
import { AppShell } from "@/components/AppShell";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "قطيعي | Qati3i",
  description: "منصة مبسطة وعملية لإدارة المزارع والقطعان",
  icons: {
    icon: "/brand-icon.png",
    shortcut: "/brand-icon.png",
    apple: "/brand-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <body className="font-sans antialiased selection:bg-green-200 selection:text-green-950">
        <AppProvider>
          <FarmDataProvider>
            <AppShell>{children}</AppShell>
          </FarmDataProvider>
        </AppProvider>
      </body>
    </html>
  );
}