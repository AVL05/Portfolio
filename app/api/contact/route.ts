import { NextResponse } from "next/server";
import {
  checkContactRateLimit,
  validateContactPayload,
} from "@/lib/contact";
import { SITE_EMAIL } from "@/lib/site";

export const runtime = "nodejs";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
// El dominio debe estar verificado en Resend.
const CONTACT_FROM = "Portfolio <contacto@aleviclop.dev>";
const UPSTREAM_TIMEOUT_MS = 12_000;
const MAX_BODY_BYTES = 32_768;

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `contact:${ip}`;
}

async function sendViaResend(params: {
  apiKey: string;
  to: string;
  name: string;
  email: string;
  message: string;
  language: string;
}): Promise<boolean> {
  const spanish = params.language === "es";
  const body = JSON.stringify({
    from: CONTACT_FROM,
    to: [params.to],
    reply_to: params.email,
    subject: spanish ? "Nuevo contacto - Portfolio Dev" : "New contact - Developer portfolio",
    // Solo texto plano: el contenido del visitante nunca se interpreta como HTML.
    text: `${spanish ? "Nombre" : "Name"}: ${params.name}\nEmail: ${params.email}\n\n${params.message}`,
  });
  // La misma clave en ambos intentos evita entregar el mensaje dos veces.
  const idempotencyKey = crypto.randomUUID();
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
    try {
      const response = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${params.apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body,
        signal: controller.signal,
      });
      if (response.ok) return true;
      // Solo el estado: ni la clave ni los datos del visitante llegan a los registros.
      console.error(`Contact delivery rejected by Resend: ${response.status}`);
      // Un 4xx del proveedor es definitivo: no tiene sentido reintentar.
      if (response.status >= 400 && response.status < 500) return false;
    } catch {
      // Error de red o timeout: se reintenta una vez más abajo.
      console.error("Contact delivery could not reach Resend");
    } finally {
      clearTimeout(timer);
    }
  }
  return false;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== new URL(request.url).origin)
  ) {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 415 });
  }

  const rate = checkContactRateLimit(clientKey(request));
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, code: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)) } },
    );
  }
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 413 });
  }

  let body: unknown = null;
  const reader = request.body?.getReader();
  try {
    if (!reader) throw new Error("Missing body");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let text = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return NextResponse.json({ ok: false, code: "bad_request" }, { status: 413 });
      }
      text += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(text + decoder.decode());
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid body");
  } catch {
    return NextResponse.json(
      { ok: false, code: "bad_request" },
      { status: 400 },
    );
  } finally {
    reader?.releaseLock();
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const language = payload.language === "en" ? "en" : "es";

  const validation = validateContactPayload({
    name: payload.name,
    email: payload.email,
    message: payload.message,
    website: payload.website,
    startedAt: payload.startedAt,
  });

  if (!validation.ok) {
    // El spam se responde como éxito para no dar pistas a los bots,
    // pero sin enviar nada al proveedor.
    if (validation.code === "spam_detected") {
      return NextResponse.json({ ok: true });
    }
    const status = validation.code === "too_fast" ? 429 : 400;
    return NextResponse.json(
      { ok: false, code: validation.code, field: validation.field },
      { status },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, code: "not_configured" },
      { status: 503 },
    );
  }

  const delivered = await sendViaResend({
    apiKey,
    to: process.env.CONTACT_TO_EMAIL || SITE_EMAIL,
    name: validation.name ?? "",
    email: validation.email ?? "",
    message: validation.message ?? "",
    language,
  });

  if (!delivered) {
    return NextResponse.json(
      { ok: false, code: "provider_error" },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: false, code: "bad_request" }, { status: 405 });
}
