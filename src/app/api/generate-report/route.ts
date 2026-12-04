import { NextResponse } from "next/server";
import { generateInteriorReport } from "@/lib/gemini";
import { searchMaterialsInParallel } from "@/lib/mercadolibre";
import {
  allowsSpacePhoto,
  getSpaceVisionImage,
  getTextureForCategoria,
} from "@/lib/reference-images";
import {
  BodyTooLargeError,
  InvalidJsonError,
  MAX_ANSWER_CHARS,
  MAX_PHOTO_CHARS,
  createRateLimiter,
  getClientId,
  readJsonBody,
} from "@/lib/request-guard";
import { generateVisualProposal } from "@/lib/visual-proposal";
import type { GenerateReportResponse, QuizAnswers } from "@/types/report";

const ANSWER_FIELDS = [
  "espacio",
  "sensacion",
  "habitos",
  "iluminacion",
  "prioridad",
  "estetica",
] as const;

const consumeRateLimit = createRateLimiter();

function isValidAnswers(body: unknown): body is QuizAnswers {
  if (!body || typeof body !== "object") return false;
  const a = body as Record<string, unknown>;
  return ANSWER_FIELDS.every((field) => {
    const value = a[field];
    return (
      typeof value === "string" &&
      value.length > 0 &&
      value.length <= MAX_ANSWER_CHARS
    );
  });
}

export async function POST(request: Request) {
  if (!consumeRateLimit(getClientId(request))) {
    return NextResponse.json(
      { error: "Demasiadas solicitudes. Probá de nuevo en un minuto." },
      { status: 429 }
    );
  }

  try {
    let body: unknown;
    try {
      body = await readJsonBody(request);
    } catch (error) {
      if (error instanceof BodyTooLargeError) {
        return NextResponse.json({ error: error.message }, { status: 413 });
      }
      if (error instanceof InvalidJsonError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      throw error;
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Respuestas del cuestionario incompletas o inválidas." },
        { status: 400 }
      );
    }

    const fields = body as Record<string, unknown>;
    const answers = fields.answers ?? fields;
    const photoBase64 =
      typeof fields.photoBase64 === "string" ? fields.photoBase64 : null;
    const photoMime =
      typeof fields.photoMime === "string" ? fields.photoMime : "image/jpeg";

    if (photoBase64 !== null && photoBase64.length > MAX_PHOTO_CHARS) {
      return NextResponse.json(
        { error: "La foto es demasiado grande." },
        { status: 413 }
      );
    }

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
