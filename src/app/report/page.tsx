"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import AtmosphereShell from "@/components/AtmosphereShell";
import BrandMark from "@/components/BrandMark";
import ReportView from "@/components/ReportView";
import { loadReport } from "@/lib/report-storage";
import {
  getSpaceVisionImage,
  getTextureForCategoria,
} from "@/lib/reference-images";
import type { GenerateReportResponse } from "@/types/report";

function normalizeReport(raw: GenerateReportResponse): GenerateReportResponse {
  const answers = raw.answers || {
    espacio: "Espacio",
    sensacion: "",
    habitos: "",
    iluminacion: "",
    prioridad: "",
    estetica: "",
  };

  const muestrasMateriales = raw.report.muestrasMateriales?.length
    ? raw.report.muestrasMateriales
    : [
        {
          nombre: "Madera natural",
          categoria: "madera",
          uso: "Piso / mobiliario",
          descripcion: "Calidez táctil",
        },
        {
          nombre: "Textil noble",
          categoria: "textil",
          uso: "Cortinas / cama",
          descripcion: "Suavidad y luz",
        },
        {
          nombre: "Piedra mineral",
          categoria: "piedra",
          uso: "Acentos",
          descripcion: "Presencia serena",
        },
      ];

  return {
    ...raw,
    answers,
    visionImage: raw.visionImage?.startsWith("/")
      ? raw.visionImage
      : getSpaceVisionImage(answers.espacio),
    muestras:
      raw.muestras?.length
        ? raw.muestras
        : muestrasMateriales.map((m) => ({
            ...m,
            texturaUrl: getTextureForCategoria(m.categoria),
          })),
    propuestaVisual: raw.propuestaVisual ?? null,
    fotoOriginal: raw.fotoOriginal ?? null,
    report: {
      ...raw.report,
      muestrasMateriales,
      visionEspacio: raw.report.visionEspacio || raw.report.diagnostico,
      inversionSugerida:
        raw.report.inversionSugerida ||
        "Priorizá la intervención que marcaste en el brief: ahí está el mayor impacto.",
      fasesProyecto:
        raw.report.fasesProyecto?.length
          ? raw.report.fasesProyecto
          : [
              {
                fase: "Inmediato",
                acciones:
                  "Ajustá luz y color base para transformar la percepción del espacio.",
              },
              {
                fase: "Segundo mes",
                acciones:
                  "Incorporá textiles y el material protagonista del brief.",
              },
              {
                fase: "Consolidación",
                acciones:
                  "Cerrá detalles y agendá una consulta con el estudio.",
              },
            ],
    },
  };
}

export default function ReportPage() {
  const [data, setData] = useState<GenerateReportResponse | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = loadReport();
    setData(loaded ? normalizeReport(loaded) : null);
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <Loader2
          className="h-6 w-6 animate-spin text-[var(--ink)]"
          strokeWidth={1.25}
        />
      </main>
    );
  }

  if (!data) {
    return (
      <AtmosphereShell>
        <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-5 text-center">
          <BrandMark size="lg" href="/" />
          <h1 className="mt-10 font-display text-3xl text-[var(--ink)]">
            Todavía no hay un informe
          </h1>
          <p className="mt-3 text-[var(--muted)] leading-relaxed">
            Completá el brief para generar tu perfil de diseño y materiales.
          </p>
          <Link href="/quiz" className="btn-primary mt-8">
            Ir al brief
          </Link>
        </main>
      </AtmosphereShell>
    );
  }

  return (
    <AtmosphereShell imageUrl={data.visionImage}>
      <header className="border-b border-[var(--line)]/80 bg-[rgba(250,249,245,0.72)] backdrop-blur-[20px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <BrandMark size="md" />
          <span className="label-caps">Informe</span>
        </div>
      </header>
      <ReportView data={data} />
    </AtmosphereShell>
  );
}
