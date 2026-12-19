import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, verifyCsrfOrigin } from "@/lib/auth";
import {
  cleanText,
  getClientIp,
  logAuditEvent,
  parseJsonBody,
} from "@/lib/security";

interface InquiryPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  projectType?: string;
  projectLocation?: string;
  timeline?: string;
  description?: string;
  /** Hidden anti-spam honeypot field — must remain empty */
  website?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUSPICIOUS_PAYLOAD_REGEX = /<\s*script|javascript:|data:text\/html/i;

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const clientIp = getClientIp(request);
  const rl = await checkRateLimit(`contact:${clientIp}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    await logAuditEvent("rate_limit_triggered", clientIp, request, "Contact form rate-limited");
    return NextResponse.json(
      {
        ok: false,
        message: `Too many inquiries submitted. Please wait ${rl.retryAfterSec} seconds or message us directly on WhatsApp.`,
      },
      { status: 429 }
    );
  }

  const parsed = await parseJsonBody<InquiryPayload>(request, 16 * 1024);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;

  // Silent honeypot spam rejection
  if (body.website && String(body.website).trim().length > 0) {
    await logAuditEvent("contact_spam_blocked", clientIp, request, "Honeypot field triggered");
    return NextResponse.json({
      ok: true,
      message: "Thank you. Your project inquiry has been received.",
    });
  }

  const fullName = cleanText(body.fullName, 120);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 40);
  const projectType = cleanText(body.projectType, 80);
  const projectLocation = cleanText(body.projectLocation, 160);
  const timeline = cleanText(body.timeline, 80);
  const description = cleanText(body.description, 3000);

  if (!fullName || fullName.length < 2) {
    return NextResponse.json(
      { ok: false, message: "Please enter your full name." },
      { status: 400 }
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { ok: false, message: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  if (!projectLocation) {
    return NextResponse.json(
      { ok: false, message: "Please enter the project location." },
      { status: 400 }
    );
  }

  if (!description || description.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Please share a brief description of your project (at least 10 characters).",
      },
      { status: 400 }
    );
  }

  const combined = `${fullName} ${projectLocation} ${description}`;
  if (SUSPICIOUS_PAYLOAD_REGEX.test(combined)) {
    await logAuditEvent("contact_spam_blocked", email, request, "Malicious script pattern rejected");
    return NextResponse.json(
      { ok: false, message: "Unsupported characters detected in submission." },
      { status: 400 }
    );
  }

  // Duplicate submission protection (5-minute window)
  const dedupeHash = crypto
    .createHash("sha256")
    .update(`${email}:${description.slice(0, 200)}`)
    .digest("hex")
    .slice(0, 24);
  const dedupe = await checkRateLimit(`contact-dup:${dedupeHash}`, 1, 5 * 60 * 1000);
  if (!dedupe.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "This inquiry was already submitted recently. Please wait a few minutes before resending.",
      },
      { status: 429 }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const contactToEmail = process.env.CONTACT_TO_EMAIL;
  const contactFromEmail =
    process.env.CONTACT_FROM_EMAIL || "ALOY PROJECTS <onboarding@resend.dev>";
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

  if (resendApiKey && contactToEmail) {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: contactFromEmail,
        to: [contactToEmail],
        reply_to: email,
        subject: `New Project Inquiry — ${projectType || "Interior Design"} (${fullName})`,
        text: [
          `New Website Project Inquiry — ALOY PROJECTS`,
          ``,
          `Full Name: ${fullName}`,
          `Email: ${email}`,
          `Phone: ${phone || "Not provided"}`,
          `Project Type: ${projectType || "Not specified"}`,
          `Project Location: ${projectLocation}`,
          `Estimated Timeline: ${timeline || "Not specified"}`,
          ``,
          `Project Description:`,
          description,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!emailResponse.ok) {
      await logAuditEvent(
        "contact_delivery_error",
        email,
        request,
        `Resend returned HTTP ${emailResponse.status}`
      );
      return NextResponse.json(
        {
          ok: false,
          message:
            "The email delivery service returned an error. Please reach us directly on WhatsApp.",
        },
        { status: 502 }
      );
    }

    await logAuditEvent("contact_submitted", email, request, `Inquiry (${projectType})`);
    return NextResponse.json({
      ok: true,
      message:
        "Thank you. Your project inquiry has been sent to ALOY PROJECTS. We will respond shortly.",
    });
  }

  if (webhookUrl) {
    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "aloyprojects.com",
        submittedAt: new Date().toISOString(),
        fullName,
        email,
        phone,
        projectType,
        projectLocation,
        timeline,
        description,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!webhookResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Could not deliver your inquiry via the configured endpoint. Please reach us on WhatsApp.",
        },
        { status: 502 }
      );
    }

    await logAuditEvent("contact_submitted", email, request, `Webhook inquiry (${projectType})`);
    return NextResponse.json({
      ok: true,
      message:
        "Thank you. Your project inquiry has been received by ALOY PROJECTS.",
    });
  }

  return NextResponse.json(
    {
      ok: false,
      configurationRequired: true,
      message:
        "Your inquiry details are valid, but automated email delivery is awaiting studio configuration (RESEND_API_KEY + CONTACT_TO_EMAIL, or CONTACT_WEBHOOK_URL). You can send your completed brief directly to ALOY PROJECTS on WhatsApp below.",
    },
    { status: 503 }
  );
}
