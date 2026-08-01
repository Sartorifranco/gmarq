"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Flame,
  Home,
  Layers,
  Lightbulb,
  ListOrdered,
  MessageCircle,
  Palette,
  ShoppingBag,
  Sparkles,
  Target,
} from "lucide-react";
import SafeImage from "@/components/SafeImage";
import { clearReport } from "@/lib/report-storage";
import type { GenerateReportResponse } from "@/types/report";

type Props = {
  data: GenerateReportResponse;
};

function formatPrice(price: number): string {
  if (!price) return "Ver precios en ML";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);
}

function studioWhatsAppLink(titulo: string): string {
  const phone = process.env.NEXT_PUBLIC_STUDIO_WHATSAPP || "5491112345678";
  const text = encodeURIComponent(
    `Hola Gastardelli Merino Arq, completé el brief Espacio Ideal ("${titulo}") y me gustaría agendar una consulta.`
  );
  return `https://wa.me/${phone}?text=${text}`;
}

export default function ReportView({ data }: Props) {
  const {
    report,
    productos,
    visionImage,
    answers,
    muestras = [],
    propuestaVisual,
    fotoOriginal,
  } = data;
  const [copied, setCopied] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  useEffect(() => {
    if (!copiedHex) return;
    const t = setTimeout(() => setCopiedHex(null), 1600);
    return () => clearTimeout(t);
  }, [copiedHex]);

  async function shareOrCopy() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Gastardelli Merino Arq — ${report.tituloPerfil}`,
          text: report.diagnostico,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    }
  }

  async function copyHex(hex: string) {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
      <motion.header
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="max-w-4xl"
      >
        <p className="label-caps">Informe de proyecto · Espacio Ideal</p>
        <h1 className="mt-4 font-display text-4xl leading-[1.08] text-[var(--ink)] sm:text-5xl lg:text-6xl">
          {report.tituloPerfil}
        </h1>
        {report.conceptoEspacio && (
          <p className="mt-5 font-display text-xl italic leading-relaxed text-[var(--secondary)] sm:text-2xl">
            “{report.conceptoEspacio}”
          </p>
        )}
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
          {report.diagnostico}
        </p>
      </motion.header>

      {/* CAPTURA 1: brief summary editorial */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="mt-12 border-y border-[var(--ink)]/15 bg-white/70 backdrop-blur-sm lg:mt-14"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Espacio", value: answers.espacio, icon: Home },
            { label: "Prioridad", value: answers.prioridad, icon: Target },
            { label: "Atmósfera", value: answers.sensacion, icon: Flame },
            { label: "Lenguaje", value: answers.estetica, icon: Sparkles },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={[
                  "px-5 py-7 sm:px-7",
                  index < 3 ? "lg:border-r lg:border-[var(--ink)]/12" : "",
                  index % 2 === 0 ? "sm:border-r sm:border-[var(--ink)]/12 lg:border-r" : "sm:border-r-0",
                  index < 2 ? "border-b border-[var(--ink)]/12 lg:border-b-0" : "",
                  index === 1 ? "border-b border-[var(--ink)]/12 lg:border-b-0" : "",
                ].join(" ")}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center bg-[var(--sage-soft)]">
                    <Icon className="h-4 w-4 text-[var(--sage)]" strokeWidth={1.5} />
                  </span>
                  <p className="label-caps">{item.label}</p>
                </div>
                <p className="mt-4 font-display text-2xl leading-snug text-[var(--ink)]">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Panorama integrado: texto cream + imagen (sin overlay oscuro) */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="mt-14 border-y border-[var(--ink)]/12 lg:mt-16"
      >
        <div className="grid lg:grid-cols-2">
          <div className="flex flex-col justify-center bg-white/75 px-6 py-10 sm:px-10 lg:py-14">
            <p className="label-caps">Panorama del espacio</p>
            <h2 className="mt-4 font-display text-3xl leading-[1.12] text-[var(--ink)] sm:text-4xl lg:text-5xl">
              {answers.espacio}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              {report.visionEspacio}
            </p>
          </div>
          <div className="relative min-h-[280px] lg:min-h-full">
            <SafeImage
              src={visionImage}
              alt={`Referencia editorial de ${answers.espacio}`}
              fallbackSrc="/samples/living.jpg"
              fallbackLabel={answers.espacio}
              accent={report.paletaColores[0]?.hex}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </motion.section>

      {/* Propuesta visual before/after si hay foto */}
      {(fotoOriginal || propuestaVisual) && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="mt-14 lg:mt-16"
        >
          <p className="label-caps">Propuesta visual de tu espacio</p>
          <h2 className="mt-3 font-display text-3xl text-[var(--ink)] sm:text-4xl">
            Tu ambiente, reinterpretado
          </h2>
          <p className="mt-3 max-w-3xl text-[var(--muted)] leading-relaxed">
            Edición conceptual a partir de tu foto (no es un render 3D). Sirve para
            imaginar dirección de materiales, luz y atmósfera antes de la obra.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {fotoOriginal && (
              <div className="overflow-hidden border border-[var(--line)] bg-white">
                <div className="relative aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fotoOriginal}
                    alt="Foto original"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="px-4 py-3 text-sm font-medium text-[var(--ink)]">
                  Estado actual
                </p>
              </div>
            )}
            <div className="overflow-hidden border border-[var(--line)] bg-white">
              <div className="relative aspect-[4/3] bg-[var(--surface-low)]">
                {propuestaVisual ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={propuestaVisual}
                    alt="Propuesta visual"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-6 text-center text-sm text-[var(--muted)]">
                    No pudimos generar la edición automática. El brief y las muestras
                    siguen siendo tu guía de proyecto.
                  </div>
                )}
              </div>
              <p className="px-4 py-3 text-sm font-medium text-[var(--ink)]">
                Propuesta Gastardelli Merino
              </p>
            </div>
          </div>
        </motion.section>
      )}

      <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
        >
          <div className="mb-6 flex items-center gap-3">
            <Palette className="h-4 w-4 text-[var(--sage)]" strokeWidth={1.5} />
            <h2 className="font-display text-2xl text-[var(--ink)] sm:text-3xl">
              Paleta de colores
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {report.paletaColores.map((color, index) => (
              <motion.button
                key={`${color.hex}-${color.nombre}`}
                type="button"
                onClick={() => copyHex(color.hex)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 + index * 0.05 }}
                className="editorial-card overflow-hidden text-left"
              >
                <div className="h-24 w-full sm:h-28" style={{ backgroundColor: color.hex }} />
                <div className="px-4 py-4">
                  <p className="font-medium text-[var(--ink)]">{color.nombre}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{color.uso}</p>
                  <p className="mt-3 font-mono text-xs tracking-wide text-[var(--sage)]">
                    {copiedHex === color.hex ? "Copiado" : color.hex}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
        >
          <div className="mb-6 flex items-center gap-3">
            <Layers className="h-4 w-4 text-[var(--sage)]" strokeWidth={1.5} />
            <h2 className="font-display text-2xl text-[var(--ink)] sm:text-3xl">
              Muestras de materiales
            </h2>
          </div>
          <p className="mb-6 text-sm leading-relaxed text-[var(--muted)]">
            Texturas reales sugeridas para la obra (madera, piedra, textil…). Como la
            paleta, pero táctiles.
          </p>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {(muestras.length
              ? muestras
              : report.muestrasMateriales?.map((m) => ({
                  ...m,
                  texturaUrl: "/samples/textile.jpg",
                })) || []
            ).map((muestra, index) => (
              <article
                key={`${muestra.nombre}-${index}`}
                className="editorial-card overflow-hidden"
              >
                <div className="relative h-28 w-full">
                  <SafeImage
                    src={muestra.texturaUrl}
                    alt={muestra.nombre}
                    fallbackSrc="/samples/wood.jpg"
                    fallbackLabel={muestra.nombre}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-4 py-4">
                  <p className="label-caps">{muestra.categoria}</p>
                  <p className="mt-2 font-display text-xl text-[var(--ink)]">
                    {muestra.nombre}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{muestra.uso}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/80">
                    {muestra.descripcion}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </motion.section>
      </div>

      <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-1">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
        >
          <div className="mb-6 flex items-center gap-3">
            <ListOrdered className="h-4 w-4 text-[var(--sage)]" strokeWidth={1.5} />
            <h2 className="font-display text-2xl text-[var(--ink)] sm:text-3xl">
              Roadmap de obra suave
            </h2>
          </div>
          <div className="editorial-card divide-y divide-[var(--line)]">
            {report.fasesProyecto.map((fase, index) => (
              <div key={`${fase.fase}-${index}`} className="px-5 py-5">
                <p className="label-caps">0{index + 1} · {fase.fase}</p>
                <p className="mt-2 leading-relaxed text-[var(--ink)]">{fase.acciones}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 border border-[var(--line)] bg-white/80 px-5 py-4" style={{ borderRadius: "0.25rem" }}>
            <p className="label-caps">Inversión inteligente</p>
            <p className="mt-2 leading-relaxed text-[var(--ink)]">
              {report.inversionSugerida}
            </p>
          </div>
        </motion.section>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="mt-14 lg:mt-16"
      >
        <div className="mb-3 flex items-center gap-3">
          <ShoppingBag className="h-5 w-5 text-[var(--sage)]" strokeWidth={1.5} />
          <h2 className="font-display text-3xl text-[var(--ink)] sm:text-4xl">
            Materiales con criterio de estudio
          </h2>
        </div>
        <p className="mb-8 max-w-3xl text-[var(--muted)] leading-relaxed sm:text-lg">
          Referencias de fotografía editorial de interiores (banco del estudio). El
          enlace abre Mercado Libre para comparar piezas reales de calidad: priorizamos
          buen diseño, no lo más barato.
        </p>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {productos.map((producto, index) => (
            <motion.article
              key={`${producto.query}-${index}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 + index * 0.06 }}
              className="editorial-card flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[4/3] bg-[var(--surface-low)]">
                <SafeImage
                  src={producto.thumbnail}
                  alt={producto.title}
                  fallbackSrc="/samples/textile.jpg"
                  fallbackLabel={producto.query}
                  accent={report.paletaColores[index % report.paletaColores.length]?.hex}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 bg-[var(--ink)] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white uppercase">
                  {producto.source === "mercadolibre"
                    ? "Mercado Libre"
                    : "Referencia estudio"}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 px-5 py-5">
                <p className="line-clamp-2 font-display text-xl text-[var(--ink)]">
                  {producto.title}
                </p>
                <p className="text-sm text-[var(--muted)]">
                  Búsqueda sugerida: {producto.query}
                </p>
                {producto.found && producto.price > 0 ? (
                  <p className="mt-1 text-base font-medium text-[var(--ink)]">
                    {formatPrice(producto.price)}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Precio a comparar en listado
                  </p>
                )}
                <a
                  href={producto.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-auto !px-4 !py-2.5 text-xs"
                >
                  Buscar pieza similar en ML
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.24 }}
        className="mt-14 lg:mt-16"
      >
        <div className="mb-6 flex items-center gap-3">
          <Lightbulb className="h-4 w-4 text-[var(--sage)]" strokeWidth={1.5} />
          <h2 className="font-display text-2xl text-[var(--ink)] sm:text-3xl">
            Notas de proyecto
          </h2>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {report.tipsConsejos.map((tip, index) => (
            <li
              key={index}
              className="editorial-card px-5 py-5 text-[var(--ink)] leading-relaxed"
            >
              <span className="label-caps">Nota 0{index + 1}</span>
              <p className="mt-3">{tip}</p>
            </li>
          ))}
        </ul>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.28 }}
        className="mt-14 overflow-hidden border border-[var(--line)] bg-[var(--ink)] text-white lg:mt-16"
        style={{ borderRadius: "0.5rem" }}
      >
        <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="label-caps !text-[var(--sage-mid)]">Siguiente paso</p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
              Convertí este brief en un proyecto real con el estudio
            </h2>
            <p className="mt-4 max-w-xl text-white/80 leading-relaxed">
              Este informe es el punto de partida. En una consulta, Gastardelli Merino Arq
              afina medidas, presupuesto, proveedores y una propuesta a medida.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <a
              href={studioWhatsAppLink(report.tituloPerfil)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white px-6 py-3.5 text-sm font-medium text-[var(--ink)] transition hover:scale-[1.02]"
              style={{ borderRadius: "0.25rem" }}
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              Hablar por WhatsApp
            </a>
            <a
              href={`mailto:${process.env.NEXT_PUBLIC_STUDIO_EMAIL || "hola@gastardellimerino.com"}?subject=${encodeURIComponent(`Consulta Espacio Ideal — ${report.tituloPerfil}`)}`}
              className="inline-flex items-center justify-center gap-2 border border-white/35 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-white/10"
              style={{ borderRadius: "0.25rem" }}
            >
              <Calendar className="h-4 w-4" strokeWidth={1.5} />
              Agendar consulta
            </a>
          </div>
        </div>
      </motion.section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href="/quiz"
          onClick={() => clearReport()}
          className="btn-ghost bg-white/70"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Nuevo brief
        </Link>
        <button type="button" onClick={shareOrCopy} className="btn-primary">
          {copied ? (
            <>
              <Check className="h-4 w-4" strokeWidth={1.5} />
              Enlace copiado
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={1.5} />
              Compartir informe
            </>
          )}
        </button>
      </div>
    </div>
  );
}
