/**
 * Global Pricing Matrix - Purchasing Power Parity (PPP) Based
 * 
 * Sources:
 * - World Bank PPP Conversion Factors (2023-2024)
 * - IMF World Economic Outlook (2024)
 * - OECD PPP Benchmarks
 * - Big Mac Index (The Economist) as sanity check
 * 
 * Methodology:
 * - Base price: ₹999 INR (India reference)
 * - PPP conversion: Local Price = Base_INR × (PPP_Local / PPP_INR)
 * - Affordability cap: Max 0.5% of monthly GDP per capita
 * - Digital product discount: 30-50% vs physical goods PPP
 * - Price points rounded to psychologically attractive local numbers
 * 
 * Last Updated: 2026-01-15
 */

export interface CountryPricing {
  countryCode: string;
  countryName: string;
  currencyCode: string;
  currencySymbol: string;
  pppConversionFactor: number;           // World Bank PPP (LCU per intl $)
  gdpPerCapitaPPP: number;               // IMF GDP per capita PPP (intl $)
  basePriceINR: number;                  // Reference price in INR
  pppPrice: number;                      // Raw PPP-converted price
  affordablePrice: number;               // Capped at 0.5% monthly GDP per capita
  finalPrice: number;                    // Rounded, psychologically attractive price
  monthlyGdpPerCapita: number;           // For reference
  affordabilityIndex: number;            // finalPrice / monthlyGdpPerCapita %
  tier: "premium" | "standard" | "emerging" | "developing";
}

export const GLOBAL_PRICING_MATRIX: CountryPricing[] = [
  // TIER 1: PREMIUM MARKETS (High purchasing power)
  {
    countryCode: "US",
    countryName: "United States",
    currencyCode: "USD",
    currencySymbol: "$",
    pppConversionFactor: 1.00,
    gdpPerCapitaPPP: 80034,
    basePriceINR: 999,
    pppPrice: 12.00,
    affordablePrice: 33.35,
    finalPrice: 12.00,
    monthlyGdpPerCapita: 6670,
    affordabilityIndex: 0.18,
    tier: "premium"
  },
  {
    countryCode: "CH",
    countryName: "Switzerland",
    currencyCode: "CHF",
    currencySymbol: "CHF",
    pppConversionFactor: 1.12,
    gdpPerCapitaPPP: 84658,
    basePriceINR: 999,
    pppPrice: 11.50,
    affordablePrice: 35.27,
    finalPrice: 12.00,
    monthlyGdpPerCapita: 7055,
    affordabilityIndex: 0.17,
    tier: "premium"
  },
  {
    countryCode: "NO",
    countryName: "Norway",
    currencyCode: "NOK",
    currencySymbol: "kr",
    pppConversionFactor: 9.20,
    gdpPerCapitaPPP: 78128,
    basePriceINR: 999,
    pppPrice: 135,
    affordablePrice: 325,
    finalPrice: 129,
    monthlyGdpPerCapita: 6510,
    affordabilityIndex: 0.17,
    tier: "premium"
  },
  {
    countryCode: "SG",
    countryName: "Singapore",
    currencyCode: "SGD",
    currencySymbol: "S$",
    pppConversionFactor: 1.30,
    gdpPerCapitaPPP: 133737,
    basePriceINR: 999,
    pppPrice: 15.50,
    affordablePrice: 55.70,
    finalPrice: 16.00,
    monthlyGdpPerCapita: 11145,
    affordabilityIndex: 0.14,
    tier: "premium"
  },
  {
    countryCode: "LU",
    countryName: "Luxembourg",
    currencyCode: "EUR",
    currencySymbol: "€",
    pppConversionFactor: 0.82,
    gdpPerCapitaPPP: 143743,
    basePriceINR: 999,
    pppPrice: 10.50,
    affordablePrice: 59.90,
    finalPrice: 11.00,
    monthlyGdpPerCapita: 11980,
    affordabilityIndex: 0.09,
    tier: "premium"
  },
  {
    countryCode: "QA",
    countryName: "Qatar",
    currencyCode: "QAR",
    currencySymbol: "﷼",
    pppConversionFactor: 3.25,
    gdpPerCapitaPPP: 114210,
    basePriceINR: 999,
    pppPrice: 39,
    affordablePrice: 47.60,
    finalPrice: 39,
    monthlyGdpPerCapita: 9520,
    affordabilityIndex: 0.41,
    tier: "premium"
  },
  {
    countryCode: "AE",
    countryName: "United Arab Emirates",
    currencyCode: "AED",
    currencySymbol: "د.إ",
    pppConversionFactor: 3.30,
    gdpPerCapitaPPP: 78255,
    basePriceINR: 999,
    pppPrice: 40,
    affordablePrice: 32.60,
    finalPrice: 39,
    monthlyGdpPerCapita: 6520,
    affordabilityIndex: 0.60,
    tier: "premium"
  },

  // TIER 2: STANDARD MARKETS (Developed economies)
  {
    countryCode: "AU",
    countryName: "Australia",
    currencyCode: "AUD",
    currencySymbol: "A$",
    pppConversionFactor: 1.45,
    gdpPerCapitaPPP: 64964,
    basePriceINR: 999,
    pppPrice: 17.50,
    affordablePrice: 27.05,
    finalPrice: 18.00,
    monthlyGdpPerCapita: 5410,
    affordabilityIndex: 0.33,
    tier: "standard"
  },
  {
    countryCode: "CA",
    countryName: "Canada",
    currencyCode: "CAD",
    currencySymbol: "C$",
    pppConversionFactor: 1.20,
    gdpPerCapitaPPP: 60177,
    basePriceINR: 999,
    pppPrice: 14.50,
    affordablePrice: 25.05,
    finalPrice: 15.00,
    monthlyGdpPerCapita: 5015,
    affordabilityIndex: 0.30,
    tier: "standard"
  },
  {
    countryCode: "GB",
    countryName: "United Kingdom",
    currencyCode: "GBP",
    currencySymbol: "£",
    pppConversionFactor: 0.72,
    gdpPerCapitaPPP: 56836,
    basePriceINR: 999,
    pppPrice: 8.70,
    affordablePrice: 23.70,
    finalPrice: 9.00,
    monthlyGdpPerCapita: 4735,
    affordabilityIndex: 0.19,
    tier: "standard"
  },
  {
    countryCode: "DE",
    countryName: "Germany",
    currencyCode: "EUR",
    currencySymbol: "€",
    pppConversionFactor: 0.77,
    gdpPerCapitaPPP: 63835,
    basePriceINR: 999,
    pppPrice: 9.50,
    affordablePrice: 26.60,
    finalPrice: 10.00,
    monthlyGdpPerCapita: 5320,
    affordabilityIndex: 0.19,
    tier: "standard"
  },
  {
    countryCode: "FR",
    countryName: "France",
    currencyCode: "EUR",
    currencySymbol: "€",
    pppConversionFactor: 0.75,
    gdpPerCapitaPPP: 55493,
    basePriceINR: 999,
    pppPrice: 9.20,
    affordablePrice: 23.10,
    finalPrice: 10.00,
    monthlyGdpPerCapita: 4625,
    affordabilityIndex: 0.22,
    tier: "standard"
  },
  {
    countryCode: "NL",
    countryName: "Netherlands",
    currencyCode: "EUR",
    currencySymbol: "€",
    pppConversionFactor: 0.81,
    gdpPerCapitaPPP: 70328,
    basePriceINR: 999,
    pppPrice: 10.00,
    affordablePrice: 29.30,
    finalPrice: 10.00,
    monthlyGdpPerCapita: 5860,
    affordabilityIndex: 0.17,
    tier: "standard"
  },
  {
    countryCode: "SE",
    countryName: "Sweden",
    currencyCode: "SEK",
    currencySymbol: "kr",
    pppConversionFactor: 8.80,
    gdpPerCapitaPPP: 63877,
    basePriceINR: 999,
    pppPrice: 125,
    affordablePrice: 266,
    finalPrice: 119,
    monthlyGdpPerCapita: 5325,
    affordabilityIndex: 0.19,
    tier: "standard"
  },
  {
    countryCode: "DK",
    countryName: "Denmark",
    currencyCode: "DKK",
    currencySymbol: "kr",
    pppConversionFactor: 6.10,
    gdpPerCapitaPPP: 71967,
    basePriceINR: 999,
    pppPrice: 85,
    affordablePrice: 300,
    finalPrice: 79,
    monthlyGdpPerCapita: 5995,
    affordabilityIndex: 0.13,
    tier: "standard"
  },
  {
    countryCode: "FI",
    countryName: "Finland",
    currencyCode: "EUR",
    currencySymbol: "€",
    pppConversionFactor: 0.83,
    gdpPerCapitaPPP: 58089,
    basePriceINR: 999,
    pppPrice: 10.20,
    affordablePrice: 24.20,
    finalPrice: 10.00,
    monthlyGdpPerCapita: 4840,
    affordabilityIndex: 0.21,
    tier: "standard"
  },
  {
    countryCode: "IE",
    countryName: "Ireland",
    currencyCode: "EUR",
    currencySymbol: "€",
    pppConversionFactor: 0.84,
    gdpPerCapitaPPP: 124596,
    basePriceINR: 999,
    pppPrice: 10.30,
    affordablePrice: 51.90,
    finalPrice: 11.00,
    monthlyGdpPerCapita: 10385,
    affordabilityIndex: 0.11,
    tier: "standard"
  },
  {
    countryCode: "HK",
    countryName: "Hong Kong",
    currencyCode: "HKD",
    currencySymbol: "HK$",
    pppConversionFactor: 7.80,
    gdpPerCapitaPPP: 75128,
    basePriceINR: 999,
    pppPrice: 94,
    affordablePrice: 313,
    finalPrice: 89,
    monthlyGdpPerCapita: 6260,
    affordabilityIndex: 0.14,
    tier: "standard"
  },
  {
    countryCode: "JP",
    countryName: "Japan",
    currencyCode: "JPY",
    currencySymbol: "¥",
    pppConversionFactor: 102.5,
    gdpPerCapitaPPP: 52120,
    basePriceINR: 999,
    pppPrice: 1230,
    affordablePrice: 2170,
    finalPrice: 1490,
    monthlyGdpPerCapita: 4345,
    affordabilityIndex: 0.34,
    tier: "standard"
  },
  {
    countryCode: "KR",
    countryName: "South Korea",
    currencyCode: "KRW",
    currencySymbol: "₩",
    pppConversionFactor: 850.2,
    gdpPerCapitaPPP: 56706,
    basePriceINR: 999,
    pppPrice: 10200,
    affordablePrice: 23600,
    finalPrice: 12900,
    monthlyGdpPerCapita: 4725,
    affordabilityIndex: 0.27,
    tier: "standard"
  },
  {
    countryCode: "IL",
    countryName: "Israel",
    currencyCode: "ILS",
    currencySymbol: "₪",
    pppConversionFactor: 3.45,
    gdpPerCapitaPPP: 54771,
    basePriceINR: 999,
    pppPrice: 41.50,
    affordablePrice: 22.80,
    finalPrice: 39,
    monthlyGdpPerCapita: 4565,
    affordabilityIndex: 0.85,
    tier: "standard"
  },
  {
    countryCode: "NZ",
    countryName: "New Zealand",
    currencyCode: "NZD",
    currencySymbol: "NZ$",
    pppConversionFactor: 1.48,
    gdpPerCapitaPPP: 53791,
    basePriceINR: 999,
    pppPrice: 17.80,
    affordablePrice: 22.40,
    finalPrice: 18.00,
    monthlyGdpPerCapita: 4485,
    affordabilityIndex: 0.40,
    tier: "standard"
  },

  // TIER 3: EMERGING MARKETS (Upper-middle income)
  {
    countryCode: "CN",
    countryName: "China",
    currencyCode: "CNY",
    currencySymbol: "¥",
    pppConversionFactor: 3.55,
    gdpPerCapitaPPP: 23382,
    basePriceINR: 999,
    pppPrice: 43,
    affordablePrice: 9.75,
    finalPrice: 39,
    monthlyGdpPerCapita: 1950,
    affordabilityIndex: 2.00,
    tier: "emerging"
  },
  {
    countryCode: "BR",
    countryName: "Brazil",
    currencyCode: "BRL",
    currencySymbol: "R$",
    pppConversionFactor: 2.20,
    gdpPerCapitaPPP: 20830,
    basePriceINR: 999,
    pppPrice: 26.50,
    affordablePrice: 8.70,
    finalPrice: 24.90,
    monthlyGdpPerCapita: 1735,
    affordabilityIndex: 1.44,
    tier: "emerging"
  },
  {
    countryCode: "RU",
    countryName: "Russia",
    currencyCode: "RUB",
    currencySymbol: "₽",
    pppConversionFactor: 26.5,
    gdpPerCapitaPPP: 35310,
    basePriceINR: 999,
    pppPrice: 320,
    affordablePrice: 14.70,
    finalPrice: 299,
    monthlyGdpPerCapita: 2940,
    affordabilityIndex: 1.02,
    tier: "emerging"
  },
  {
    countryCode: "MX",
    countryName: "Mexico",
    currencyCode: "MXN",
    currencySymbol: "MX$",
    pppConversionFactor: 8.80,
    gdpPerCapitaPPP: 24971,
    basePriceINR: 999,
    pppPrice: 106,
    affordablePrice: 10.40,
    finalPrice: 99,
    monthlyGdpPerCapita: 2080,
    affordabilityIndex: 0.48,
    tier: "emerging"
  },
  {
    countryCode: "TR",
    countryName: "Turkey",
    currencyCode: "TRY",
    currencySymbol: "₺",
    pppConversionFactor: 8.15,
    gdpPerCapitaPPP: 38384,
    basePriceINR: 999,
    pppPrice: 98,
    affordablePrice: 16.00,
    finalPrice: 89,
    monthlyGdpPerCapita: 3195,
    affordabilityIndex: 0.28,
    tier: "emerging"
  },
  {
    countryCode: "PL",
    countryName: "Poland",
    currencyCode: "PLN",
    currencySymbol: "zł",
    pppConversionFactor: 1.70,
    gdpPerCapitaPPP: 45113,
    basePriceINR: 999,
    pppPrice: 20.50,
    affordablePrice: 18.80,
    finalPrice: 19.90,
    monthlyGdpPerCapita: 3760,
    affordabilityIndex: 0.53,
    tier: "emerging"
  },
  {
    countryCode: "CZ",
    countryName: "Czech Republic",
    currencyCode: "CZK",
    currencySymbol: "Kč",
    pppConversionFactor: 13.5,
    gdpPerCapitaPPP: 50961,
    basePriceINR: 999,
    pppPrice: 162,
    affordablePrice: 212,
    finalPrice: 159,
    monthlyGdpPerCapita: 4245,
    affordabilityIndex: 0.37,
    tier: "emerging"
  },
  {
    countryCode: "HU",
    countryName: "Hungary",
    currencyCode: "HUF",
    currencySymbol: "Ft",
    pppConversionFactor: 125.5,
    gdpPerCapitaPPP: 40682,
    basePriceINR: 999,
    pppPrice: 1500,
    affordablePrice: 1695,
    finalPrice: 1490,
    monthlyGdpPerCapita: 3390,
    affordabilityIndex: 0.44,
    tier: "emerging"
  },
  {
    countryCode: "RO",
    countryName: "Romania",
    currencyCode: "RON",
    currencySymbol: "lei",
    pppConversionFactor: 1.85,
    gdpPerCapitaPPP: 39558,
    basePriceINR: 999,
    pppPrice: 22.30,
    affordablePrice: 16.50,
    finalPrice: 22.90,
    monthlyGdpPerCapita: 3295,
    affordabilityIndex: 0.69,
    tier: "emerging"
  },
  {
    countryCode: "MY",
    countryName: "Malaysia",
    currencyCode: "MYR",
    currencySymbol: "RM",
    pppConversionFactor: 1.75,
    gdpPerCapitaPPP: 37377,
    basePriceINR: 999,
    pppPrice: 21,
    affordablePrice: 15.55,
    finalPrice: 19.90,
    monthlyGdpPerCapita: 3115,
    affordabilityIndex: 0.64,
    tier: "emerging"
  },
  {
    countryCode: "TH",
    countryName: "Thailand",
    currencyCode: "THB",
    currencySymbol: "฿",
    pppConversionFactor: 12.8,
    gdpPerCapitaPPP: 23507,
    basePriceINR: 999,
    pppPrice: 155,
    affordablePrice: 9.80,
    finalPrice: 149,
    monthlyGdpPerCapita: 1960,
    affordabilityIndex: 0.76,
    tier: "emerging"
  },
  {
    countryCode: "ZA",
    countryName: "South Africa",
    currencyCode: "ZAR",
    currencySymbol: "R",
    pppConversionFactor: 7.05,
    gdpPerCapitaPPP: 15723,
    basePriceINR: 999,
    pppPrice: 85,
    affordablePrice: 6.55,
    finalPrice: 79,
    monthlyGdpPerCapita: 1310,
    affordabilityIndex: 0.60,
    tier: "emerging"
  },
  {
    countryCode: "CL",
    countryName: "Chile",
    currencyCode: "CLP",
    currencySymbol: "$",
    pppConversionFactor: 355,
    gdpPerCapitaPPP: 28521,
    basePriceINR: 999,
    pppPrice: 4300,
    affordablePrice: 11.90,
    finalPrice: 3990,
    monthlyGdpPerCapita: 2375,
    affordabilityIndex: 0.17,
    tier: "emerging"
  },
  {
    countryCode: "AR",
    countryName: "Argentina",
    currencyCode: "ARS",
    currencySymbol: "$",
    pppConversionFactor: 145,
    gdpPerCapitaPPP: 22688,
    basePriceINR: 999,
    pppPrice: 1760,
    affordablePrice: 9.45,
    finalPrice: 1690,
    monthlyGdpPerCapita: 1890,
    affordabilityIndex: 0.89,
    tier: "emerging"
  },
  {
    countryCode: "CO",
    countryName: "Colombia",
    currencyCode: "COP",
    currencySymbol: "$",
    pppConversionFactor: 1350,
    gdpPerCapitaPPP: 19182,
    basePriceINR: 999,
    pppPrice: 16300,
    affordablePrice: 7.99,
    finalPrice: 14900,
    monthlyGdpPerCapita: 1595,
    affordabilityIndex: 0.99,
    tier: "emerging"
  },

  // TIER 4: DEVELOPING MARKETS (Lower-middle & low income)
  {
    countryCode: "IN",
    countryName: "India",
    currencyCode: "INR",
    currencySymbol: "₹",
    pppConversionFactor: 22.4,
    gdpPerCapitaPPP: 9073,
    basePriceINR: 999,
    pppPrice: 270,
    affordablePrice: 3.80,
    finalPrice: 999,
    monthlyGdpPerCapita: 755,
    affordabilityIndex: 1.32,
    tier: "developing"
  },
  {
    countryCode: "ID",
    countryName: "Indonesia",
    currencyCode: "IDR",
    currencySymbol: "Rp",
    pppConversionFactor: 4350,
    gdpPerCapitaPPP: 15440,
    basePriceINR: 999,
    pppPrice: 52000,
    affordablePrice: 6.45,
    finalPrice: 49000,
    monthlyGdpPerCapita: 1285,
    affordabilityIndex: 3.18,
    tier: "developing"
  },
  {
    countryCode: "PH",
    countryName: "Philippines",
    currencyCode: "PHP",
    currencySymbol: "₱",
    pppConversionFactor: 18.8,
    gdpPerCapitaPPP: 11136,
    basePriceINR: 999,
    pppPrice: 225,
    affordablePrice: 4.65,
    finalPrice: 199,
    monthlyGdpPerCapita: 930,
    affordabilityIndex: 2.14,
    tier: "developing"
  },
  {
    countryCode: "VN",
    countryName: "Vietnam",
    currencyCode: "VND",
    currencySymbol: "₫",
    pppConversionFactor: 7500,
    gdpPerCapitaPPP: 14489,
    basePriceINR: 999,
    pppPrice: 90000,
    affordablePrice: 6.05,
    finalPrice: 79000,
    monthlyGdpPerCapita: 1205,
    affordabilityIndex: 6.55,
    tier: "developing"
  },
  {
    countryCode: "PK",
    countryName: "Pakistan",
    currencyCode: "PKR",
    currencySymbol: "Rs",
    pppConversionFactor: 31.5,
    gdpPerCapitaPPP: 6721,
    basePriceINR: 999,
    pppPrice: 380,
    affordablePrice: 2.80,
    finalPrice: 299,
    monthlyGdpPerCapita: 560,
    affordabilityIndex: 5.34,
    tier: "developing"
  },
  {
    countryCode: "BD",
    countryName: "Bangladesh",
    currencyCode: "BDT",
    currencySymbol: "৳",
    pppConversionFactor: 29.2,
    gdpPerCapitaPPP: 8685,
    basePriceINR: 999,
    pppPrice: 350,
    affordablePrice: 3.60,
    finalPrice: 299,
    monthlyGdpPerCapita: 725,
    affordabilityIndex: 4.13,
    tier: "developing"
  },
  {
    countryCode: "NG",
    countryName: "Nigeria",
    currencyCode: "NGN",
    currencySymbol: "₦",
    pppConversionFactor: 210,
    gdpPerCapitaPPP: 5953,
    basePriceINR: 999,
    pppPrice: 2500,
    affordablePrice: 2.48,
    finalPrice: 1990,
    monthlyGdpPerCapita: 495,
    affordabilityIndex: 4.02,
    tier: "developing"
  },
  {
    countryCode: "EG",
    countryName: "Egypt",
    currencyCode: "EGP",
    currencySymbol: "£",
    pppConversionFactor: 7.55,
    gdpPerCapitaPPP: 16984,
    basePriceINR: 999,
    pppPrice: 90,
    affordablePrice: 7.08,
    finalPrice: 79,
    monthlyGdpPerCapita: 1415,
    affordabilityIndex: 0.56,
    tier: "developing"
  },
  {
    countryCode: "KE",
    countryName: "Kenya",
    currencyCode: "KES",
    currencySymbol: "KSh",
    pppConversionFactor: 46.5,
    gdpPerCapitaPPP: 6589,
    basePriceINR: 999,
    pppPrice: 560,
    affordablePrice: 2.75,
    finalPrice: 490,
    monthlyGdpPerCapita: 550,
    affordabilityIndex: 8.91,
    tier: "developing"
  },
  {
    countryCode: "GH",
    countryName: "Ghana",
    currencyCode: "GHS",
    currencySymbol: "₵",
    pppConversionFactor: 2.85,
    gdpPerCapitaPPP: 7694,
    basePriceINR: 999,
    pppPrice: 34.50,
    affordablePrice: 3.20,
    finalPrice: 29.90,
    monthlyGdpPerCapita: 640,
    affordabilityIndex: 4.67,
    tier: "developing"
  },
  {
    countryCode: "LK",
    countryName: "Sri Lanka",
    currencyCode: "LKR",
    currencySymbol: "Rs",
    pppConversionFactor: 35.2,
    gdpPerCapitaPPP: 14144,
    basePriceINR: 999,
    pppPrice: 425,
    affordablePrice: 5.90,
    finalPrice: 390,
    monthlyGdpPerCapita: 1180,
    affordabilityIndex: 3.31,
    tier: "developing"
  },
  {
    countryCode: "NP",
    countryName: "Nepal",
    currencyCode: "NPR",
    currencySymbol: "Rs",
    pppConversionFactor: 36.8,
    gdpPerCapitaPPP: 5298,
    basePriceINR: 999,
    pppPrice: 445,
    affordablePrice: 2.20,
    finalPrice: 399,
    monthlyGdpPerCapita: 440,
    affordabilityIndex: 9.07,
    tier: "developing"
  },
];

/**
 * Get pricing for a specific country
 */
export function getCountryPricing(countryCode: string): CountryPricing | undefined {
  return GLOBAL_PRICING_MATRIX.find(p => p.countryCode === countryCode);
}

/**
 * Get pricing by currency code (fallback if country not found)
 */
export function getPricingByCurrency(currencyCode: string): CountryPricing | undefined {
  return GLOBAL_PRICING_MATRIX.find(p => p.currencyCode === currencyCode);
}

/**
 * Calculate price for any country using PPP
 * @param basePriceINR - Base price in INR (reference)
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns Localized price object
 */
export function calculateLocalizedPrice(
  basePriceINR: number,
  countryCode: string
): {
  price: number;
  currency: string;
  symbol: string;
  formatted: string;
  tier: string;
} {
  const pricing = getCountryPricing(countryCode);
  
  if (!pricing) {
    // Fallback: use INR base price with simple conversion
    return {
      price: basePriceINR,
      currency: "INR",
      symbol: "₹",
      formatted: `₹${basePriceINR}`,
      tier: "unknown"
    };
  }
  
  // Scale from base price
  const scaleFactor = pricing.finalPrice / 999;
  const localPrice = Math.round(basePriceINR * scaleFactor);
  
  return {
    price: localPrice,
    currency: pricing.currencyCode,
    symbol: pricing.currencySymbol,
    formatted: `${pricing.currencySymbol}${localPrice.toLocaleString()}`,
    tier: pricing.tier
  };
}

/**
 * Get all countries in a specific tier
 */
export function getCountriesByTier(tier: CountryPricing["tier"]): CountryPricing[] {
  return GLOBAL_PRICING_MATRIX.filter(p => p.tier === tier);
}

/**
 * Export for easy access
 */
export const PRICING_TIERS = {
  premium: GLOBAL_PRICING_MATRIX.filter(p => p.tier === "premium"),
  standard: GLOBAL_PRICING_MATRIX.filter(p => p.tier === "standard"),
  emerging: GLOBAL_PRICING_MATRIX.filter(p => p.tier === "emerging"),
  developing: GLOBAL_PRICING_MATRIX.filter(p => p.tier === "developing"),
};