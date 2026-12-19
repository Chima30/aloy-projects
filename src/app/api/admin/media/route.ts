import { NextResponse } from "next/server";
import { checkRateLimit, requireAdminApi } from "@/lib/auth";
import { createMediaRecord, listMediaAssets } from "@/lib/cms";
import { cleanText, logAuditEvent } from "@/lib/security";
import {
  ALLOWED_IMAGE_MIMES,
  MAX_IMAGE_DIMENSION,
  MAX_UPLOAD_BYTES,
  generateMediaKey,
  inspectImageDimensions,
  uploadImageObject,
  verifyImageMagicBytes,
} from "@/lib/storage";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const media = await listMediaAssets();
  return NextResponse.json(
    { ok: true, media },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const rl = await checkRateLimit(`media-upload:${auth.email}`, 30, 15 * 60 * 1000);
  if (!rl.allowed) {
    await logAuditEvent("rate_limit_triggered", auth.email, request, "Media upload rate-limited");
    return NextResponse.json(
      { ok: false, message: `Upload rate limit reached. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Expected multipart/form-data upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const altText = cleanText(formData.get("altText"), 200);
  const description = cleanText(formData.get("description"), 500);

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, message: "No image file provided." },
      { status: 400 }
    );
  }

  if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Unsupported file format. Only JPEG, PNG, WebP, and AVIF images are permitted.",
      },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        message: "Image size must be greater than 0 bytes and at most 10 MB.",
      },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!verifyImageMagicBytes(buffer, file.type)) {
    await logAuditEvent(
      "media_upload_rejected",
      auth.email,
      request,
      `Invalid magic bytes for claimed ${file.type}`
    );
    return NextResponse.json(
      {
        ok: false,
        message:
          "File content does not match a valid image signature. Upload rejected for security.",
      },
      { status: 400 }
    );
  }

  const dims = inspectImageDimensions(buffer, file.type);
  if (
    dims &&
    (dims.width > MAX_IMAGE_DIMENSION || dims.height > MAX_IMAGE_DIMENSION)
  ) {
    return NextResponse.json(
      {
        ok: false,
        message: `Image dimensions (${dims.width}x${dims.height}) exceed the maximum ${MAX_IMAGE_DIMENSION}px limit.`,
      },
      { status: 400 }
    );
  }

  const r2Key = generateMediaKey(file.name, file.type);
  const { url } = await uploadImageObject(r2Key, buffer, file.type);

  const asset = await createMediaRecord({
    r2Key,
    url,
    filename: cleanText(file.name, 140),
    mimeType: file.type,
    sizeBytes: file.size,
    altText:
      altText ||
      cleanText(
        file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
        140
      ),
    description,
  });

  await logAuditEvent("media_uploaded", auth.email, request, `Uploaded ${asset.filename} (${asset.sizeBytes} bytes)`);
  return NextResponse.json({ ok: true, asset }, { status: 201 });
}
