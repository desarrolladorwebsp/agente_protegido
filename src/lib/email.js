import { siteConfig } from "@/constants/site";

const sender = `${siteConfig.name} <formularios@agenteprotegido.cl>`;
const site = "https://www.agenteprotegido.cl";

function customerConfirmation(lead, reference) {
  const firstName = lead.nombreCompleto.split(/\s+/, 1)[0];
  const greeting = /^[\p{L}\p{M}][\p{L}\p{M}'’-]{0,39}$/u.test(firstName)
    ? `Hola, ${firstName}.`
    : "Hola.";
  const message =
    "Gracias por escribir a Agente Protegido. Nuestro equipo revisará tu solicitud y se pondrá en contacto contigo por el canal que indicaste en el formulario.";
  const contact = siteConfig.contact.email;

  return {
    from: sender,
    to: [lead.email],
    reply_to: contact,
    subject: "Recibimos tu solicitud de asesoría | Agente Protegido",
    text: [
      greeting,
      message,
      `Referencia: ${reference}`,
      `Si necesitas agregar información, escríbenos a ${contact}.`,
      site,
    ].join("\n\n"),
    html: `<!doctype html>
<html lang="es-CL">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f0f3f5;font-family:Arial,Helvetica,sans-serif;color:#231f3a;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Nuestro equipo revisará tu solicitud de asesoría.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f0f3f5;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #dbe2e6;border-radius:16px;">
        <tr><td bgcolor="#231f3a" style="padding:16px 24px;border-bottom:4px solid #3ea9a8;border-radius:15px 15px 0 0;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
            <td><img src="${site}/images/logo-agente-protegido.png" width="108" height="90" alt="Agente Protegido" style="display:block;border:0;color:#ffffff;"></td>
            <td align="right" style="font-size:13px;line-height:19px;color:#e4e8ee;">Asesoría y defensa<br>administrativa</td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:28px 24px;font-size:16px;line-height:1.55;color:#4e586c;">
          <h1 style="font-size:28px;line-height:1.15;color:#231f3a;margin:0 0 18px;">Recibimos tu solicitud.</h1>
          <p style="margin:0 0 14px;">${greeting}</p>
          <p style="margin:0 0 14px;">${message}</p>
          <p style="margin:0 0 18px;">Si necesitas agregar información, puedes escribirnos directamente.</p>
          <a href="mailto:${contact}" style="display:inline-block;padding:12px 16px;border:1px solid #326e73;background:#326e73;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">Contactar al equipo</a>
          <p style="margin:19px 0 0;font-size:13px;">Referencia <strong>${reference}</strong></p>
        </td></tr>
        <tr><td style="padding:16px 24px;border-top:1px solid #e2e8ee;background:#f8fafb;border-radius:0 0 15px 15px;font-size:13px;line-height:20px;color:#4e586c;">
          <strong style="color:#231f3a;">Agente Protegido</strong><br>
          <a href="${site}/" style="color:#2f6268;">agenteprotegido.cl</a> ·
          <a href="${site}/politica-privacidad" style="color:#2f6268;">Política de privacidad</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  };
}

export function sendContactEmails(lead, apiKey, id, reference) {
  const internal = {
    from: sender,
    to: [siteConfig.contact.email],
    reply_to: lead.email,
    subject: "Nueva solicitud de asesoría | Agente Protegido",
    text: [
      "Nueva solicitud desde el formulario de Agente Protegido",
      `Referencia: ${reference}`,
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
    ].join("\n"),
  };

  return fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `agente-protegido/contacto/${id}`,
    },
    body: JSON.stringify([internal, customerConfirmation(lead, reference)]),
    signal: AbortSignal.timeout(8000),
  });
}
