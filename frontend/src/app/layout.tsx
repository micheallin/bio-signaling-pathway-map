import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://micheallin.github.io/bio-signaling-pathway-map/";
const BASE_PATH =
  process.env.GITHUB_PAGES === "true"
    ? process.env.PAGES_BASE_PATH || "/bio-signaling-pathway-map"
    : "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "SignalingMap",
  title: {
    default:
      "SignalingMap — 互動式細胞訊息傳遞與免疫協作圖譜 | Cell Signaling & Immunology Atlas",
    template: "%s | SignalingMap",
  },
  description:
    "專為生物醫學實驗室與分生新手打造的免費互動式細胞訊息傳遞與免疫研究平台：涵蓋 27 條經典訊號路徑（TGF-β/SMAD、EGFR/MAPK、PI3K/AKT/mTOR、Wnt、JAK/STAT、NF-κB、鐵死亡、壞死性凋亡／焦亡、衰老、DDR、血管新生、EMT、黏附連接、纖維化、細胞週期、核受體、細胞骨架、表觀遺傳、幹細胞多能性等）、282 個統一蛋白池、12 種免疫細胞誰抓誰／誰找誰戰場、細胞治療與 PD-L1 全機制圖解。",
  keywords: [
    "SignalingMap",
    "細胞訊息傳遞",
    "訊息傳遞路徑",
    "分子生物學",
    "免疫細胞圖鑑",
    "腫瘤微環境",
    "單細胞圖譜",
    "cell signaling pathway",
    "signaling pathway simulator",
    "TGF-beta SMAD pathway",
    "Ferroptosis Necroptosis Senescence DDR",
    "Tumor Angiogenesis EMT Adherens Junction Fibrosis",
    "Cell Cycle Nuclear Receptor Cytoskeleton Epigenetics ESC Pluripotency",
    "EGFR MAPK PI3K AKT mTOR",
    "immunology cell-cell interaction",
    "FACS markers",
    "gene perturbation KO OE",
    "DEG single-cell RNA-seq overlay",
    "MyGene.info",
  ],
  authors: [{ name: "SignalingMap Contributors", url: "https://github.com/micheallin/bio-signaling-pathway-map" }],
  creator: "SignalingMap",
  publisher: "SignalingMap",
  category: "science",
  alternates: {
    canonical: "./",
  },
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "SignalingMap",
    locale: "zh_TW",
    alternateLocale: ["en_US"],
    title:
      "SignalingMap — Interactive Cell Signaling & Immunology Atlas (27 Pathways · 12 Immune Cells)",
    description:
      "Explore 27 canonical cell signaling pathways, 282 unified proteins, and a 12-cell immunology interaction battlefield. Simulate KO/OE perturbations and compare with real DEG / single-cell data — Bilingual ZH/EN.",
    images: [
      {
        url: "og-image.png",
        width: 1200,
        height: 630,
        alt: "SignalingMap — Interactive Cell Signaling & Immunology Atlas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SignalingMap — Interactive Cell Signaling & Immunology Atlas",
    description:
      "27 cell signaling pathways, 282 unified proteins, 12-cell immunology battlefield, live KO/OE perturbation simulator & DEG overlay (ZH/EN).",
    images: ["og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SignalingMap",
  alternateName: "互動式細胞訊息傳遞與免疫協作圖譜",
  url: SITE_URL,
  image: `${SITE_URL}og-image.png`,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (Web Browser)",
  inLanguage: ["zh-Hant", "en"],
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Interactive web platform for exploring 27 canonical cell signaling pathways, 282 unified proteins, 12-cell immune interaction networks, in-silico KO/OE perturbation propagation, and DEG / single-cell RNA-seq overlay comparison.",
  featureList: [
    "Interactive 2D organic cell with clickable organelles and transmembrane receptors",
    "27 canonical intracellular signaling pathways with core/full crosstalk extraction",
    "12-cell Immunology Branch with 28 directional interactions, 7 playbooks, 7 live interventions, Cell Therapy & PD-L1 deep dive",
    "Real-time gene KO/OE perturbation propagation and DEG/ArchMap experimental overlay",
    "Instant Traditional Chinese / English bilingual toggle",
  ],
  sameAs: ["https://github.com/micheallin/bio-signaling-pathway-map"],
};

import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";

const THEME_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem('signalingmap_theme_mode')||'system';var r=m==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;document.documentElement.setAttribute('data-theme',r);document.documentElement.style.colorScheme=r;}catch(e){document.documentElement.setAttribute('data-theme','light');document.documentElement.style.colorScheme='light';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
