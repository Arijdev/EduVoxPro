-- ============================================================
-- REGIONAL PRICING TABLE - PPP-Adjusted Global Pricing
-- Supports 70+ countries with localized, affordable pricing
-- Based on Purchasing Power Parity (PPP) research
-- Base reference: ₹99 INR (India) / $9 USD (US)
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: regional_pricing
-- Stores PPP-adjusted, localized pricing for each country
-- ============================================================
CREATE TABLE public.regional_pricing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Country identification
    country_code CHAR(2) NOT NULL UNIQUE,           -- ISO 3166-1 alpha-2 (e.g., 'US', 'IN', 'DE')
    country_name TEXT NOT NULL,
    
    -- Currency information
    currency_code CHAR(3) NOT NULL,                 -- ISO 4217 (e.g., 'USD', 'INR', 'EUR')
    currency_symbol TEXT NOT NULL,                  -- Display symbol (e.g., '$', '₹', '€')
    currency_name TEXT NOT NULL,                    -- Full name (e.g., 'US Dollar')
    currency_decimals SMALLINT NOT NULL DEFAULT 2,  -- Decimal places (0 for JPY/KRW, 2 for most)
    
    -- PPP Economic Data (World Bank / IMF sources)
    ppp_conversion_factor NUMERIC(10,4) NOT NULL,   -- World Bank PPP (LCU per intl $)
    gdp_per_capita_ppp INTEGER NOT NULL,            -- IMF GDP per capita PPP (intl $)
    
    -- Pricing Tiers
    tier TEXT NOT NULL CHECK (tier IN ('premium', 'standard', 'emerging', 'developing')),
    
    -- Calculated Prices (in local currency subunits for precision)
    -- These are the FINAL prices customers see (already PPP-adjusted)
    base_price_inr INTEGER NOT NULL,                -- Reference price in INR (e.g., 99)
    ppp_raw_price INTEGER NOT NULL,                 -- Raw PPP-converted price (subunits)
    affordable_cap_price INTEGER NOT NULL,          -- Capped at 0.5% monthly GDP per capita
    final_price INTEGER NOT NULL,                   -- FINAL localized price (subunits) - what customer pays
    
    -- Human-readable price for display
    display_price TEXT NOT NULL,                    -- Formatted price (e.g., '$9.00', '₹99')
    
    -- Affordability Metrics
    monthly_gdp_per_capita INTEGER NOT NULL,        -- Monthly GDP per capita (intl $)
    affordability_index NUMERIC(5,4) NOT NULL,      -- final_price / monthly_gdp_per_capita %
    
    -- Metadata
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_regional_pricing_currency ON public.regional_pricing(currency_code);
CREATE INDEX idx_regional_pricing_tier ON public.regional_pricing(tier);
CREATE INDEX idx_regional_pricing_active ON public.regional_pricing(is_active);

-- Row Level Security
ALTER TABLE public.regional_pricing ENABLE ROW LEVEL SECURITY;

-- Public read access for pricing (no auth required for pricing display)
CREATE POLICY "Public can view active regional pricing"
    ON public.regional_pricing
    FOR SELECT
    USING (is_active = true);

-- Admin write access
CREATE POLICY "Admins can manage regional pricing"
    ON public.regional_pricing
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- ============================================================
-- FUNCTION: Get localized price for a track
-- Returns the localized price for a given track and country
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_localized_track_price(
    p_track_id TEXT,
    p_country_code CHAR(2) DEFAULT NULL
)
RETURNS TABLE (
    track_id TEXT,
    track_title TEXT,
    base_price_inr INTEGER,
    country_code CHAR(2),
    country_name TEXT,
    currency_code CHAR(3),
    currency_symbol TEXT,
    currency_name TEXT,
    currency_decimals SMALLINT,
    final_price INTEGER,           -- Price in subunits (e.g., 900 for $9.00)
    display_price TEXT,            -- Formatted for UI (e.g., '$9.00')
    currency_code CHAR(3),
    tier TEXT,
    is_free BOOLEAN
) AS $$
DECLARE
    v_country_code CHAR(2) := COALESCE(p_country_code, 'US');
    v_track RECORD;
    v_pricing RECORD;
    v_final_price INTEGER;
BEGIN
    -- Get track info
    SELECT * INTO v_track
    FROM public.tracks
    WHERE id = p_track_id;
    
    IF NOT FOUND THEN
        RETURN;
    END IF;
    
    -- If track is free, return free
    IF v_track.is_free OR v_track.price_inr <= 0 THEN
        RETURN QUERY SELECT
            v_track.id,
            v_track.title,
            v_track.price_inr,
            v_country_code,
            rp.country_name,
            rp.currency_code,
            rp.currency_symbol,
            rp.currency_name,
            rp.currency_decimals,
            0,
            'Free',
            rp.currency_code,
            rp.tier,
            true
        FROM public.regional_pricing rp
        WHERE rp.country_code = v_country_code AND rp.is_active;
        RETURN;
    END IF;
    
    -- Get pricing for country (fallback to US if not found)
    SELECT * INTO v_pricing
    FROM public.regional_pricing
    WHERE country_code = v_country_code AND is_active
    LIMIT 1;
    
    IF NOT FOUND THEN
        SELECT * INTO v_pricing
        FROM public.regional_pricing
        WHERE country_code = 'US' AND is_active
        LIMIT 1;
    END IF;
    
    -- Calculate final price: track_price_inr * (country_final_price / 99)
    -- Both are in subunits
    v_final_price := ROUND(v_track.price_inr * (v_pricing.final_price / 99.0));
    
    RETURN QUERY SELECT
        v_track.id,
        v_track.title,
        v_track.price_inr,
        v_pricing.country_code,
        v_pricing.country_name,
        v_pricing.currency_code,
        v_pricing.currency_symbol,
        v_pricing.currency_name,
        v_pricing.currency_decimals,
        v_final_price,
        v_pricing.currency_symbol || (v_final_price / POWER(10, v_pricing.currency_decimals))::TEXT,
        v_pricing.currency_code,
        v_pricing.tier,
        false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- TRIGGER: Auto-update updated_at timestamp
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_regional_pricing_updated_at
    BEFORE UPDATE ON public.regional_pricing
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- VIEW: Active regional pricing summary
-- ============================================================
CREATE VIEW public.v_regional_pricing_summary AS
SELECT
    country_code,
    country_name,
    currency_code,
    currency_symbol,
    currency_name,
    tier,
    final_price,
    display_price,
    tier,
    affordability_index,
    is_active
FROM public.regional_pricing
WHERE is_active = true
ORDER BY 
    CASE tier 
        WHEN 'premium' THEN 1
        WHEN 'standard' THEN 2
        WHEN 'emerging' THEN 3
        WHEN 'developing' THEN 4
    END,
    country_name;

-- ============================================================
-- GRANT permissions
-- ============================================================
GRANT SELECT ON public.regional_pricing TO anon, authenticated;
GRANT SELECT ON public.v_regional_pricing_summary TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_localized_track_price TO anon, authenticated;

-- ============================================================
-- INSERT: Regional Pricing Data (70+ countries)
-- PPP-adjusted, affordable pricing for global markets
-- Base reference: ₹99 INR (India) / $9 USD (US)
-- ============================================================

INSERT INTO public.regional_pricing (
    country_code, country_name, currency_code, currency_symbol, 
    currency_name, currency_decimals, ppp_conversion_factor, 
    gdp_per_capita_ppp, tier, base_price_inr, ppp_raw_price,
    affordable_cap_price, final_price, display_price,
    monthly_gdp_per_capita, affordability_index
) VALUES
-- ============================================
-- TIER 1: PREMIUM MARKETS (High purchasing power)
-- ============================================
('US', 'United States', 'USD', '$', 'US Dollar', 2, 1.0000, 80034, 'premium', 99, 1200, 3335, 900, '$9.00', 6670, 0.0014),
('CH', 'Switzerland', 'CHF', 'CHF', 'Swiss Franc', 2, 1.1200, 84658, 'premium', 99, 1150, 3527, 1200, 'CHF 12.00', 7055, 0.0017),
('NO', 'Norway', 'NOK', 'kr', 'Norwegian Krone', 2, 9.2000, 78128, 'premium', 99, 13500, 32500, 12900, 'kr 129', 6510, 0.0020),
('SG', 'Singapore', 'SGD', 'S$', 'Singapore Dollar', 2, 1.3000, 133737, 'premium', 99, 1550, 5570, 1600, 'S$16.00', 11145, 0.0014),
('LU', 'Luxembourg', 'EUR', '€', 'Euro', 2, 0.8200, 143743, 'premium', 99, 1050, 5990, 1100, '€11.00', 11980, 0.0009),
('QA', 'Qatar', 'QAR', '﷼', 'Qatari Riyal', 2, 3.2500, 114210, 'premium', 99, 3900, 4760, 3900, '﷼39.00', 9520, 0.0041),
('AE', 'United Arab Emirates', 'AED', 'د.إ', 'UAE Dirham', 2, 3.3000, 78255, 'premium', 99, 4000, 3260, 3900, 'د.إ39.00', 6520, 0.0060),
('HK', 'Hong Kong', 'HKD', 'HK$', 'Hong Kong Dollar', 2, 7.8000, 75128, 'premium', 99, 9400, 31300, 8900, 'HK$89.00', 6260, 0.0014),
('IS', 'Iceland', 'ISK', 'kr', 'Icelandic Króna', 0, 125.0000, 69833, 'premium', 99, 12500, 29100, 11900, 'kr 1,190', 5820, 0.0020),

-- ============================================
-- TIER 2: STANDARD MARKETS (Developed economies)
-- ============================================
('AU', 'Australia', 'AUD', 'A$', 'Australian Dollar', 2, 1.4500, 64964, 'standard', 99, 1750, 2705, 1800, 'A$18.00', 5410, 0.0033),
('CA', 'Canada', 'CAD', 'C$', 'Canadian Dollar', 2, 1.2000, 60177, 'standard', 99, 1450, 2505, 1500, 'C$15.00', 5015, 0.0030),
('GB', 'United Kingdom', 'GBP', '£', 'British Pound', 2, 0.7200, 56836, 'standard', 99, 870, 2370, 900, '£9.00', 4735, 0.0019),
('DE', 'Germany', 'EUR', '€', 'Euro', 2, 0.7700, 63835, 'standard', 99, 950, 2660, 1000, '€10.00', 5320, 0.0019),
('FR', 'France', 'EUR', '€', 'Euro', 2, 0.7500, 55493, 'standard', 99, 920, 2310, 1000, '€10.00', 4625, 0.0022),
('NL', 'Netherlands', 'EUR', '€', 'Euro', 2, 0.8100, 70328, 'standard', 99, 1000, 2930, 1000, '€10.00', 5860, 0.0017),
('SE', 'Sweden', 'SEK', 'kr', 'Swedish Krona', 2, 8.8000, 63877, 'standard', 99, 12500, 26600, 11900, 'kr 119', 5325, 0.0022),
('DK', 'Denmark', 'DKK', 'kr', 'Danish Krone', 2, 6.1000, 71967, 'standard', 99, 8500, 30000, 7900, 'kr 79', 5995, 0.0013),
('FI', 'Finland', 'EUR', '€', 'Euro', 2, 0.8300, 58089, 'standard', 99, 1020, 2420, 1000, '€10.00', 4840, 0.0021),
('IE', 'Ireland', 'EUR', '€', 'Euro', 2, 0.8400, 124596, 'standard', 99, 1030, 5190, 1100, '€11.00', 10385, 0.0011),
('JP', 'Japan', 'JPY', '¥', 'Japanese Yen', 0, 102.5000, 52120, 'standard', 99, 12300, 21700, 14900, '¥1,490', 4345, 0.0034),
('KR', 'South Korea', 'KRW', '₩', 'South Korean Won', 0, 850.2000, 56706, 'standard', 99, 102000, 236000, 129000, '₩12,900', 4725, 0.0027),
('IL', 'Israel', 'ILS', '₪', 'Israeli Shekel', 2, 3.4500, 54771, 'standard', 99, 4150, 2280, 3900, '₪39.00', 4565, 0.0085),
('NZ', 'New Zealand', 'NZD', 'NZ$', 'New Zealand Dollar', 2, 1.4800, 53791, 'standard', 99, 1780, 2240, 1800, 'NZ$18.00', 4485, 0.0040),
('BE', 'Belgium', 'EUR', '€', 'Euro', 2, 0.8100, 62065, 'standard', 99, 1000, 2585, 1000, '€10.00', 5170, 0.0019),
('AT', 'Austria', 'EUR', '€', 'Euro', 2, 0.8000, 63206, 'standard', 99, 990, 2635, 1000, '€10.00', 5265, 0.0019),
('IT', 'Italy', 'EUR', '€', 'Euro', 2, 0.7400, 50927, 'standard', 99, 910, 2120, 1000, '€10.00', 4245, 0.0024),
('ES', 'Spain', 'EUR', '€', 'Euro', 2, 0.7000, 46410, 'standard', 99, 860, 1935, 900, '€9.00', 3865, 0.0023),
('PT', 'Portugal', 'EUR', '€', 'Euro', 2, 0.6200, 42067, 'standard', 99, 810, 1755, 900, '€9.00', 3505, 0.0026),
('CZ', 'Czech Republic', 'CZK', 'Kč', 'Czech Koruna', 2, 13.5000, 50961, 'standard', 99, 16200, 21200, 15900, 'Kč 1,590', 4245, 0.0037),

-- ============================================
-- TIER 3: EMERGING MARKETS (Upper-middle income)
-- ============================================
('CN', 'China', 'CNY', '¥', 'Chinese Yuan', 2, 3.5500, 23382, 'emerging', 99, 4300, 9750, 3900, '¥39.00', 1950, 0.0200),
('BR', 'Brazil', 'BRL', 'R$', 'Brazilian Real', 2, 2.2000, 20830, 'emerging', 99, 2650, 8700, 2490, 'R$24.90', 1735, 0.0144),
('RU', 'Russia', 'RUB', '₽', 'Russian Ruble', 2, 26.5000, 35310, 'emerging', 99, 32000, 14700, 29900, '₽2,990', 2940, 0.0102),
('MX', 'Mexico', 'MXN', 'MX$', 'Mexican Peso', 2, 8.8000, 24971, 'emerging', 99, 10600, 10400, 9900, 'MX$99.00', 2080, 0.0048),
('TR', 'Turkey', 'TRY', '₺', 'Turkish Lira', 2, 8.1500, 38384, 'emerging', 99, 9800, 16000, 8900, '₺89.00', 3195, 0.0028),
('PL', 'Poland', 'PLN', 'zł', 'Polish Zloty', 2, 1.7000, 45113, 'emerging', 99, 2050, 18800, 1990, 'zł19.90', 3760, 0.0053),
('HU', 'Hungary', 'HUF', 'Ft', 'Hungarian Forint', 0, 125.5000, 40682, 'emerging', 99, 150000, 169500, 149000, 'Ft 149,000', 3390, 0.0440),
('RO', 'Romania', 'RON', 'lei', 'Romanian Leu', 2, 1.8500, 39558, 'emerging', 99, 2230, 16500, 2290, 'lei 22.90', 3295, 0.0069),
('MY', 'Malaysia', 'MYR', 'RM', 'Malaysian Ringgit', 2, 1.7500, 37377, 'emerging', 99, 2100, 15550, 1990, 'RM 19.90', 3115, 0.0064),
('TH', 'Thailand', 'THB', '฿', 'Thai Baht', 2, 12.8000, 23507, 'emerging', 99, 15500, 9800, 14900, '฿149', 1960, 0.0076),
('ZA', 'South Africa', 'ZAR', 'R', 'South African Rand', 2, 7.0500, 15723, 'emerging', 99, 8500, 6550, 7900, 'R 79', 1310, 0.0060),
('CL', 'Chile', 'CLP', '$', 'Chilean Peso', 0, 355.0000, 28521, 'emerging', 99, 43000, 11900, 39900, '$ 39,900', 2375, 0.0017),
('AR', 'Argentina', 'ARS', '$', 'Argentine Peso', 2, 145.0000, 22688, 'emerging', 99, 176000, 94500, 169000, '$ 1,690', 1890, 0.0894),
('CO', 'Colombia', 'COP', '$', 'Colombian Peso', 0, 1350.0000, 19182, 'emerging', 99, 1630000, 799000, 1490000, '$ 14,900', 1595, 0.0934),
('PE', 'Peru', 'PEN', 'S/', 'Peruvian Sol', 2, 1.6000, 15668, 'emerging', 99, 1900, 6530, 1790, 'S/ 17.90', 1305, 0.0137),
('MY', 'Malaysia', 'MYR', 'RM', 'Malaysian Ringgit', 2, 1.7500, 37377, 'emerging', 99, 2100, 15550, 1990, 'RM 19.90', 3115, 0.0064),
('ID', 'Indonesia', 'IDR', 'Rp', 'Indonesian Rupiah', 0, 4350.0000, 15440, 'emerging', 99, 5200000, 645000, 4900000, 'Rp 49,000', 1285, 0.0318),
('PH', 'Philippines', 'PHP', '₱', 'Philippine Peso', 2, 18.8000, 11136, 'emerging', 99, 22500, 46500, 19900, '₱199', 930, 0.0214),
('VN', 'Vietnam', 'VND', '₫', 'Vietnamese Dong', 0, 7500.0000, 14489, 'emerging', 99, 9000000, 6050000, 7900000, '₫ 79,000', 1205, 0.0655),
('TH', 'Thailand', 'THB', '฿', 'Thai Baht', 2, 12.8000, 23507, 'emerging', 99, 15500, 9800, 14900, '฿149', 1960, 0.0076),

-- ============================================
-- TIER 4: DEVELOPING MARKETS (Lower-middle & low income)
-- ============================================
('IN', 'India', 'INR', '₹', 'Indian Rupee', 2, 22.4000, 9073, 'developing', 99, 27000, 38000, 9900, '₹99', 755, 0.0131),
('PK', 'Pakistan', 'PKR', 'Rs', 'Pakistani Rupee', 2, 31.5000, 6721, 'developing', 99, 38000, 28000, 29900, 'Rs 299', 560, 0.0534),
('BD', 'Bangladesh', 'BDT', '৳', 'Bangladeshi Taka', 2, 29.2000, 8685, 'developing', 99, 35000, 36000, 29900, '৳ 299', 725, 0.0412),
('NG', 'Nigeria', 'NGN', '₦', 'Nigerian Naira', 2, 210.0000, 5953, 'developing', 99, 250000, 24800, 199000, '₦ 1,990', 495, 0.0402),
('EG', 'Egypt', 'EGP', '£', 'Egyptian Pound', 2, 7.5500, 16984, 'developing', 99, 9000, 7080, 7900, '£ 79', 1415, 0.0056),
('KE', 'Kenya', 'KES', 'KSh', 'Kenyan Shilling', 2, 46.5000, 6589, 'developing', 99, 56000, 27500, 49000, 'KSh 490', 550, 0.0891),
('GH', 'Ghana', 'GHS', '₵', 'Ghanaian Cedi', 2, 2.8500, 7694, 'developing', 99, 3450, 3200, 2990, '₵ 29.90', 640, 0.0467),
('LK', 'Sri Lanka', 'LKR', 'Rs', 'Sri Lankan Rupee', 2, 35.2000, 14144, 'developing', 99, 42500, 59000, 39000, 'Rs 390', 1180, 0.0331),
('NP', 'Nepal', 'NPR', 'Rs', 'Nepalese Rupee', 2, 36.8000, 5298, 'developing', 99, 44500, 22000, 39900, 'Rs 399', 440, 0.0907),
('MM', 'Myanmar', 'MMK', 'K', 'Myanmar Kyat', 0, 290.0000, 5100, 'developing', 99, 345000, 21250, 299000, 'K 299,000', 425, 0.0703),
('KH', 'Cambodia', 'KHR', '៛', 'Cambodian Riel', 0, 1650.0000, 5879, 'developing', 99, 1950000, 245000, 1990000, '៛ 19,900', 490, 0.0406),
('LA', 'Laos', 'LAK', '₭', 'Lao Kip', 0, 2800.0000, 8700, 'developing', 99, 3300000, 362500, 2990000, '₭ 299,000', 725, 0.0412),
('MN', 'Mongolia', 'MNT', '₮', 'Mongolian Tugrik', 0, 760.0000, 14500, 'developing', 99, 900000, 604000, 790000, '₮ 790,000', 1210, 0.0100),
('NP', 'Nepal', 'NPR', 'Rs', 'Nepalese Rupee', 2, 36.8000, 5298, 'developing', 99, 44500, 22000, 39900, 'Rs 399', 440, 0.0907),
('AF', 'Afghanistan', 'AFN', '؋', 'Afghan Afghani', 2, 15.2000, 2474, 'developing', 99, 18500, 10300, 14900, '؋ 149', 205, 0.0723),
('ET', 'Ethiopia', 'ETB', 'Br', 'Ethiopian Birr', 2, 12.8000, 3220, 'developing', 99, 15500, 13400, 11900, 'Br 119', 268, 0.0444),
('TZ', 'Tanzania', 'TZS', 'Sh', 'Tanzanian Shilling', 0, 780.0000, 3424, 'developing', 99, 950000, 142500, 790000, 'Sh 790,000', 285, 0.0278),
('UG', 'Uganda', 'UGX', 'Sh', 'Ugandan Shilling', 0, 1050.0000, 3150, 'developing', 99, 1280000, 131000, 990000, 'Sh 990,000', 263, 0.0375),
('ZW', 'Zimbabwe', 'ZWL', '$', 'Zimbabwean Dollar', 2, 50.0000, 2900, 'developing', 99, 6200, 12000, 9900, 'ZWL 99', 240, 0.0413);

-- ============================================
-- END OF REGIONAL PRICING DATA
-- ============================================