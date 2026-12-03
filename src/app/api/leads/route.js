import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { siteConfig } from "@/constants/site";
import { sendContactEmail } from "@/lib/email";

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

const FIELD_LIMITS = {
  nombreCompleto: 120,
  email: 254,
  telefonoWhatsapp: 30,
  isapre: 80,
  cargoActual: 100,
  situacion: 150,
  urgencia: 100,
  situacionDetalle: 2000,
};

function readLead(body) {
  const lead = Object.fromEntries(
    Object.keys(FIELD_LIMITS).map((key) => [key, asTrimmedString(body?.[key])]),
  );

  if (
    body?.terminos !== true ||
    lead.nombreCompleto.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) ||
    !/^\+?[\d ().-]+$/.test(lead.telefonoWhatsapp) ||
    !/^\d{8,15}$/.test(lead.telefonoWhatsapp.replace(/\D/g, "")) ||
    Object.entries(FIELD_LIMITS).some(
      ([key, limit]) =>
        lead[key].length > limit || (key !== "situacionDetalle" && !lead[key]),
    )
  ) {
    return null;
  }

  return lead;
}

async function registerClient(lead, secret) {
  const notes = [
    `Situación: ${lead.situacion}`,
    `Urgencia: ${lead.urgencia}`,
    lead.situacionDetalle && `Detalle: ${lead.situacionDetalle}`,
  ].filter(Boolean);

  const response = await fetch(getClientsEndpoint(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fullName: lead.nombreCompleto,
      email: lead.email,
      phone: lead.telefonoWhatsapp,
      source: LEAD_SOURCE,
      preferenciaContacto: "whatsapp",
      notes: notes.join("\n"),
      metadata: {
        sitio: siteConfig.name,
        isapre: lead.isapre,
        "cargo actual": lead.cargoActual,
        situación: lead.situacion,
        urgencia: lead.urgencia,
      },
      executiveKind: "ISAPRES_PREMIUM",
      autoAssign: false,
      notifyAdmin: true,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    console.error("[api/leads] CRM rechazó la solicitud:", response.status);
  }

  return response.ok;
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

export async function POST(request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (asTrimmedString(body?._hp ?? body?.website)) {
    return NextResponse.json({ ok: true, registered: false });
  }

  const lead = readLead(body);
  if (!lead) {
    return NextResponse.json(
      { ok: false, error: "Revisa los datos y acepta la política de privacidad." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[api/leads] Falta configurar el servicio de correo.");
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const requestId = request.headers.get("idempotency-key");
  const id = /^[0-9a-f-]{36}$/i.test(requestId ?? "") ? requestId : randomUUID();

  try {
    const result = await sendContactEmail(lead, apiKey, id);
    if (!result.ok) {
      console.error("[api/leads] Resend rechazó el envío:", result.status);
      return NextResponse.json({ ok: false }, { status: 502 });
    }
  } catch {
    console.error("[api/leads] No se pudo conectar al servicio de correo.");
    return NextResponse.json({ ok: false }, { status: 502 });
  }

  const secret = getApiSecret();
  const registered = secret
    ? await registerClient(lead, secret).catch(() => {
        console.error("[api/leads] No se pudo conectar al CRM.");
        return false;
      })
    : false;

  return NextResponse.json({ ok: true, registered });
}
