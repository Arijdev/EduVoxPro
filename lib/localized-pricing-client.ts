export interface LocalizedPricingConfig {
  currency: string;
  symbol: string;
  decimals: number;
  country: string;
  localizedBase99: number;
}

let cachedPromise: Promise<LocalizedPricingConfig | null> | null = null;

/**
 * Fetches localized pricing configuration once and shares the result across all
 * TrackCard instances and the Services page, avoiding N+1 API requests.
 */
export function getLocalizedPricingConfig(): Promise<LocalizedPricingConfig | null> {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }
  if (!cachedPromise) {
    cachedPromise = fetch("/api/localized-services-pricing")
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as Partial<LocalizedPricingConfig>;
        if (
          data &&
          typeof data.currency === "string" &&
          typeof data.symbol === "string" &&
          typeof data.decimals === "number" &&
          typeof data.localizedBase99 === "number"
        ) {
          return {
            currency: data.currency,
            symbol: data.symbol,
            decimals: data.decimals,
            country: data.country || "IN",
            localizedBase99: data.localizedBase99,
          };
        }
        return null;
      })
      .catch(() => null);
  }
  return cachedPromise;
}

export function formatLocalizedTrackPrice(
  priceINR: number,
  config: LocalizedPricingConfig
): { amount: number; displayPrice: string; currency: string; symbol: string } {
  const localizedAmount = Math.round(priceINR * (config.localizedBase99 / 99));
  const value = localizedAmount / Math.pow(10, config.decimals);
  return {
    amount: localizedAmount,
    displayPrice: `${config.symbol}${value.toLocaleString()}`,
    currency: config.currency,
    symbol: config.symbol,
  };
}
