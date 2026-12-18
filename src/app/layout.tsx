import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "DropWallet Japan",
  description:
    "Hunt Tokyo pop-ups, limited drops, character collabs, and konbini exclusives.",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icons/icon-source.png", type: "image/png" }],
    apple: [{ url: "/icons/icon-source.png", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "DropWallet Japan",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF5E6C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${plusJakarta.variable} ${notoSansJp.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
