import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";

export function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

/**
 * Enforces application/json content type and maximum payload size to prevent DoS / type confusion.
 */
export async function parseJsonBody<T>(
  request: Request,
  maxBytes = 64 * 1024
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Content-Type must be application/json." },
        { status: 415 }
      ),
    };
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Request payload exceeds allowed size limit." },
        { status: 413 }
      ),
    };
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Unable to read request body." },
        { status: 400 }
      ),
    };
  }

  if (Buffer.byteLength(raw, "utf8") > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Request payload exceeds allowed size limit." },
        { status: 413 }
      ),
    };
  }

  try {
    const parsed = JSON.parse(raw) as T;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, message: "Invalid JSON object payload." },
          { status: 400 }
        ),
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Malformed JSON payload." },
        { status: 400 }
      ),
    };
  }
}

/**
 * Strips control characters and enforces max length on user-supplied text.
 */
export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Records structured security & CMS audit events without logging secrets or tokens.
 */
export async function logAuditEvent(
  eventType: string,
  actor: string,
  request?: Request,
  details = ""
): Promise<void> {
  try {
    const id = crypto.randomUUID();
    const ip = request ? getClientIp(request) : "system";
    const safeDetails = cleanText(details, 300);
    const now = new Date().toISOString();
    await dbQuery(
      "INSERT INTO audit_logs (id, event_type, actor, ip_address, details, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [id, cleanText(eventType, 64), cleanText(actor, 120), cleanText(ip, 64), safeDetails, now]
    );
  } catch {
    // Audit log write failures must never crash user requests
  }
}

export interface AuditLogEntry {
  id: string;
  eventType: string;
  actor: string;
  ipAddress: string;
  details: string;
  createdAt: string;
}

export async function listRecentAuditLogs(limit = 25): Promise<AuditLogEntry[]> {
  const safeLimit = Math.max(1, Math.min(limit, 100));
  const res = await dbQuery<{
    id: string;
    event_type: string;
    actor: string;
    ip_address: string;
    details: string;
    created_at: string;
  }>(
    `SELECT id, event_type, actor, ip_address, details, created_at FROM audit_logs ORDER BY created_at DESC LIMIT ?`,
    [safeLimit]
  );

  return res.rows.map((r) => ({
    id: r.id,
    eventType: r.event_type,
    actor: r.actor,
    ipAddress: r.ip_address,
    details: r.details,
    createdAt: r.created_at,
  }));
}
