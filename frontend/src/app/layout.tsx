import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignalingMap — 互動式細胞訊息傳遞模擬與單細胞圖譜比對平台",
  description:
    "專為實驗室新人與生醫研究者設計：選擇器官與細胞類型檢視 Pathway、即時模擬基因 KO/OE 擾動、串接 MyGene.info 註解，並匯入 DEG CSV 或單細胞 ArchMap/scArches 結果疊圖比對。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
