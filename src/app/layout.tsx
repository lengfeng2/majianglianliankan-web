import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "麻将连连看",
  description: "一款经典的麻将连连看在线消除游戏",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
