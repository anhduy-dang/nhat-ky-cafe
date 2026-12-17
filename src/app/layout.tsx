import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Patrick_Hand } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-giao-dien",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-tay",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nhật ký cafe",
  description: "Ly nào ngon, ghi lại ly đó.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#886828",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${patrickHand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
