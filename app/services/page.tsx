"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  getLocalizedPricingConfig,
  type LocalizedPricingConfig,
} from "@/lib/localized-pricing-client";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Info,
  Layers,
  Puzzle,
  Server,
  Sparkles,
} from "lucide-react";

type LocalizedConfig = {
  currency: string;
  symbol: string;
  decimals: number;
  country: string;
  localizedBase99: number;
};

type PriceSpec = {
  minInr: number;
  maxInr?: number;
  suffix?: string;
};

type PackageItem = {
  name: string;
  price: PriceSpec;
  description: string;
  image: string;
  imageAlt: string;
  badge?: string;
};

type PricingRow = {
  name: string;
  price: PriceSpec;
  description: string;
};

const STARTING_PACKAGES: PackageItem[] = [
  {
    name: "Landing page",
    price: { minInr: 2000 },
    description: "Single page, responsive design, contact form.",
    image: "/images/services/landing-page.jpg",
    imageAlt:
      "Preview of a single-page landing page with hero section and contact form",
  },
  {
    name: "Business website",
    price: { minInr: 10000 },
    description: "Up to 5 pages, responsive design, basic SEO setup.",
    image: "/images/services/business-website.jpg",
    imageAlt:
      "Preview of a multi-page business website with navigation and service cards",
    badge: "Popular",
  },
  {
    name: "E-commerce store",
    price: { minInr: 30000 },
    description: "Product catalogue, cart, checkout, admin panel.",
    image: "/images/services/ecommerce-store.jpg",
    imageAlt:
      "Preview of an e-commerce store with product catalogue, cart, and checkout",
  },
  {
    name: "Custom web application",
    price: { minInr: 60000, suffix: "and up" },
    description: "Tailored features, scoped after requirements review.",
    image: "/images/services/custom-web-app.jpg",
    imageAlt:
      "Preview of a custom web application dashboard with analytics and data tables",
  },
];

const ADDONS: PricingRow[] = [
  {
    name: "Extra page",
    price: { minInr: 500, suffix: "each" },
    description: "Additional page beyond package limit.",
  },
  {
    name: "Animated landing page",
    price: { minInr: 4000 },
    description:
      "Scroll-triggered animations, interactive transitions, and custom motion effects.",
  },
  {
    name: "Database setup",
    price: { minInr: 2000 },
    description:
      "Structured data storage design and configuration (MySQL, MongoDB, or Supabase).",
  },
  {
    name: "Backend or API development",
    price: { minInr: 5000, suffix: "and up" },
    description: "Server logic, REST or GraphQL APIs, authentication.",
  },
  {
    name: "Admin panel",
    price: { minInr: 4000 },
    description: "Dashboard for managing content, users, and orders.",
  },
  {
    name: "Payment gateway integration",
    price: { minInr: 3000 },
    description: "Razorpay, Stripe, or PayU setup with secure checkout.",
  },
  {
    name: "Email integration",
    price: { minInr: 1500 },
    description:
      "Transactional email (order confirmations, enquiries) and newsletter setup.",
  },
  {
    name: "Google Ads connection",
    price: { minInr: 2500 },
    description:
      "Conversion tracking, Google Analytics setup, and campaign linking.",
  },
  {
    name: "SEO optimisation",
    price: { minInr: 4000 },
    description: "Keyword research, meta tags, sitemap, Search Console setup.",
  },
  {
    name: "Third-party integrations",
    price: { minInr: 2000, suffix: "each" },
    description:
      "CRM, WhatsApp chat, Google Maps, calendar, or social media feeds.",
  },
  {
    name: "Mobile app (Android and iOS)",
    price: { minInr: 40000, suffix: "and up" },
    description: "Cross-platform app built on the website backend.",
  },
];

const DOMAIN_HOSTING_SUPPORT: PricingRow[] = [
  {
    name: "Domain registration",
    price: { minInr: 800, maxInr: 1200, suffix: "per year" },
    description: "Billed at registrar cost.",
  },
  {
    name: "Hosting setup",
    price: { minInr: 1500, suffix: "one time" },
    description: "Server configuration, SSL certificate, and deployment.",
  },
  {
    name: "Hosting (yearly)",
    price: { minInr: 4000, maxInr: 12000, suffix: "per year" },
    description:
      "Managed hosting with backups; depends on traffic and resources.",
  },
  {
    name: "Maintenance",
    price: { minInr: 2000, suffix: "per month" },
    description: "Updates, security patches, uptime monitoring, and minor edits.",
  },
  {
    name: "Support",
    price: { minInr: 1000, suffix: "per month" },
    description: "Email and chat support with defined response times.",
  },
];

const PRICING_NOTES = [
  "All prices are starting points, exclusive of applicable taxes.",
  "Add-on prices are added to the selected package price.",
  "Domain and hosting fees are billed separately at provider cost.",
  "Final quotations depend on project scope and are confirmed in writing before work begins.",
];

function formatAmount(amountInr: number, localized: LocalizedConfig | null): string {
  if (!localized) {
    return `₹${amountInr.toLocaleString("en-IN")}`;
  }
  const localizedSubunits = Math.round(amountInr * (localized.localizedBase99 / 99));
  const value = localizedSubunits / Math.pow(10, localized.decimals);
  return `${localized.symbol}${value.toLocaleString()}`;
}

function formatPriceSpec(spec: PriceSpec, localized: LocalizedConfig | null): string {
  const minFormatted = formatAmount(spec.minInr, localized);
  const base =
    spec.maxInr !== undefined
      ? `${minFormatted} to ${formatAmount(spec.maxInr, localized)}`
      : minFormatted;
  return spec.suffix ? `${base} ${spec.suffix}` : base;
}

function PricingTable({
  rows,
  firstColumnLabel,
  caption,
  localized,
  isLoadingPrice,
}: {
  rows: PricingRow[];
  firstColumnLabel: string;
  caption: string;
  localized: LocalizedConfig | null;
  isLoadingPrice: boolean;
}) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block gloss-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="border-b border-border bg-surface-alt/70">
                <th
                  scope="col"
                  className="py-3.5 px-6 text-xs font-mono font-bold uppercase tracking-[0.08em] text-ink-subtle w-[28%]"
                >
                  {firstColumnLabel}
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-xs font-mono font-bold uppercase tracking-[0.08em] text-ink-subtle w-[24%]"
                >
                  Price
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-xs font-mono font-bold uppercase tracking-[0.08em] text-ink-subtle w-[48%]"
                >
                  Description
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr
                  key={row.name}
                  className="hover:bg-surface-alt/40 transition-colors"
                >
                  <td className="py-4 px-6 text-sm font-bold text-ink align-top">
                    {row.name}
                  </td>
                  <td className="py-4 px-6 text-sm font-mono font-bold text-accent whitespace-nowrap align-top">
                    {isLoadingPrice ? (
                      <span className="animate-pulse bg-surface-alt h-5 w-24 inline-block rounded-md" />
                    ) : (
                      formatPriceSpec(row.price, localized)
                    )}
                  </td>
                  <td className="py-4 px-6 text-sm text-ink-muted leading-relaxed align-top">
                    {row.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="md:hidden space-y-3">
        {rows.map((row) => (
          <article key={row.name} className="gloss-card p-4 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-extrabold text-ink">{row.name}</h3>
              {isLoadingPrice ? (
                <span className="animate-pulse bg-surface-alt h-5 w-20 inline-block rounded-full shrink-0" />
              ) : (
                <span className="gloss-badge-blue px-2.5 py-0.5 text-xs font-mono font-bold shrink-0">
                  {formatPriceSpec(row.price, localized)}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              {row.description}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

export default function ServicesPage() {
  const [localized, setLocalized] = useState<LocalizedConfig | null>(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(true);

  useEffect(() => {
    let active = true;
    getLocalizedPricingConfig().then((data) => {
      if (!active) return;
      if (data) {
        setLocalized(data as LocalizedPricingConfig);
      }
      setIsLoadingPrice(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-20 space-y-14">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Web &amp; App Development</span>
            </span>
            {!isLoadingPrice && localized && (
              <span className="gloss-badge-green px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.08em]">
                <Globe className="w-3 h-3" aria-hidden="true" />
                <span>
                  {localized.currency} ({localized.country})
                </span>
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight leading-tight">
            Services &amp; Pricing
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Transparent starting prices for websites, apps, and ongoing support. Final quotes are confirmed after a scope review.
          </p>
        </div>
        <Link
          href="/contact"
          className="gloss-btn-primary px-5 py-2.5 text-sm shrink-0 self-start sm:self-auto"
        >
          <span>Request a Quote</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </header>

      {/* Starting Packages */}
      <section aria-labelledby="starting-packages-heading" className="space-y-6">
        <div className="space-y-1.5">
          <span className="gloss-badge-green px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Core Offerings</span>
          </span>
          <h2
            id="starting-packages-heading"
            className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight"
          >
            Starting Packages
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STARTING_PACKAGES.map((pkg) => (
            <article
              key={pkg.name}
              className="gloss-card p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-surface-alt">
                  <Image
                    src={pkg.image}
                    alt={pkg.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-ink leading-snug">
                      {pkg.name}
                    </h3>
                    {pkg.badge && (
                      <span className="gloss-badge-green px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <div className="text-2xl sm:text-3xl font-extrabold font-mono text-accent tracking-tight">
                    {isLoadingPrice ? (
                      <span className="animate-pulse bg-surface-alt h-8 w-28 inline-block rounded-lg" />
                    ) : (
                      formatPriceSpec(pkg.price, localized)
                    )}
                  </div>

                  <p className="text-sm text-ink-muted leading-relaxed">
                    {pkg.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Link
                  href="/contact"
                  className="gloss-btn-secondary w-full py-2.5 px-4 text-xs sm:text-sm"
                >
                  <span>Enquire</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Add-ons and Integrations */}
      <section aria-labelledby="addons-heading" className="space-y-6">
        <div className="space-y-1.5">
          <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            <Puzzle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Modular Extensions</span>
          </span>
          <h2
            id="addons-heading"
            className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight"
          >
            Add-ons &amp; Integrations
          </h2>
        </div>

        <PricingTable
          rows={ADDONS}
          firstColumnLabel="Add-on"
          caption="Add-ons and integrations pricing"
          localized={localized}
          isLoadingPrice={isLoadingPrice}
        />
      </section>

      {/* Domain, Hosting and Support */}
      <section aria-labelledby="domain-hosting-heading" className="space-y-6">
        <div className="space-y-1.5">
          <span className="gloss-badge-green px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            <Server className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Infrastructure &amp; Care</span>
          </span>
          <h2
            id="domain-hosting-heading"
            className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight"
          >
            Domain, Hosting &amp; Support
          </h2>
        </div>

        <PricingTable
          rows={DOMAIN_HOSTING_SUPPORT}
          firstColumnLabel="Service"
          caption="Domain, hosting and support pricing"
          localized={localized}
          isLoadingPrice={isLoadingPrice}
        />
      </section>

      {/* Notes Section */}
      <section aria-labelledby="pricing-notes-heading" className="gloss-panel p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-accent-soft text-accent border border-accent/25 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2
            id="pricing-notes-heading"
            className="text-lg sm:text-xl font-extrabold text-ink tracking-tight"
          >
            Pricing Notes
          </h2>
        </div>

        <ul className="space-y-2.5">
          {PRICING_NOTES.map((note) => (
            <li
              key={note}
              className="flex items-start gap-2.5 text-sm text-ink-muted leading-relaxed"
            >
              <CheckCircle2
                className="w-4 h-4 text-success shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Bottom CTA */}
      <section className="gloss-card p-8 sm:p-10 text-center space-y-5">
        <div className="inline-flex items-center gap-2 gloss-badge-blue px-3 py-1 text-xs font-mono font-bold">
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Custom Scope Review</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
          Ready to start your project?
        </h2>
        <p className="text-sm sm:text-base text-ink-muted max-w-xl mx-auto leading-relaxed">
          Share your requirements and we will follow up with a written quotation tailored to your scope.
        </p>
        <div>
          <Link
            href="/contact"
            className="gloss-btn-primary px-7 py-3 text-sm sm:text-base"
          >
            <span>Request a Quote</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
