import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "SignalingMap — Interactive Cell Signaling & Immunology Map",
  description:
    "Interactive cell signaling pathway simulator, 12-cell immunology interaction atlas, MyGene.info lookup, and DEG / single-cell overlay platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
