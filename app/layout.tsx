import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "لوحة إدارة APG | الشركة العربية للزجاج الدوائي",
  description: "منصة الإدارة المؤسسية للشركة العربية للزجاج الدوائي",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
