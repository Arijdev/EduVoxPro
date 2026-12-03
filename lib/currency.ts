export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  decimals: number;
  locale: string;
}

export const SUPPORTED_CURRENCIES: Record<string, CurrencyConfig> = {
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", decimals: 2, locale: "en-IN" },
  USD: { code: "USD", symbol: "$", name: "US Dollar", decimals: 2, locale: "en-US" },
  EUR: { code: "EUR", symbol: "€", name: "Euro", decimals: 2, locale: "de-DE" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", decimals: 2, locale: "en-GB" },
  AUD: { code: "AUD", symbol: "A$", name: "Australian Dollar", decimals: 2, locale: "en-AU" },
  CAD: { code: "CAD", symbol: "C$", name: "Canadian Dollar", decimals: 2, locale: "en-CA" },
  SGD: { code: "SGD", symbol: "S$", name: "Singapore Dollar", decimals: 2, locale: "en-SG" },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham", decimals: 2, locale: "ar-AE" },
  JPY: { code: "JPY", symbol: "¥", name: "Japanese Yen", decimals: 0, locale: "ja-JP" },
  CHF: { code: "CHF", symbol: "CHF", name: "Swiss Franc", decimals: 2, locale: "de-CH" },
  HKD: { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar", decimals: 2, locale: "zh-HK" },
  NZD: { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar", decimals: 2, locale: "en-NZ" },
  SEK: { code: "SEK", symbol: "kr", name: "Swedish Krona", decimals: 2, locale: "sv-SE" },
  NOK: { code: "NOK", symbol: "kr", name: "Norwegian Krone", decimals: 2, locale: "nb-NO" },
  DKK: { code: "DKK", symbol: "kr", name: "Danish Krone", decimals: 2, locale: "da-DK" },
  BRL: { code: "BRL", symbol: "R$", name: "Brazilian Real", decimals: 2, locale: "pt-BR" },
  ZAR: { code: "ZAR", symbol: "R", name: "South African Rand", decimals: 2, locale: "en-ZA" },
  MXN: { code: "MXN", symbol: "MX$", name: "Mexican Peso", decimals: 2, locale: "es-MX" },
  KRW: { code: "KRW", symbol: "₩", name: "South Korean Won", decimals: 0, locale: "ko-KR" },
  THB: { code: "THB", symbol: "฿", name: "Thai Baht", decimals: 2, locale: "th-TH" },
};

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  IN: "INR",
  US: "USD",
  GB: "GBP",
  DE: "EUR",
  FR: "EUR",
  IT: "EUR",
  ES: "EUR",
  NL: "EUR",
  BE: "EUR",
  AT: "EUR",
  PT: "EUR",
  IE: "EUR",
  FI: "EUR",
  LU: "EUR",
  SI: "EUR",
  SK: "EUR",
  EE: "EUR",
  LV: "EUR",
  LT: "EUR",
  MT: "EUR",
  CY: "EUR",
  HR: "EUR",
  AU: "AUD",
  CA: "CAD",
  SG: "SGD",
  AE: "AED",
  JP: "JPY",
  CH: "CHF",
  HK: "HKD",
  NZ: "NZD",
  SE: "SEK",
  NO: "NOK",
  DK: "DKK",
  BR: "BRL",
  ZA: "ZAR",
  MX: "MXN",
  KR: "KRW",
  TH: "THB",
  CN: "CNY",
  MY: "MYR",
  ID: "IDR",
  PH: "PHP",
  VN: "VND",
  IL: "ILS",
  SA: "SAR",
  QA: "QAR",
  KW: "KWD",
  BH: "BHD",
  OM: "OMR",
  JO: "JOD",
  LB: "LBP",
  EG: "EGP",
  NG: "NGN",
  KE: "KES",
  GH: "GHS",
  TZ: "TZS",
  UG: "UGX",
  ZW: "ZWL",
  PK: "PKR",
  BD: "BDT",
  LK: "LKR",
  NP: "NPR",
  MM: "MMK",
  KH: "KHR",
  LA: "LAK",
  MN: "MNT",
  UZ: "UZS",
  KZ: "KZT",
  GE: "GEL",
  AM: "AMD",
  AZ: "AZN",
  BY: "BYN",
  UA: "UAH",
  MD: "MDL",
  RS: "RSD",
  BA: "BAM",
  ME: "EUR",
  MK: "MKD",
  AL: "ALL",
  TR: "TRY",
  RU: "RUB",
  PL: "PLN",
  CZ: "CZK",
  HU: "HUF",
  RO: "RON",
  BG: "BGN",
  IS: "ISK",
};

export function getCurrencyForCountry(countryCode: string): string {
  return COUNTRY_TO_CURRENCY[countryCode?.toUpperCase()] || "INR";
}

export function getCurrencyConfig(currencyCode: string): CurrencyConfig {
  return SUPPORTED_CURRENCIES[currencyCode?.toUpperCase()] || SUPPORTED_CURRENCIES.INR;
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const config = getCurrencyConfig(currencyCode);
  try {
    return new Intl.NumberFormat(config.locale, {
      style: "currency",
      currency: config.code,
      minimumFractionDigits: config.decimals,
      maximumFractionDigits: config.decimals,
    }).format(amount);
  } catch {
    return `${config.symbol}${amount.toFixed(config.decimals)}`;
  }
}

export function convertToSubunits(amount: number, currencyCode: string): number {
  const config = getCurrencyConfig(currencyCode);
  const multiplier = Math.pow(10, config.decimals);
  return Math.round(amount * multiplier);
}

export function convertFromSubunits(subunits: number, currencyCode: string): number {
  const config = getCurrencyConfig(currencyCode);
  const multiplier = Math.pow(10, config.decimals);
  return subunits / multiplier;
}