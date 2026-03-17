import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Market Hot Radar",
  description: "市场热点分析展示与主题追踪工作台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
