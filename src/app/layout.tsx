
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "قطيعي | Qati3i",
  description: "منصة متكاملة لإدارة المزارع والقطعان",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
