import type { Metadata, Viewport } from "next";
import "./globals.css";
import TabNav from "@/components/TabNav";

export const metadata: Metadata = {
  title: "SnapCal",
  description: "Snap a photo of your food — Claude estimates calories and macros and tracks them over time.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-100 font-sans text-stone-900 antialiased">
        <main className="mx-auto max-w-lg px-4 pb-24 pt-6">{children}</main>
        <TabNav />
      </body>
    </html>
  );
}
