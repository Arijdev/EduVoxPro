import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_INR_CONFIG = {
  currency: "INR",
  symbol: "₹",
  decimals: 0,
  country: "IN",
  localizedBase99: 99,
};

export async function GET(req: Request) {
  try {
    const countryCode = req.headers.get("cf-ipcountry") || "IN";
    if (countryCode === "IN") {
      return NextResponse.json(DEFAULT_INR_CONFIG);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(DEFAULT_INR_CONFIG);
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    let { data: pricing } = await supabaseAdmin
      .from("regional_pricing")
      .select("currency_code, currency_symbol, currency_decimals, country_code, final_price")
      .eq("country_code", countryCode)
      .eq("is_active", true)
      .single();

    if (!pricing) {
      const { data: fallback } = await supabaseAdmin
        .from("regional_pricing")
        .select("currency_code, currency_symbol, currency_decimals, country_code, final_price")
        .eq("country_code", "US")
        .eq("is_active", true)
        .single();
      pricing = fallback;
    }

    if (!pricing) {
      return NextResponse.json(DEFAULT_INR_CONFIG);
    }

    return NextResponse.json({
      currency: pricing.currency_code,
      symbol: pricing.currency_symbol,
      decimals: pricing.currency_decimals,
      country: pricing.country_code,
      localizedBase99: pricing.final_price,
    });
  } catch {
    return NextResponse.json(DEFAULT_INR_CONFIG);
  }
}
