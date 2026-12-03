import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { TRACKS } from "@/data/curriculum";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const trackId = searchParams.get("trackId");
    const countryCode = req.headers.get("cf-ipcountry") || "US";

    if (!trackId) {
      return NextResponse.json({ error: "trackId is required" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnon || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Service not configured." },
        { status: 500 }
      );
    }

    // Use service role to bypass RLS for pricing lookup
    const supabaseAdmin = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });

    // Get track price in INR
    const { data: dbTrack } = await createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
      .from("tracks")
      .select("price_inr, is_free")
      .eq("id", trackId)
      .maybeSingle();

    let trackPriceINR: number | null = null;
    if (dbTrack) {
      if (dbTrack.is_free || dbTrack.price_inr <= 0) {
        return NextResponse.json({ free: true });
      }
      trackPriceINR = dbTrack.price_inr;
    } else {
      const localTrack = TRACKS.find((t) => t.id === trackId);
      if (!localTrack || localTrack.isFree || localTrack.priceINR <= 0) {
        return NextResponse.json({ free: true });
      }
      trackPriceINR = localTrack.priceINR;
    }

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

    if (!pricing || trackPriceINR == null) {
      return NextResponse.json(
        { error: "Pricing configuration unavailable." },
        { status: 500 }
      );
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