import { siteConfig } from "@/constants/site";

export function sendContactEmail(lead, apiKey, idempotencyKey) {
  const lines = [
    "Nueva solicitud desde el formulario de Agente Protegido",
    "",
    `Nombre: ${lead.nombreCompleto}`,
    `Correo: ${lead.email}`,
    `Teléfono / WhatsApp: ${lead.telefonoWhatsapp}`,
    `Isapre: ${lead.isapre}`,
    `Cargo actual: ${lead.cargoActual}`,
    `Situación: ${lead.situacion}`,
    `Nivel de urgencia: ${lead.urgencia}`,
    "",
    "Detalle de la solicitud:",
    lead.situacionDetalle || "Sin detalles adicionales.",
  ];

  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `agente-protegido/contacto/${idempotencyKey}`,
    },
    body: JSON.stringify({
      from: "Agente Protegido <formularios@agenteprotegido.cl>",
      to: [siteConfig.contact.email],
      reply_to: lead.email,
      subject: "Nueva solicitud de asesoría | Agente Protegido",
      text: lines.join("\n"),
    }),
    signal: AbortSignal.timeout(8000),
  });
}
