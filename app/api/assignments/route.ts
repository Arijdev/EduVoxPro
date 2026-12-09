import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { TRACKS, MODULES } from "@/data/curriculum";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

async function getAuthenticatedContext(req: Request) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnon) {
    return { error: NextResponse.json({ error: "Service not configured." }, { status: 500, headers: SECURITY_HEADERS }) };
  }

  if (!token) {
    return { error: NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: SECURITY_HEADERS }) };
  }

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return { error: NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: SECURITY_HEADERS }) };
  }

  return { supabase, user };
}

export async function GET(req: Request) {
  try {
    const ctx = await getAuthenticatedContext(req);
    if ("error" in ctx) return ctx.error;

    const { searchParams } = new URL(req.url);
    const trackId = sanitizeText(searchParams.get("trackId"), 64);

    let query = ctx.supabase
      .from("assignment_submissions")
      .select("id, track_id, module_id, submission_url, notes, status, updated_at")
      .eq("user_id", ctx.user.id);

    if (trackId) {
      query = query.eq("track_id", trackId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ submissions: [] }, { status: 200, headers: SECURITY_HEADERS });
    }

    return NextResponse.json({ submissions: data ?? [] }, { status: 200, headers: SECURITY_HEADERS });
  } catch {
    return NextResponse.json({ submissions: [] }, { status: 200, headers: SECURITY_HEADERS });
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = rateLimit(`assignments:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a moment and try again." },
        { status: 429, headers: SECURITY_HEADERS }
      );
    }

    const ctx = await getAuthenticatedContext(req);
    if ("error" in ctx) return ctx.error;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400, headers: SECURITY_HEADERS });
    }

    const payload =
      body && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : null;
    if (!payload) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400, headers: SECURITY_HEADERS });
    }

    const trackId = sanitizeText(payload.trackId, 64);
    const moduleId = sanitizeText(payload.moduleId, 80);
    const submissionUrl = sanitizeText(payload.submissionUrl, 300);
    const notes = sanitizeText(payload.notes, 1500);

    const track = TRACKS.find((t) => t.id === trackId);
    if (!track) {
      return NextResponse.json({ error: "Invalid course track." }, { status: 400, headers: SECURITY_HEADERS });
    }

    const trackModules = MODULES[track.slug] || [];
    if (!trackModules.some((m) => m.id === moduleId)) {
      return NextResponse.json({ error: "Invalid module for this track." }, { status: 400, headers: SECURITY_HEADERS });
    }

    if (!submissionUrl || !isValidHttpUrl(submissionUrl)) {
      return NextResponse.json(
        { error: "Please provide a valid GitHub, CodePen, Vercel, or Netlify URL starting with https:// or http://." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    // Verify enrollment authorization before accepting assignment
    const { data: enrollment } = await ctx.supabase
      .from("enrollments")
      .select("id")
      .eq("user_id", ctx.user.id)
      .eq("track_id", trackId)
      .in("status", ["active", "completed"])
      .maybeSingle();

    if (!enrollment) {
      return NextResponse.json(
        { error: "You must be enrolled in this course to submit assignments." },
        { status: 403, headers: SECURITY_HEADERS }
      );
    }

    const { data: saved, error: upsertError } = await ctx.supabase
      .from("assignment_submissions")
      .upsert(
        {
          user_id: ctx.user.id,
          track_id: trackId,
          module_id: moduleId,
          submission_url: submissionUrl,
          notes: notes || null,
          status: "submitted",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,module_id" }
      )
      .select("id, track_id, module_id, submission_url, notes, status, updated_at")
      .single();

    if (upsertError) {
      return NextResponse.json(
        { error: "Unable to save assignment submission right now." },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, submission: saved },
      { status: 201, headers: SECURITY_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while submitting assignment." },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}
