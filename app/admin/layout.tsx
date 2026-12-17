import type { Metadata } from "next";
import "@fontsource-variable/alexandria/index.css";
import "../theme.css";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "لوحة التحكم", robots: { index: false, follow: false }, icons: "/icon.png" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
