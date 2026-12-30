import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { siteUrl, siteName, siteTitle, siteDescription } from "./metadata";

const AuthModal = dynamic(
  () => import("@/components/AuthModal").then((m) => m.AuthModal),
  { ssr: false }
);
const CheckoutModal = dynamic(
  () => import("@/components/CheckoutModal").then((m) => m.CheckoutModal),
  { ssr: false }
);

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  keywords: [
    "engineering certifications",
    "verifiable credentials",
    "agentic AI certification",
    "full-stack developer certification",
    "free web development course",
    "AI prompt engineering course",
    "EduVoxPro",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteTitle,
    description:
      "Master production engineering with structured tracks, 80%+ assessments, and instantly verifiable certificates.",
    url: siteUrl,
    siteName,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "EduVoxPro | Engineering Certifications & Credentials",
    description:
      "Structured engineering tracks with rigorous assessments and verifiable certificates from EduVoxPro.",
  },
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
  category: "education",
  other: {
    "link:preconnect:razorpay-api": `<link rel="preconnect" href="https://api.razorpay.com" crossorigin>`,
    "link:preconnect:razorpay-checkout": `<link rel="preconnect" href="https://checkout.razorpay.com" crossorigin>`,
    "link:preconnect:cloudflare-insights": `<link rel="preconnect" href="https://cloudflareinsights.com" crossorigin>`,
    "link:preconnect:static-cloudflare": `<link rel="preconnect" href="https://static.cloudflareinsights.com" crossorigin>`,
    "link:preconnect:vercel-insights": `<link rel="preconnect" href="https://vitals.vercel-insights.com" crossorigin>`,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: siteName,
  alternateName: "EduVoxPro Institute of Technical Mastery",
  url: siteUrl,
  logo: `${siteUrl}/eduvoxpro-logo.svg`,
  description:
    "EduVoxPro delivers structured engineering certification tracks with rigorous assessments and verifiable credentials.",
  sameAs: [siteUrl, "https://eduboxpro.in"],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@eduvoxpro.dev",
      availableLanguage: ["en"],
    },
  ],
};

// Always default to Light Mode for new visitors; respect explicit saved dark preference without flash
const themeInitScript = `
  try {
    var saved = localStorage.getItem('eduvoxpro-theme');
    var theme = saved === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
    document.documentElement.style.colorScheme = 'light';
  }
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="bg-canvas text-ink min-h-screen flex flex-col selection:bg-accent/20 selection:text-ink antialiased print:min-h-0 print:block"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <AuthProvider>
          <Navbar />
          <main className="site-main flex-1 print:block">
            <DataProvider>
              {children}
              <CheckoutModal />
            </DataProvider>
          </main>
          <Footer />
          <AuthModal />
          <SpeedInsights />
          <Script
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5951565701291988"
            strategy="lazyOnload"
            crossOrigin="anonymous"
          />
        </AuthProvider>
      </body>
    </html>
  );
}
