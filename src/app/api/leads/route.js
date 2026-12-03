import { NextResponse } from "next/server";
import { siteConfig } from "@/constants/site";

export const runtime = "nodejs";

const LEAD_SOURCE = "Formulario web - Agente Protegido";
const DEFAULT_COTIZADOR_API_URL = "https://isaprespremium.cl";

function asTrimmedString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function getClientsEndpoint() {
  const base = (
    process.env.COTIZADOR_API_URL?.trim() || DEFAULT_COTIZADOR_API_URL
  ).replace(/\/$/, "");
  return `${base}/api/public/v1/clients`;
}

function getApiSecret() {
  return (
    process.env.COTIZADOR_PUBLIC_API_SECRET?.trim() ||
    process.env.PUBLIC_API_SECRET?.trim() ||
    undefined
  );
}

function compactMetadata(input) {
  const out = {};
  for (const [key, value] of Object.entries(input)) {
    if (typeof value === "string" && value.trim()) {
      out[key] = value.trim();
    }
  }
  return out;
}

/** Diagnóstico seguro: ¿está configurado el CRM? */
export async function GET() {
  return NextResponse.json({
    ok: true,
    crm: {
      configured: Boolean(getApiSecret()),
      apiBase: (
        process.env.COTIZADOR_API_URL?.trim() || DEFAULT_COTIZADOR_API_URL
      ).replace(/\/$/, ""),
      source: LEAD_SOURCE,
    },
  });
}

/**
 * Registra el lead del formulario de contacto en el CRM del cotizador
 * (POST /api/public/v1/clients). El cliente también envía EmailJS por separado.
 */
export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Solicitud inválida." },
        { status: 400 },
      );
    }

    const bait = asTrimmedString(body?._hp ?? body?.website);
    if (bait) {
      return NextResponse.json({ ok: true, registered: false });
    }

    const fullName = asTrimmedString(body?.nombreCompleto);
    const email = asTrimmedString(body?.email);
    const phone = asTrimmedString(body?.telefonoWhatsapp);

    if (fullName.length < 2 || !email || !phone) {
      return NextResponse.json(
        { ok: false, error: "Faltan nombre, correo o teléfono." },
        { status: 400 },
      );
    }

    const secret = getApiSecret();
    if (!secret) {
      console.error(
        "[api/leads] Falta COTIZADOR_PUBLIC_API_SECRET (o PUBLIC_API_SECRET) en el entorno de este sitio.",
      );
      return NextResponse.json(
        {
          ok: false,
          error:
            "Registro CRM no configurado. Agrega COTIZADOR_PUBLIC_API_SECRET en Vercel.",
          code: "CRM_NOT_CONFIGURED",
        },
        { status: 503 },
      );
    }

    const situacionDetalle = asTrimmedString(body?.situacionDetalle);
    const notesParts = [
      asTrimmedString(body?.situacion)
        ? `Situación: ${asTrimmedString(body.situacion)}`
        : null,
      asTrimmedString(body?.urgencia)
        ? `Urgencia: ${asTrimmedString(body.urgencia)}`
        : null,
      situacionDetalle ? `Detalle: ${situacionDetalle}` : null,
    ].filter(Boolean);

    const payload = {
      fullName,
      email,
      phone,
      source: LEAD_SOURCE,
      preferenciaContacto: "whatsapp",
      ...(notesParts.length > 0 ? { notes: notesParts.join("\n") } : {}),
      metadata: compactMetadata({
        sitio: siteConfig.name,
        isapre: asTrimmedString(body?.isapre) || undefined,
        "cargo actual": asTrimmedString(body?.cargoActual) || undefined,
        situación: asTrimmedString(body?.situacion) || undefined,
        urgencia: asTrimmedString(body?.urgencia) || undefined,
      }),
      executiveKind: "ISAPRES_PREMIUM",
      autoAssign: false,
      notifyAdmin: true,
    };

    const endpoint = getClientsEndpoint();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => null);
      console.error(
        "[api/leads] CRM error",
        response.status,
        endpoint,
        errorPayload,
      );
      return NextResponse.json(
        {
          ok: false,
          error: "No se pudo registrar el lead en el cotizador.",
          code: "CRM_UPSTREAM_ERROR",
          status: response.status,
        },
        { status: 502 },
      );
    }

    const result = await response.json().catch(() => null);
    return NextResponse.json({ ok: true, registered: true, result });
  } catch (error) {
    console.error("[api/leads]", error);
    return NextResponse.json(
      { ok: false, error: "Error interno al registrar el lead." },
      { status: 500 },
    );
  }
}
