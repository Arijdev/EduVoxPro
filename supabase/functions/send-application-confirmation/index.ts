import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-webhook-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface CareerApplicationRecord {
  id: string;
  email: string;
  full_name: string;
  role_title: string;
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  // 1. Verify webhook shared secret
  const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
  const providedSecret = req.headers.get("x-webhook-secret");
  if (!webhookSecret || providedSecret !== webhookSecret) {
    return json({ error: "Unauthorized." }, 401);
  }

  // 2. Load required config
  const apiKey = Deno.env.get("BREVO_API_KEY");
  const templateIdRaw = Deno.env.get("BREVO_TEMPLATE_ID");
  const senderEmail = Deno.env.get("SENDER_EMAIL");
  const senderName = Deno.env.get("SENDER_NAME") ?? "EduVoxPro Careers";

  if (!apiKey || !templateIdRaw || !senderEmail) {
    return json({ error: "Email service is not configured." }, 500);
  }

  const templateId = Number.parseInt(templateIdRaw, 10);
  if (Number.isNaN(templateId)) {
    return json({ error: "Invalid template configuration." }, 500);
  }

  // 3. Parse webhook payload
  let record: CareerApplicationRecord;
  try {
    const payload = await req.json();
    record = (payload.record ?? payload) as CareerApplicationRecord;
  } catch {
    return json({ error: "Invalid webhook payload." }, 400);
  }

  if (!record?.email || !record?.full_name) {
    return json({ error: "Missing applicant details in payload." }, 400);
  }

console.log("Sending to Brevo:", {
  sender: { email: senderEmail, name: senderName },
  to: [{ email: record.email, name: record.full_name }],
  templateId,
  params: { FULL_NAME: record.full_name, ROLE_TITLE: record.role_title, APPLICATION_ID: record.id }
});

  // 4. Send email via Brevo SendSmtpEmail
  try {
    const brevoRes = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: senderName },
        to: [{ email: record.email, name: record.full_name }],
        templateId,
        params: {
          FULL_NAME: record.full_name,
          ROLE_TITLE: record.role_title ?? "",
          APPLICATION_ID: record.id ?? "",
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!brevoRes.ok) {
      const detail = await brevoRes.text().catch(() => "");
      console.error("Brevo send failed", brevoRes.status, detail);
      return json(
        { error: "Failed to send confirmation email.", status: brevoRes.status },
        502,
      );
    }

    return json({ success: true }, 200);
  } catch (err) {
    console.error("Unexpected error sending email", err instanceof Error ? err.message : err);
    return json({ error: "Unexpected error while sending email." }, 500);
  }
});