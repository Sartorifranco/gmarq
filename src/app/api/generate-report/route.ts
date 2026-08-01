import { NextResponse } from "next/server";
import { generateInteriorReport } from "@/lib/gemini";
import { searchMaterialsInParallel } from "@/lib/mercadolibre";
import {
  allowsSpacePhoto,
  getSpaceVisionImage,
  getTextureForCategoria,
} from "@/lib/reference-images";
import { generateVisualProposal } from "@/lib/visual-proposal";
import type { GenerateReportResponse, QuizAnswers } from "@/types/report";

function isValidAnswers(body: unknown): body is QuizAnswers {
  if (!body || typeof body !== "object") return false;
  const a = body as QuizAnswers;
  return (
    typeof a.espacio === "string" &&
    typeof a.sensacion === "string" &&
    typeof a.habitos === "string" &&
    typeof a.iluminacion === "string" &&
    typeof a.prioridad === "string" &&
    typeof a.estetica === "string" &&
    a.espacio.length > 0 &&
    a.sensacion.length > 0 &&
    a.habitos.length > 0 &&
    a.iluminacion.length > 0 &&
    a.prioridad.length > 0 &&
    a.estetica.length > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const answers = body.answers ?? body;
    const photoBase64 =
      typeof body.photoBase64 === "string" ? body.photoBase64 : null;
    const photoMime =
      typeof body.photoMime === "string" ? body.photoMime : "image/jpeg";

    if (!isValidAnswers(answers)) {
      return NextResponse.json(
        { error: "Respuestas del cuestionario incompletas o inválidas." },
        { status: 400 }
      );
    }

    const report = await generateInteriorReport(answers);
    const productos = await searchMaterialsInParallel(report.materialesSugeridos);
    const muestras = report.muestrasMateriales.map((m) => ({
      ...m,
      texturaUrl: getTextureForCategoria(m.categoria),
    }));

    let propuestaVisual: string | null = null;
    if (photoBase64 && allowsSpacePhoto(answers.espacio)) {
      // Limitar tamaño: si viene muy grande, igual intentamos (cliente debería comprimir)
      propuestaVisual = await generateVisualProposal({
        photoBase64,
        mimeType: photoMime,
        answers,
        concepto: report.conceptoEspacio,
        vision: report.visionEspacio,
      });
    }

    const payload: GenerateReportResponse = {
      report,
      productos,
      muestras,
      visionImage: getSpaceVisionImage(answers.espacio),
      answers,
      propuestaVisual,
      fotoOriginal: photoBase64 && allowsSpacePhoto(answers.espacio) ? photoBase64 : null,
    };

    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al generar el informe.";

    console.error("[generate-report]", message);

    return NextResponse.json(
      { error: message },
      { status: message.includes("GEMINI_API_KEY") ? 503 : 500 }
    );
  }
}
