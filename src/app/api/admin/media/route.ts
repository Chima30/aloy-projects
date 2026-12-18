import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createMediaRecord, listMediaAssets } from "@/lib/cms";
import {
  ALLOWED_IMAGE_MIMES,
  MAX_UPLOAD_BYTES,
  generateMediaKey,
  uploadImageObject,
  verifyImageMagicBytes,
} from "@/lib/storage";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const media = await listMediaAssets();
  return NextResponse.json({ ok: true, media });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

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
  const altText = String(formData.get("altText") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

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
          "Unsupported file format. Please upload JPEG, PNG, WebP, or AVIF images.",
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
    return NextResponse.json(
      {
        ok: false,
        message:
          "File content does not match a valid image signature. Upload rejected for security.",
      },
      { status: 400 }
    );
  }

  const r2Key = generateMediaKey(file.name, file.type);
  const { url } = await uploadImageObject(r2Key, buffer, file.type);

  const asset = await createMediaRecord({
    r2Key,
    url,
    filename: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    altText: altText || file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
    description,
  });

  return NextResponse.json({ ok: true, asset }, { status: 201 });
}
