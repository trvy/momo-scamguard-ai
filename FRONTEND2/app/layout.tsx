import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScamGuard AI",
  description: "AI-powered scam detection and payment intelligence",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}