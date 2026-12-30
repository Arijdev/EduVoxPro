import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { TRACKS } from "@/data/curriculum";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function buildDefaultInrResponse(trackPriceINR: number) {
  return NextResponse.json({
    currency: "INR",
    amount: trackPriceINR,
    displayPrice: `₹${trackPriceINR.toLocaleString("en-IN")}`,
    symbol: "₹",
    country: "IN",
    localizedPrice: 99,
  });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const trackId = searchParams.get("trackId");
    const countryCode = req.headers.get("cf-ipcountry") || "IN";

    if (!trackId) {
      return NextResponse.json({ error: "trackId is required" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Resolve track price in INR (DB if configured, local curriculum fallback)
    let trackPriceINR: number | null = null;
    if (supabaseUrl && supabaseAnon) {
      const { data: dbTrack } = await createClient(supabaseUrl, supabaseAnon, {
        auth: { persistSession: false },
      })
        .from("tracks")
        .select("price_inr, is_free")
        .eq("id", trackId)
        .maybeSingle();

      if (dbTrack) {
        if (dbTrack.is_free || dbTrack.price_inr <= 0) {
          return NextResponse.json({ free: true });
        }
        trackPriceINR = dbTrack.price_inr;
      }
    }

    if (trackPriceINR == null) {
      const localTrack = TRACKS.find((t) => t.id === trackId);
      if (!localTrack) {
        return NextResponse.json({ error: "Track not found" }, { status: 404 });
      }
      if (localTrack.isFree || localTrack.priceINR <= 0) {
        return NextResponse.json({ free: true });
      }
      trackPriceINR = localTrack.priceINR;
    }

    if (!supabaseUrl || !supabaseServiceKey || countryCode === "IN") {
      return buildDefaultInrResponse(trackPriceINR);
    }

    // Use service role to bypass RLS for pricing lookup
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Get localized pricing from database
    let { data: pricing } = await supabaseAdmin
      .from("regional_pricing")
      .select("*")
      .eq("country_code", countryCode)
      .eq("is_active", true)
      .single();

    // Fallback to US
    if (!pricing) {
      const { data: fallback } = await supabaseAdmin
        .from("regional_pricing")
        .select("*")
        .eq("country_code", "US")
        .eq("is_active", true)
        .single();
      pricing = fallback;
    }

    if (!pricing) {
      return buildDefaultInrResponse(trackPriceINR);
    }

    // Calculate localized amount: track_price_inr * (country_final_price / 99)
    const localizedAmount = Math.round(trackPriceINR * (pricing.final_price / 99));

    const displayPrice = pricing.currency_symbol + (localizedAmount / Math.pow(10, pricing.currency_decimals)).toLocaleString();

    return NextResponse.json({
      currency: pricing.currency_code,
      amount: localizedAmount,
      displayPrice,
      symbol: pricing.currency_symbol,
      country: pricing.country_code,
      localizedPrice: pricing.final_price,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch localized price." },
      { status: 500 }
    );
  }
}