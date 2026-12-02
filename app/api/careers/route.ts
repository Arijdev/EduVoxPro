import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { CAREER_ROLES, VALID_CAREER_ROLE_IDS } from "@/data/careers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
};

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function sanitizeMultilineText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function hasValidResumeMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false;
  if (ext === "pdf") {
    // %PDF-
    return (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46
    );
  }
  if (ext === "docx") {
    // PK\x03\x04 (ZIP container)
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }
  if (ext === "doc") {
    // OLE2 Compound File
    return (
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0
    );
  }
  return false;
}

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const authToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : "";
    if (!authToken) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401, headers: SECURITY_HEADERS }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseAnon) {
      return NextResponse.json(
        { error: "Service not configured." },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    const authClient = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user: authUser },
      error: authError,
    } = await authClient.auth.getUser(authToken);

    if (authError || !authUser?.email) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401, headers: SECURITY_HEADERS }
      );
    }

    const dbClient = createClient(
      supabaseUrl,
      supabaseServiceKey || supabaseAnon,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data, error } = await dbClient
      .from("career_applications")
      .select("id, role_id, role_title, status, resume_filename, created_at")
      .eq("email", authUser.email.toLowerCase())
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { applications: [] },
        { status: 200, headers: SECURITY_HEADERS }
      );
    }

    const applications = (data ?? []).map((row) => ({
      id: row.id,
      roleId: row.role_id,
      roleTitle: row.role_title,
      status: row.status,
      resumeFilename: row.resume_filename,
      createdAt: row.created_at,
    }));

    return NextResponse.json(
      { applications },
      { status: 200, headers: SECURITY_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { applications: [] },
      { status: 200, headers: SECURITY_HEADERS }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const cfRay = req.headers.get("cf-ray") ?? null;

    // 1. IP-based rate limit: max 5 applications per 15 minutes
    const ipLimit = rateLimit(`careers:ip:${ip}`, 5, 15 * 60_000);
    if (!ipLimit.allowed) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((ipLimit.resetTime - Date.now()) / 1000)
      );
      return NextResponse.json(
        { error: "Too many application attempts. Please wait a few minutes and try again." },
        {
          status: 429,
          headers: {
            ...SECURITY_HEADERS,
            "Retry-After": String(retryAfterSec),
          },
        }
      );
    }

    // 1.5 Require authenticated Supabase user
    const authHeader = req.headers.get("authorization");
    const authToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : "";
    if (!authToken) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to apply." },
        { status: 401, headers: SECURITY_HEADERS }
      );
    }

    const supabaseUrlAuth = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonAuth = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrlAuth || !supabaseAnonAuth) {
      return NextResponse.json(
        { error: "Authentication service is not configured." },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    const authClient = createClient(supabaseUrlAuth, supabaseAnonAuth, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user: authUser },
      error: authError,
    } = await authClient.auth.getUser(authToken);
    if (authError || !authUser) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in again to apply." },
        { status: 401, headers: SECURITY_HEADERS }
      );
    }

    // 2. Parse multipart/form-data
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { error: "Invalid form submission payload." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    // 3. Honeypot check (silently discard automated spam)
    const honeypot = sanitizeText(formData.get("website"), 100);
    if (honeypot.length > 0) {
      return NextResponse.json({ success: true }, { headers: SECURITY_HEADERS });
    }

    // 4. Cloudflare Turnstile verification
    const turnstileToken =
      typeof formData.get("turnstileToken") === "string"
        ? (formData.get("turnstileToken") as string)
        : "";
    const turnstileOk = await verifyTurnstileToken({
      token: turnstileToken,
      ip,
      expectedAction: "career_apply",
    });
    if (!turnstileOk) {
      return NextResponse.json(
        {
          error:
            "Cloudflare security verification failed. Please complete the challenge and try again.",
        },
        { status: 403, headers: SECURITY_HEADERS }
      );
    }

    // 5. Validate & sanitize role and applicant fields
    const roleId = sanitizeText(formData.get("roleId"), 64);
    if (!VALID_CAREER_ROLE_IDS.has(roleId)) {
      return NextResponse.json(
        { error: "Invalid role selected." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    const matchedRole = CAREER_ROLES.find((r) => r.id === roleId)!;

    const fullName = sanitizeText(formData.get("fullName"), 100);
    const email = sanitizeText(formData.get("email"), 120).toLowerCase();
    const phone = sanitizeText(formData.get("phone"), 24);
    const portfolioUrl = sanitizeText(formData.get("portfolioUrl"), 300);
    const experienceRaw = sanitizeText(formData.get("experienceYears"), 4);
    const coverLetter = sanitizeMultilineText(formData.get("coverLetter"), 3000);

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    if (phone && !/^[+\d\s().-]{7,20}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    if (portfolioUrl && !isValidHttpUrl(portfolioUrl)) {
      return NextResponse.json(
        { error: "Portfolio/LinkedIn URL must start with https:// or http://." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const experienceYears = Number.parseInt(experienceRaw || "0", 10);
    if (
      Number.isNaN(experienceYears) ||
      experienceYears < 0 ||
      experienceYears > 60
    ) {
      return NextResponse.json(
        { error: "Years of experience must be between 0 and 60." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    if (coverLetter.length < 20) {
      return NextResponse.json(
        { error: "Please write a brief note (at least 20 characters) about your fit for this role." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    // 6. Per-email + role rate limit (prevent duplicate spam)
    const emailLimit = rateLimit(
      `careers:email:${email}:${roleId}`,
      2,
      60 * 60_000
    );
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: "You have already submitted an application for this role recently." },
        { status: 429, headers: SECURITY_HEADERS }
      );
    }

    // 7. Validate resume upload (size, extension, MIME, magic bytes)
    const resumeEntry = formData.get("resume");
    if (!(resumeEntry instanceof File)) {
      return NextResponse.json(
        { error: "Please attach your resume (PDF, DOC, or DOCX)." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    if (resumeEntry.size <= 0 || resumeEntry.size > MAX_RESUME_BYTES) {
      return NextResponse.json(
        { error: "Resume file must be between 1 byte and 5 MB." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const rawFilename = resumeEntry.name || "resume.pdf";
    const ext = rawFilename.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Unsupported resume format. Only PDF, DOC, and DOCX files are accepted." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    if (resumeEntry.type && !ALLOWED_MIME_TYPES.has(resumeEntry.type)) {
      return NextResponse.json(
        { error: "Invalid file MIME type for resume upload." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const fileBuffer = Buffer.from(await resumeEntry.arrayBuffer());
    if (!hasValidResumeMagicBytes(fileBuffer, ext)) {
      return NextResponse.json(
        { error: "Resume file signature does not match a valid PDF, DOC, or DOCX document." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    // 8. Initialize Supabase client and upload resume + insert application record
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Application storage service is not configured." },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const safeStoragePath = `${roleId}/${crypto.randomUUID()}.${ext}`;
    const safeOriginalFilename = sanitizeText(rawFilename, 150) || `resume.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("career-resumes")
      .upload(safeStoragePath, fileBuffer, {
        contentType: resumeEntry.type || "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return NextResponse.json(
        { error: "Failed to upload resume to secure storage.", detail: uploadError.message },
        { status: 502, headers: SECURITY_HEADERS }
      );
    }

    const { data: insertedRow, error: dbError } = await supabase
      .from("career_applications")
      .insert({
        role_id: matchedRole.id,
        role_title: matchedRole.title,
        full_name: fullName,
        email,
        phone: phone || null,
        portfolio_url: portfolioUrl || null,
        experience_years: experienceYears,
        cover_letter: coverLetter,
        resume_path: safeStoragePath,
        resume_filename: safeOriginalFilename,
        resume_size_bytes: resumeEntry.size,
        client_ip: ip,
        cf_ray: cfRay,
        turnstile_verified: true,
        status: "submitted",
      })
      .select("id, role_id, role_title, status, resume_filename, created_at")
      .single();

    if (dbError) {
      console.error("Database insert error:", dbError);
      // Clean up orphaned storage object on DB failure
      await supabase.storage.from("career-resumes").remove([safeStoragePath]);
      return NextResponse.json(
        { error: "Unable to save your application right now.", detail: dbError.message },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        applicationId: insertedRow?.id ?? null,
        roleTitle: matchedRole.title,
        application: {
          id: insertedRow?.id ?? crypto.randomUUID(),
          roleId: insertedRow?.role_id ?? matchedRole.id,
          roleTitle: insertedRow?.role_title ?? matchedRole.title,
          status: insertedRow?.status ?? "submitted",
          resumeFilename: insertedRow?.resume_filename ?? safeOriginalFilename,
          createdAt: insertedRow?.created_at ?? new Date().toISOString(),
        },
      },
      { status: 201, headers: SECURITY_HEADERS }
    );
  } catch (err) {
    console.error("Career application error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your application.", detail: err instanceof Error ? err.message : String(err) },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const authToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : "";
    if (!authToken) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401, headers: SECURITY_HEADERS }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseAnon) {
      return NextResponse.json(
        { error: "Service not configured." },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    const authClient = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user: authUser },
      error: authError,
    } = await authClient.auth.getUser(authToken);

    if (authError || !authUser?.email) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401, headers: SECURITY_HEADERS }
      );
    }

    const { searchParams } = new URL(req.url);
    const applicationId = searchParams.get("id");
    if (!applicationId) {
      return NextResponse.json(
        { error: "Application ID is required." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const dbClient = createClient(
      supabaseUrl,
      supabaseServiceKey || supabaseAnon,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    // Verify the application belongs to the user
    const { data: application, error: fetchError } = await dbClient
      .from("career_applications")
      .select("id, email, resume_path")
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404, headers: SECURITY_HEADERS }
      );
    }

    if (application.email.toLowerCase() !== authUser.email.toLowerCase()) {
      return NextResponse.json(
        { error: "Unauthorized to withdraw this application." },
        { status: 403, headers: SECURITY_HEADERS }
      );
    }

    // Delete the resume from storage if exists
    if (application.resume_path) {
      await dbClient.storage.from("career-resumes").remove([application.resume_path]);
    }

    // Delete the application record
    const { error: deleteError } = await dbClient
      .from("career_applications")
      .delete()
      .eq("id", applicationId);

    if (deleteError) {
      return NextResponse.json(
        { error: "Failed to withdraw application.", detail: deleteError.message },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, message: "Application withdrawn successfully." },
      { status: 200, headers: SECURITY_HEADERS }
    );
  } catch (err) {
    console.error("Withdraw application error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while withdrawing your application.", detail: err instanceof Error ? err.message : String(err) },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}
