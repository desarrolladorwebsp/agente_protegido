"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { siteConfig } from "@/constants/site";
import {
  ShieldCheck,
  Phone,
  Mail,
  Building2,
  ArrowRight,
  CheckCircle2,
  User,
  BriefcaseBusiness,
  AlertTriangle,
  Clock3,
  FileText,
  XCircle,
  X,
  CircleCheckBig,
  Loader2,
} from "lucide-react";

/* ───────────────────────── Data ───────────────────────── */

const isapres = [
  "Colmena",
  "Banmédica",
  "Consalud",
  "Cruz Blanca",
  "Nueva Masvida",
  "Vida Tres",
  "Esencial",
  "Otra",
];

const cargos = [
  "Ejecutivo comercial",
  "Supervisor comercial",
  "Jefe de ventas",
  "Ejecutivo senior",
  "Otro",
];

const situaciones = [
  "Recibí una denuncia ante la Superintendencia",
  "Me notificaron de un proceso administrativo",
  "Estoy siendo investigado",
  "Quiero prevenir una denuncia",
  "Solo quiero orientación legal",
];

const urgencias = [
  "Urgente (ya fui notificado)",
  "Dentro de esta semana",
  "Solo quiero información",
];

const initialFormData = {
  nombreCompleto: "",
  email: "",
  telefonoWhatsapp: "",
  isapre: "",
  cargoActual: "",
  situacion: "",
  urgencia: "",
  situacionDetalle: "",
  terminos: false,
  _hp: "",
};

const requiredFields = [
  { key: "nombreCompleto", label: "Nombre completo" },
  { key: "email", label: "Correo electrónico" },
  { key: "telefonoWhatsapp", label: "Teléfono / WhatsApp" },
  { key: "isapre", label: "Isapre donde trabajas" },
  { key: "cargoActual", label: "Cargo actual" },
  { key: "situacion", label: "Situación actual" },
  { key: "urgencia", label: "Nivel de urgencia" },
  { key: "terminos", label: "Términos y condiciones" },
];

/* ───────────────────────── Modal ───────────────────────── */

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalCard = {
  hidden: { opacity: 0, scale: 0.92, y: 24 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", damping: 26, stiffness: 300 },
  },
  exit: { opacity: 0, scale: 0.92, y: 24, transition: { duration: 0.2 } },
};

function StatusModal({ type, missingFields = [], onClose }) {
  if (!type) return null;

  const isError = type === "validation_error";
  const isSendError = type === "error";
  const isSuccess = type === "success";

  return (
    <AnimatePresence>
      {type && (
        <motion.div
          key="modal-backdrop"
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
        >
          <motion.div
            key="modal-card"
            variants={modalCard}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#1c1833] shadow-[0_40px_100px_rgba(0,0,0,0.55)]"
          >
            <div
              className={`absolute inset-0 ${
                isSuccess
                  ? "bg-[radial-gradient(circle_at_top_right,rgba(42,167,163,0.25),transparent_45%)]"
                  : "bg-[radial-gradient(circle_at_top_right,rgba(239,68,68,0.18),transparent_45%)]"
              }`}
            />

            <div className="relative p-7 sm:p-8">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-white/40 transition hover:bg-white/10 hover:text-white/70"
              >
                <X className="h-4 w-4" />
              </button>

              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  isSuccess
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-red-500/15 text-red-400"
                }`}
              >
                {isSuccess ? (
                  <CircleCheckBig className="h-8 w-8" />
                ) : (
                  <XCircle className="h-8 w-8" />
                )}
              </div>

              <h3 className="mt-5 text-center text-xl font-bold text-white sm:text-2xl">
                {isSuccess && "¡Solicitud enviada!"}
                {isError && "Campos incompletos"}
                {isSendError && "Error al enviar"}
              </h3>

              <div className="mt-3 text-center text-sm leading-6 text-white/65 sm:text-[15px]">
                {isSuccess && (
                  <p>
                    Recibimos tu solicitud. Te enviamos una confirmación al
                    correo que ingresaste. Nuestro equipo revisará tu caso y
                    se pondrá en contacto contigo.
                  </p>
                )}
                {isError && (
                  <>
                    <p>
                      Por favor completa los siguientes campos antes de enviar:
                    </p>
                    <ul className="mt-3 space-y-1.5 text-left">
                      {missingFields.map((f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2 text-amber-300/90"
                        >
                          <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {isSendError && (
                  <p>
                    No pudimos confirmar el envío del formulario. Puedes
                    intentarlo de nuevo o escribir a{" "}
                    <a
                      className="text-white underline"
                      href={`mailto:${siteConfig.contact.email}`}
                    >
                      {siteConfig.contact.email}
                    </a>
                    .
                  </p>
                )}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className={`mt-7 h-12 w-full rounded-xl text-sm font-bold text-white transition ${
                  isSuccess
                    ? "bg-[linear-gradient(135deg,#2aa7a3_0%,#6bc2a8_100%)] shadow-[0_10px_30px_rgba(42,167,163,0.35)] hover:shadow-[0_14px_36px_rgba(42,167,163,0.45)]"
                    : "bg-white/10 hover:bg-white/15"
                }`}
              >
                {isSuccess ? "Entendido" : "Cerrar"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────────────────── Main Component ───────────────────── */

export default function ContactSection() {
  const [formData, setFormData] = useState(initialFormData);
  const [modalType, setModalType] = useState(null);
  const [missingFields, setMissingFields] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submission = useRef(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const getEmptyRequiredFields = useCallback(() => {
    return requiredFields
      .filter(({ key }) => {
        const value = formData[key];

        if (typeof value === "boolean") {
          return value !== true;
        }

        if (typeof value === "string") {
          return value.trim() === "";
        }

        return !value;
      })
      .map(({ label }) => label);
  }, [formData]);

  const closeModal = useCallback(() => {
    setModalType(null);
    setMissingFields([]);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const empty = getEmptyRequiredFields();

    if (empty.length > 0) {
      setMissingFields(empty);
      setModalType("validation_error");
      return;
    }

    setIsSubmitting(true);
    setModalType(null);

    try {
      const sanitizedData = Object.fromEntries(
        Object.entries(formData).map(([key, value]) => [
          key,
          typeof value === "string" ? value.trim() : value,
        ]),
      );

      const payload = JSON.stringify(sanitizedData);
      if (submission.current?.payload !== payload) {
        submission.current = { payload, id: crypto.randomUUID() };
      }

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": submission.current.id,
        },
        body: payload,
      });

      const result = await response.json();
      if (!response.ok || !result.ok || !result.reference) {
        setModalType("error");
        return;
      }

      submission.current = null;
      setModalType("success");
      setFormData(initialFormData);
    } catch {
      setModalType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {modalType && (
          <StatusModal
            type={modalType}
            missingFields={missingFields}
            onClose={closeModal}
          />
        )}
      </AnimatePresence>

      <section className="relative overflow-hidden bg-[#f7f7f9] py-16 sm:py-20 lg:py-24">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#f7f7f9_0%,#eef2f5_100%)]" />
          <div className="absolute left-0 top-0 h-[320px] w-full bg-[radial-gradient(circle_at_top_left,rgba(88,126,141,0.14),transparent_30%)]" />
          <div className="absolute bottom-0 right-0 h-[320px] w-full bg-[radial-gradient(circle_at_bottom_right,rgba(35,31,58,0.10),transparent_28%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="relative"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d8dde3] bg-white/90 px-4 py-2 text-sm font-semibold text-[#587e8d] shadow-sm backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4" />
                Solicita tu asesoría
              </div>

              <h2 className="mt-5 max-w-xl text-[2.2rem] font-black uppercase leading-[0.92] tracking-[-0.03em] text-[#231f3a] sm:text-[2.9rem] lg:text-[3.5rem]">
                Cuéntanos tu situación y te orientamos
              </h2>

              <p className="mt-5 max-w-xl text-base leading-7 text-[#4b5563] sm:text-lg">
                Completa el formulario con tus datos y el contexto de tu caso.
                Nuestro equipo revisará tu solicitud antes de contactarte.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] border border-[#dfe4ea] bg-white/80 p-5 shadow-sm backdrop-blur-sm">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef3f4] text-[#587e8d]">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#231f3a]">
                    Evaluación inicial
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#5b6072]">
                    Revisamos tu caso, nivel de urgencia y etapa del proceso
                    para darte una orientación más precisa.
                  </p>
                </div>

                <div className="rounded-[22px] border border-[#dfe4ea] bg-white/80 p-5 shadow-sm backdrop-blur-sm">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef3f4] text-[#587e8d]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#231f3a]">
                    Enfoque especializado
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#5b6072]">
                    Formulario pensado para ejecutivos del sistema de salud y
                    situaciones ante la Superintendencia.
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                {[
                  "Respuesta inicial clara y profesional.",
                  "Revisión previa antes de contactarte.",
                  "Asesoría enfocada en proteger tu ejercicio profesional.",
                ].map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                    className="flex items-start gap-3"
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#587e8d] shadow-sm ring-1 ring-[#d9dbe3]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <p className="text-[15px] leading-6 text-[#2f2f39] sm:text-base">
                      {item}
                    </p>
                  </motion.div>
                ))}
              </div>

              <motion.a
                href={`mailto:${siteConfig.contact.email}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="mt-8 inline-flex items-center gap-3 rounded-xl border border-[#d8dde3] bg-white px-5 py-3 text-sm font-semibold text-[#231f3a] shadow-sm transition hover:border-[#587e8d] hover:text-[#587e8d]"
              >
                <Mail className="h-4 w-4" />
                contacto@agenteprotegido.cl
              </motion.a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="relative"
              id="contacto"
            >
              <div className="absolute -left-6 top-10 hidden h-[78%] w-[88%] rounded-[32px] bg-[#dfe4ea] lg:block" />
              <div className="absolute -right-5 bottom-8 hidden h-28 w-28 rounded-full bg-[#587e8d]/15 blur-3xl lg:block" />

              <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#231f3a] shadow-[0_30px_80px_rgba(35,31,58,0.28)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(88,126,141,0.35),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.05),transparent_24%)]" />
                <div className="relative p-5 sm:p-7 lg:p-8">
                  <div className="mb-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#bfe1ea] backdrop-blur-sm">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Formulario de contacto
                    </div>
                    <h3 className="mt-4 text-[1.7rem] font-black leading-tight tracking-[-0.03em] text-white sm:text-[2rem]">
                      Solicita asesoría
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-white/70 sm:text-[15px]">
                      Déjanos tus datos y una breve descripción. Revisaremos tu
                      caso antes de contactarte.
                    </p>
                  </div>

                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <div hidden>
                      <label htmlFor="contact-website">Sitio web</label>
                      <input
                        id="contact-website"
                        name="_hp"
                        value={formData._hp}
                        onChange={handleChange}
                        autoComplete="off"
                        tabIndex={-1}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <div className="relative">
                          <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                          <input
                            name="nombreCompleto"
                            type="text"
                            placeholder="Nombre completo"
                            value={formData.nombreCompleto}
                            onChange={handleChange}
                            className="h-14 w-full rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                        <input
                          name="email"
                          type="email"
                          placeholder="Correo electrónico"
                          value={formData.email}
                          onChange={handleChange}
                          className="h-14 w-full rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                        />
                      </div>

                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                        <input
                          name="telefonoWhatsapp"
                          type="tel"
                          placeholder="Teléfono / WhatsApp"
                          value={formData.telefonoWhatsapp}
                          onChange={handleChange}
                          className="h-14 w-full rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                        />
                      </div>

                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                        <select
                          name="isapre"
                          value={formData.isapre}
                          onChange={handleChange}
                          className="h-14 w-full appearance-none rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                        >
                          <option value="" disabled>
                            Isapre donde trabajas
                          </option>
                          {isapres.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="relative">
                        <BriefcaseBusiness className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                        <select
                          name="cargoActual"
                          value={formData.cargoActual}
                          onChange={handleChange}
                          className="h-14 w-full appearance-none rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                        >
                          <option value="" disabled>
                            Cargo actual
                          </option>
                          {cargos.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="relative">
                          <AlertTriangle className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                          <select
                            name="situacion"
                            value={formData.situacion}
                            onChange={handleChange}
                            className="h-14 w-full appearance-none rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                          >
                            <option value="" disabled>
                              ¿En qué situación te encuentras?
                            </option>
                            {situaciones.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="relative">
                          <Clock3 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                          <select
                            name="urgencia"
                            value={formData.urgencia}
                            onChange={handleChange}
                            className="h-14 w-full appearance-none rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                          >
                            <option value="" disabled>
                              ¿Con qué urgencia necesitas asesoría?
                            </option>
                            {urgencias.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="relative">
                          <FileText className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-[#6b7280]" />
                          <textarea
                            name="situacionDetalle"
                            rows={4}
                            placeholder="Cuéntanos brevemente tu situación (opcional)..."
                            value={formData.situacionDetalle}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-[#d7dbe2] bg-white pl-11 pr-5 pt-4 text-[15px] text-[#231f3a] outline-none transition focus:border-[#587e8d] focus:ring-4 focus:ring-[#587e8d]/15"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="relative">
                          <input
                            type="checkbox"
                            name="terminos"
                            id="terminos"
                            checked={formData.terminos}
                            onChange={handleChange}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <label
                            className="ml-2 text-sm text-white"
                            htmlFor="terminos"
                          >
                            Autorizo el tratamiento de mis datos personales
                            conforme a la legislación vigente y la{" "}
                            <Link
                              href="/politica-privacidad"
                              className="underline underline-offset-2 hover:text-[#8ab0bd]"
                            >
                              política de privacidad
                            </Link>
                            .
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="group inline-flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[linear-gradient(135deg,#2aa7a3_0%,#6bc2a8_100%)] px-6 text-base font-extrabold text-white shadow-[0_16px_40px_rgba(47,166,155,0.35)] transition disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />{" "}
                            Enviando...
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-5 w-5" /> Solicitar
                            asesoría{" "}
                            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
