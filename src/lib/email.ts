export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY || process.env.RESEND_API_KEY);
}

export function getActiveEmailProvider(): "brevo" | "resend" | "none" {
  if (process.env.BREVO_API_KEY) return "brevo";
  if (process.env.RESEND_API_KEY) return "resend";
  return "none";
}

/**
 * Sends transactional email via Brevo (preferred when no custom domain is verified yet)
 * or Resend (when custom domain is verified).
 */
export async function sendStudioEmail(
  input: SendEmailInput
): Promise<{ ok: true; provider: "brevo" | "resend" } | { ok: false; status: number; provider: "brevo" | "resend" | "none" }> {
  const brevoApiKey = process.env.BREVO_API_KEY;

  if (brevoApiKey) {
    const senderEmail =
      process.env.BREVO_SENDER_EMAIL ||
      process.env.CONTACT_TO_EMAIL ||
      "aloyprojectsltd@gmail.com";
    const senderName = process.env.BREVO_SENDER_NAME || "ALOY PROJECTS";

    const payload: Record<string, unknown> = {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: input.to }],
      subject: input.subject,
      textContent: input.text,
    };
    if (input.replyTo) {
      payload.replyTo = { email: input.replyTo };
    }

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevoApiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return { ok: false, status: res.status, provider: "brevo" };
    }
    return { ok: true, provider: "brevo" };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    const fromEmail =
      process.env.AUTH_FROM_EMAIL ||
      process.env.CONTACT_FROM_EMAIL ||
      "ALOY PROJECTS Studio <onboarding@resend.dev>";

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [input.to],
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        subject: input.subject,
        text: input.text,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return { ok: false, status: res.status, provider: "resend" };
    }
    return { ok: true, provider: "resend" };
  }

  return { ok: false, status: 503, provider: "none" };
}
