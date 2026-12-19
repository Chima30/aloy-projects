import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB (well within Cloudflare KV 25 MB limit)
export const MAX_IMAGE_DIMENSION = 8000; // Guard against pixel-flood / decompression bombs

export function inspectImageDimensions(
  buffer: Buffer,
  mimeType: string
): { width: number; height: number } | null {
  try {
    if (mimeType === "image/png" && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }
    if (mimeType === "image/jpeg") {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) break;
        const marker = buffer[offset + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7),
          };
        }
        const segLen = buffer.readUInt16BE(offset + 2);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");

export function isCloudflareR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_URL
  );
}

export function isCloudflareKvConfigured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_KV_NAMESPACE_ID &&
      process.env.CLOUDFLARE_API_TOKEN
  );
}

export function getStorageMode():
  | "cloudflare-r2"
  | "cloudflare-kv"
  | "local-storage" {
  if (isCloudflareR2Configured()) return "cloudflare-r2";
  if (isCloudflareKvConfigured()) return "cloudflare-kv";
  return "local-storage";
}

export function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }

  return false;
}

export function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/\.[^/.]+$/, "");
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return clean || "image";
}

export function generateMediaKey(filename: string, mimeType: string): string {
  const ext = MIME_TO_EXT[mimeType] || "jpg";
  const now = new Date();
  const ym = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const rand = crypto.randomBytes(6).toString("hex");
  return `media/${ym}/${sanitizeFilename(filename)}-${rand}.${ext}`;
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

async function signedR2Request(
  method: "PUT" | "DELETE",
  key: string,
  body?: Buffer,
  contentType?: string
): Promise<Response> {
  const accountId = process.env.R2_ACCOUNT_ID!;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!;
  const bucket = process.env.R2_BUCKET_NAME!;

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;
  const endpoint = `https://${host}${canonicalUri}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const payloadHash = sha256Hex(body ?? "");
  const headers: Record<string, string> = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) headers["content-type"] = contentType;

  const sortedHeaderKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((k) => `${k}:${headers[k].trim()}\n`)
    .join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const fetchHeaders: Record<string, string> = {
    Authorization: authorization,
    "x-amz-date": amzDate,
    "x-amz-content-sha256": payloadHash,
  };
  if (contentType) fetchHeaders["Content-Type"] = contentType;

  return fetch(endpoint, {
    method,
    headers: fetchHeaders,
    body: body ? new Uint8Array(body) : undefined,
  });
}

function getKvValueEndpoint(key: string): string {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const nsId = process.env.CLOUDFLARE_KV_NAMESPACE_ID!;
  return `https://api.cloudflare.com/client/v4/accounts/${accountId}/storage/kv/namespaces/${nsId}/values/${encodeURIComponent(key)}`;
}

export async function uploadImageObject(
  key: string,
  buffer: Buffer,
  mimeType: string
): Promise<{ url: string }> {
  if (isCloudflareR2Configured()) {
    const res = await signedR2Request("PUT", key, buffer, mimeType);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Cloudflare R2 upload failed (${res.status}): ${errText}`);
    }
    const publicBase = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
    return { url: `${publicBase}/${key}` };
  }

  if (isCloudflareKvConfigured()) {
    const res = await fetch(getKvValueEndpoint(key), {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN!}`,
        "Content-Type": mimeType,
      },
      body: new Uint8Array(buffer),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Cloudflare KV upload failed (${res.status}): ${errText}`);
    }
    return { url: `/api/media/${key}` };
  }

  const targetPath = path.join(LOCAL_UPLOAD_DIR, ...key.split("/"));
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, buffer);
  return { url: `/api/media/${key}` };
}

export async function readImageObject(
  key: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const ext = path.extname(key).toLowerCase();
  const mimeType = EXT_TO_MIME[ext];
  if (!mimeType) return null;

  if (isCloudflareKvConfigured()) {
    const res = await fetch(getKvValueEndpoint(key), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN!}`,
      },
      cache: "force-cache",
    });
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return { buffer: Buffer.from(arr), mimeType };
  }

  const filePath = resolveLocalMediaPath(key);
  if (!filePath || !fs.existsSync(filePath)) return null;
  return { buffer: fs.readFileSync(filePath), mimeType };
}

export async function deleteImageObject(key: string): Promise<void> {
  if (isCloudflareR2Configured()) {
    const res = await signedR2Request("DELETE", key);
    if (!res.ok && res.status !== 404) {
      throw new Error(`Cloudflare R2 delete failed (${res.status})`);
    }
    return;
  }

  if (isCloudflareKvConfigured()) {
    const res = await fetch(getKvValueEndpoint(key), {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN!}`,
      },
    });
    if (!res.ok && res.status !== 404) {
      throw new Error(`Cloudflare KV delete failed (${res.status})`);
    }
    return;
  }

  const safeResolved = resolveLocalMediaPath(key);
  if (safeResolved && fs.existsSync(safeResolved)) {
    fs.unlinkSync(safeResolved);
  }
}

export function resolveLocalMediaPath(key: string): string | null {
  const normalized = path.normalize(key).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(LOCAL_UPLOAD_DIR, normalized);
  if (!fullPath.startsWith(path.resolve(LOCAL_UPLOAD_DIR))) {
    return null;
  }
  return fullPath;
}
