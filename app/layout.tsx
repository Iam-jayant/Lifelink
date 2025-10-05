import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LifeLink - Connecting Lives, Saving Futures",
  description: "Comprehensive healthcare platform for organ donation, blood donation, and health records management",
  keywords: ["healthcare", "organ donation", "blood donation", "health records", "medical platform"],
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

