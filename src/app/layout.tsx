import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

const TITLE_EN =
  "Health Engine · The Nature of Health, Life Optimization, Biological Balance & Human Flourishing";
const TITLE_ZH = "健康引擎 · 健康、生命优化、生物平衡与人类繁盛的本质";
const DESC =
  "A civilization-scale, bilingual exploration of health — not as the absence of disease, but as dynamic biological balance. Cells, metabolism, the nervous system, sleep, nutrition, movement, immunity, aging, environment and AI medicine, modeled as one self-organizing energy-information-biological ecosystem that sustains complexity across time.";

export const metadata: Metadata = {
  metadataBase: new URL("https://health-engine.psyverse.fun"),
  title: `${TITLE_EN} | ${TITLE_ZH}`,
  description: DESC,
  keywords: [
    "health", "biology", "metabolism", "mitochondria", "ATP", "cellular health", "homeostasis",
    "immune system", "inflammation", "longevity", "aging", "senescence", "DNA repair", "stem cells",
    "nervous system", "neuroplasticity", "dopamine", "serotonin", "mental health", "stress",
    "sleep", "circadian rhythm", "recovery", "nutrition", "fasting", "gut microbiome", "hydration",
    "exercise", "movement", "cardiovascular health", "VO2 max", "hormones",
    "AI medicine", "personalized medicine", "gene editing", "digital twin", "wearables",
    "preventive medicine", "evolutionary mismatch", "systems biology", "human flourishing", "wellness",
    "健康", "生物学", "新陈代谢", "线粒体", "ATP", "细胞健康", "稳态", "免疫系统", "炎症",
    "长寿", "衰老", "细胞衰老", "DNA修复", "干细胞", "神经系统", "神经可塑性", "多巴胺", "血清素",
    "心理健康", "压力", "睡眠", "昼夜节律", "恢复", "营养", "禁食", "肠道菌群", "运动",
    "心血管健康", "激素", "AI医疗", "个性化医疗", "基因编辑", "数字孪生", "可穿戴设备",
    "预防医学", "进化失配", "系统生物学", "人类繁盛",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/", "x-default": "/" } },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Health Engine · 健康引擎 — The Nature of Health" }],
    title: TITLE_EN,
    description:
      "From cell to civilization. A bilingual atlas of health — metabolism, the mind, sleep, nutrition, movement, immunity, aging, environment, AI medicine, and the unified model of biological balance.",
    url: "https://health-engine.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: TITLE_EN,
    description: "Health is not the absence of disease. A bilingual exploration of the body as a self-organizing, self-repairing, energy-information ecosystem in dynamic balance.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#04090b" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Manrope:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: TITLE_EN,
              alternateName: TITLE_ZH,
              description: DESC,
              url: "https://health-engine.psyverse.fun/",
              inLanguage: ["en", "zh-CN"],
              author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
              publisher: { "@type": "Organization", name: "Psyverse", url: "https://psyverse.fun/" },
            }),
          }}
        />
      </head>
      <body className="bg-void-950 text-ghost-100 antialiased">
        {children}
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
