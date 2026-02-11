import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEFAULT_ENDPOINT =
  "https://ark.cn-beijing.volces.com/api/v3/images/generations";
const DEFAULT_MODEL = "doubao-seedream-4-5-251128";

function normalizeSize(
  aspectRatio?: string,
  sizeOverride?: string
): string {
  if (sizeOverride) return sizeOverride;
  switch (aspectRatio) {
    case "16:9":
      return "3072x1728";
    case "9:16":
      return "1728x3072";
    case "4:3":
      return "2560x1920";
    case "3:4":
      return "1920x2560";
    case "1:1":
    default:
      return "2048x2048";
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.VOLC_ARK_API_KEY;
  const endpoint =
    process.env.VOLC_ARK_IMAGE_ENDPOINT || DEFAULT_ENDPOINT;
  const defaultModel =
    process.env.VOLC_ARK_IMAGE_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    return NextResponse.json(
      { code: 500, message: "Missing VOLC_ARK_API_KEY" },
      { status: 500 }
    );
  }

  let payload: {
    prompt?: string;
    model?: string;
    aspectRatio?: string;
    size?: string;
    maxImages?: number;
  };

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { code: 400, message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const prompt = payload.prompt?.trim();
  if (!prompt) {
    return NextResponse.json(
      { code: 400, message: "Prompt is required" },
      { status: 400 }
    );
  }

  const rawModel = payload.model?.trim();
  const normalizedModel =
    !rawModel || rawModel === "standard" ? defaultModel : rawModel;
  const maxImages = payload.maxImages && payload.maxImages > 0 ? payload.maxImages : 2;
  const body = {
    model: normalizedModel,
    prompt,
    size: normalizeSize(payload.aspectRatio, payload.size),
    response_format: "url",
    stream: false,
    watermark: true,
    sequential_image_generation: maxImages > 1 ? "auto" : "disabled",
  } as Record<string, unknown>;

  if (maxImages > 1) {
    body.sequential_image_generation_options = {
      max_images: maxImages,
    };
  }

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  const data = await resp.json().catch(() => ({}));

  if (!resp.ok) {
    const providerMessage =
      typeof data?.error?.message === "string"
        ? data.error.message
        : typeof data?.message === "string"
          ? data.message
          : "";
    console.error("[Seedream text-to-image] upstream error", {
      status: resp.status,
      model: normalizedModel,
      size: body.size,
      providerMessage,
    });
    return NextResponse.json(
      { code: resp.status, message: "Seedream API error", data },
      { status: resp.status }
    );
  }

  const images =
    Array.isArray(data?.data) ? data.data.map((d: any) => d.url || d.b64_json).filter(Boolean) : [];

  return NextResponse.json({
    code: 1000,
    data: { images },
    message: "success",
  });
}
