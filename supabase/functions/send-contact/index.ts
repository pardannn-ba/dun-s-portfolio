import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TOPICS = new Set(["project", "feedback", "hi"]);
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 1000;
const NAME_MAX = 80;
const SUBJECT_MAX = 160;

type Payload = {
  name?: unknown;
  email?: unknown;
  topic?: unknown;
  message?: unknown;
  subject?: unknown;
  website?: unknown; // honeypot
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function asTrimmedString(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ ok: false, error: "Method not allowed." }, 405);
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const toEmail = Deno.env.get("CONTACT_TO_EMAIL") ?? "hello@fardan.dev";
  const fromEmail = Deno.env.get("CONTACT_FROM_EMAIL") ?? "Portfolio Contact <onboarding@resend.dev>";

  if (!resendApiKey) {
    return json({ ok: false, error: "Email service is not configured." }, 500);
  }

  let payload: Payload;
  try {
    payload = (await req.json()) as Payload;
  } catch {
    return json({ ok: false, error: "Invalid request body." }, 400);
  }

  // Honeypot: bots often fill hidden fields. Silently accept to avoid signaling detection.
  const website = asTrimmedString(payload.website, 200);
  if (website) {
    return json({ ok: true });
  }

  const name = asTrimmedString(payload.name, NAME_MAX);
  const email = asTrimmedString(payload.email, 254);
  const topic = asTrimmedString(payload.topic, 40);
  const message = asTrimmedString(payload.message, MESSAGE_MAX + 50);
  const subjectInput = asTrimmedString(payload.subject, SUBJECT_MAX);

  if (name.length < 2) {
    return json({ ok: false, error: "Name is required." }, 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return json({ ok: false, error: "A valid email is required." }, 400);
  }
  if (!TOPICS.has(topic)) {
    return json({ ok: false, error: "Invalid topic." }, 400);
  }
  if (message.length < MESSAGE_MIN) {
    return json({ ok: false, error: "Message is too short." }, 400);
  }
  if (message.length > MESSAGE_MAX) {
    return json({ ok: false, error: "Message is too long." }, 400);
  }

  const subject = subjectInput || `Portfolio contact from ${name}`;
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeTopic = escapeHtml(topic);
  const safeMessage = escapeHtml(message).replaceAll("\n", "<br />");

  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif; line-height: 1.6; color: #1f1a24;">
      <h2 style="margin: 0 0 16px;">New portfolio message</h2>
      <p style="margin: 0 0 8px;"><strong>Name:</strong> ${safeName}</p>
      <p style="margin: 0 0 8px;"><strong>Email:</strong> ${safeEmail}</p>
      <p style="margin: 0 0 8px;"><strong>Topic:</strong> ${safeTopic}</p>
      <p style="margin: 0 0 8px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <hr style="border: 0; border-top: 1px solid #e5ddea; margin: 16px 0;" />
      <p style="margin: 0 0 8px;"><strong>Message:</strong></p>
      <p style="margin: 0; white-space: normal;">${safeMessage}</p>
    </div>
  `;

  const text = [
    "New portfolio message",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Topic: ${topic}`,
    `Subject: ${subject}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject,
      html,
      text,
      reply_to: email,
    }),
  });

  if (!resendResponse.ok) {
    const errorText = await resendResponse.text().catch(() => "");
    console.error("Resend error:", resendResponse.status, errorText);
    return json({ ok: false, error: "Failed to send message." }, 502);
  }

  return json({ ok: true });
});
