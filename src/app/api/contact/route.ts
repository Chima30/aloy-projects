import { NextResponse } from "next/server";

interface InquiryPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  projectType?: string;
  projectLocation?: string;
  timeline?: string;
  description?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: InquiryPayload;

  try {
    body = (await request.json()) as InquiryPayload;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const fullName = (body.fullName ?? "").trim();
  const email = (body.email ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const projectType = (body.projectType ?? "").trim();
  const projectLocation = (body.projectLocation ?? "").trim();
  const timeline = (body.timeline ?? "").trim();
  const description = (body.description ?? "").trim();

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
        message: "Please share a brief description of your project (at least 10 characters).",
      },
      { status: 400 }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const contactToEmail = process.env.CONTACT_TO_EMAIL;
  const contactFromEmail =
    process.env.CONTACT_FROM_EMAIL || "ALOY PROJECTS <onboarding@resend.dev>";
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

  // Option 1: Deliver via Resend email API when configured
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
    });

    if (!emailResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "The email delivery service returned an error. Please reach us directly on WhatsApp.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "Thank you. Your project inquiry has been sent to ALOY PROJECTS. We will respond shortly.",
    });
  }

  // Option 2: Deliver via configured Webhook (Formspree, Make, Zapier, CRM, etc.)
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

    return NextResponse.json({
      ok: true,
      message:
        "Thank you. Your project inquiry has been received by ALOY PROJECTS.",
    });
  }

  // Transparently report missing credentials rather than pretending email was sent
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
