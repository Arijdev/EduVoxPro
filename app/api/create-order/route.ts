import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient } from "@supabase/supabase-js";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { TRACKS } from "@/data/curriculum";
import { getCurrencyConfig, SUPPORTED_CURRENCIES } from "@/lib/currency";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}

export async function POST(req: Request) {
  try {
    // Rate limiting: 10 orders per minute per IP
    const ip = getClientIp(req);
    const rl = rateLimit(ip, 10, 60000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : undefined;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseAnon) {
      return NextResponse.json(
        { error: "Service is not configured. Please contact support." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false },
      global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in again." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    const payload =
      body && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : null;
    if (!payload) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const amount = payload.amount;
    const receipt = payload.receipt;

    // Detect country from Cloudflare header
    const cfCountry = req.headers.get("cf-ipcountry");
    
    if (!supabaseServiceKey) {
      return NextResponse.json(
        { error: "Service role key not configured." },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, { 
      auth: { persistSession: false } 
    });

    // Get localized pricing from database
    let countryCode = cfCountry || "US";
    let pricing = null;
    const { data: pricingData } = await supabaseAdmin
      .from("regional_pricing")
      .select("*")
      .eq("country_code", countryCode)
      .eq("is_active", true)
      .single();

    if (pricingData) {
      pricing = pricingData;
    } else {
      // Fallback to US if country not found
      const { data: fallbackData } = await supabaseAdmin
        .from("regional_pricing")
        .select("*")
        .eq("country_code", "US")
        .eq("is_active", true)
        .single();
      if (fallbackData) {
        pricing = fallbackData;
      }
    }

    if (!pricing) {
      return NextResponse.json(
        { error: "Pricing configuration unavailable." },
        { status: 500 }
      );
    }

    const currencyConfig = getCurrencyConfig(pricing.currency_code);
    const currency = pricing.currency_code;

    if (!SUPPORTED_CURRENCIES[currency]) {
      return NextResponse.json(
        { error: `Unsupported currency: ${currency}.`, supportedCurrencies: Object.keys(SUPPORTED_CURRENCIES) },
        { status: 400 }
      );
    }

    const amountSubunits = Number(payload.amount);
    const minAmount = currencyConfig.code === "JPY" || currencyConfig.code === "KRW" ? 1 : 100;
    const maxAmount = 10_000_000 * Math.pow(10, currencyConfig.decimals);

    if (!Number.isInteger(amountSubunits) || amountSubunits < minAmount || amountSubunits > maxAmount) {
      return NextResponse.json(
        { error: `Invalid amount for ${currency}.` },
        { status: 400 }
      );
    }

    const trackId = payload.trackId;
    if (!trackId || typeof trackId !== "string" || !/^[a-z0-9_-]{1,64}$/i.test(trackId)) {
      return NextResponse.json({ error: "Invalid track." }, { status: 400 });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Payment gateway is not configured. Please contact support." },
        { status: 500 }
      );
    }

    // Resolve track
    const supabaseClient = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false },
    });

    const { data: dbTrack } = await supabaseClient
      .from("tracks")
      .select("id, price_inr, is_free")
      .eq("id", trackId)
      .maybeSingle();

    let trackPriceINR: number | null = null;
    let trackIsFree = false;
    if (dbTrack) {
      trackPriceINR = Number(dbTrack.price_inr);
      trackIsFree = !!dbTrack.is_free;
    } else {
      const localTrack = TRACKS.find((t) => t.id === trackId);
      if (localTrack) {
        trackPriceINR = localTrack.priceINR;
        trackIsFree = localTrack.isFree;
      }
    }

    if (trackPriceINR == null || !Number.isFinite(trackPriceINR)) {
      return NextResponse.json({ error: "Invalid or unavailable track." }, { status: 400 });
    }

    if (trackIsFree || trackPriceINR <= 0) {
      return NextResponse.json({ error: "This track does not require payment." }, { status: 400 });
    }

    // Calculate expected amount: track_price_inr * (country_final_price / 99)
    const expectedAmount = Math.round(trackPriceINR * (pricing.final_price / 99));

    if (amount !== expectedAmount) {
      return NextResponse.json(
        { error: "Amount mismatch for the selected track.", expected: expectedAmount, received: amount },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const safeReceipt =
      typeof receipt === "string" && receipt.length > 0
        ? receipt.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40)
        : `rcpt_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: Number(payload.amount),
      currency: pricing.currency_code,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        track_id: trackId,
        user_id: user.id,
        user_email: user.email || "",
        source_currency: "INR",
        detected_country: pricing.country_code,
        ppp_tier: pricing.tier,
        localized_price: pricing.final_price,
        base_price_inr: trackPriceINR,
      },
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      currency_symbol: pricing.currency_symbol,
      currency_name: pricing.currency_name,
      decimals: pricing.currency_decimals,
      country: pricing.country_code,
      localized_price: pricing.final_price,
      display_price: pricing.display_price,
      base_price_inr: trackPriceINR,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create payment order." },
      { status: 500 }
    );
  }
}