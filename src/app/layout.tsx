import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { FarmDataProvider } from "@/components/FarmDataProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "قطيعي | Qati3i",
  description: "منصة مبسطة وعملية لإدارة المزارع والقطعان",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        <AppProvider>
          <FarmDataProvider>
            <AppShell>{children}</AppShell>
          </FarmDataProvider>
        </AppProvider>
      </body>
    </html>
  );
}