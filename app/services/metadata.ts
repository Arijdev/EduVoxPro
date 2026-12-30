import type { Metadata } from "next";
import { siteUrl, siteName } from "../metadata";

export const metadata: Metadata = {
  title: "Services & Pricing | EduVoxPro",
  description:
    "Transparent starting prices for websites, apps, add-ons, domain, hosting, and ongoing support. Final quotes are confirmed after a scope review.",
  keywords: [
    "web development services",
    "website pricing India",
    "e-commerce store development",
    "custom web application",
    "EduVoxPro services",
  ],
  authors: [{ name: `${siteName} Team` }],
  openGraph: {
    title: "Services & Pricing | EduVoxPro",
    description:
      "Transparent starting prices for websites, apps, and ongoing support. Final quotes are confirmed after a scope review.",
    url: `${siteUrl}/services`,
    siteName,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Services & Pricing | EduVoxPro",
    description:
      "Transparent starting prices for websites, apps, and ongoing support.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/services",
  },
};
