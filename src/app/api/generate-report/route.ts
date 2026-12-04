import { NextResponse } from "next/server";
import { generateInteriorReport } from "@/lib/gemini";
import { searchMaterialsInParallel } from "@/lib/mercadolibre";
import { getEspacioIdByLabel, toCatalogAnswers } from "@/lib/quiz-data";
import {
  getSpaceVisionImage,
  getTextureForCategoria,
} from "@/lib/reference-images";
import { parseSpacePhoto, spacePhotoDataUrl } from "@/lib/space-photo";
import { generateVisualProposal } from "@/lib/visual-proposal";
import type { GenerateReportResponse } from "@/types/report";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const fields =
      body && typeof body === "object"
        ? (body as Record<string, unknown>)
        : {};
    const answers = toCatalogAnswers(fields.answers ?? fields);

    if (!answers) {
      return NextResponse.json(
        { error: "Respuestas del cuestionario incompletas o inválidas." },
        { status: 400 }
      );
    }

    const photo =
      getEspacioIdByLabel(answers.espacio) !== "casa"
        ? parseSpacePhoto(fields.photoBase64, fields.photoMime)
        : null;

    const report = await generateInteriorReport(answers);
    const productos = await searchMaterialsInParallel(report.materialesSugeridos);
    const muestras = report.muestrasMateriales.map((m) => ({
      ...m,
      texturaUrl: getTextureForCategoria(m.categoria),
    }));

    let propuestaVisual: string | null = null;
    if (photo) {
      propuestaVisual = await generateVisualProposal({
        photo,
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
      fotoOriginal: photo ? spacePhotoDataUrl(photo) : null,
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
