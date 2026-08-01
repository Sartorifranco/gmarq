type VisualProposalInput = {
  photoBase64: string;
  mimeType: string;
  answers: {
    espacio: string;
    sensacion: string;
    habitos: string;
    iluminacion: string;
    prioridad: string;
    estetica: string;
  };
  concepto?: string;
  vision?: string;
};

type GeminiImageResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        inlineData?: { mimeType?: string; data?: string };
        inline_data?: { mime_type?: string; data?: string };
      }>;
    };
  }>;
  error?: { message?: string };
};

function stripDataUrl(base64OrDataUrl: string): { data: string; mime: string } {
  const match = base64OrDataUrl.match(/^data:(.+?);base64,(.+)$/);
  if (match) return { mime: match[1], data: match[2] };
  return { mime: "image/jpeg", data: base64OrDataUrl };
}

/**
 * Edita la foto del espacio con gemini-2.5-flash-image (propuesta visual ligera, no render 3D).
 */
export async function generateVisualProposal(
  input: VisualProposalInput
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const { data, mime } = stripDataUrl(input.photoBase64);
  const prompt = `Sos arquitecto de interiores de Gastardelli Merino Arq.
El usuario subió una foto de su ${input.answers.espacio} a remodelar.

Brief:
- Atmósfera: ${input.answers.sensacion}
- Hábitos: ${input.answers.habitos}
- Luz: ${input.answers.iluminacion}
- Prioridad: ${input.answers.prioridad}
- Estética: ${input.answers.estetica}
- Concepto: ${input.concepto || "espacio curado"}
- Visión: ${input.vision || ""}

TAREA: Generá UNA imagen editada del MISMO espacio (misma cámara, proporciones y arquitectura),
pero con el diseño propuesto: paleta, materiales, iluminación y mobiliario acordes al brief.
Estilo fotografía editorial de arquitectura de interiores argentina, realista, calidad de estudio.
No agregues texto ni marcas de agua. No reinventes la planta: mejorá el ambiente existente.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: input.mimeType || mime,
                  data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
        },
      }),
    });

    const json = (await res.json()) as GeminiImageResponse;
    if (!res.ok || json.error) {
      console.warn("[visual-proposal]", json.error?.message || res.status);
      return null;
    }

    const parts = json.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      const inline = part.inlineData || part.inline_data;
      const b64 = inline && ("data" in inline ? inline.data : undefined);
      const outMime =
        (inline &&
          ("mimeType" in inline
            ? inline.mimeType
            : "mime_type" in inline
              ? inline.mime_type
              : undefined)) ||
        "image/png";
      if (b64) return `data:${outMime};base64,${b64}`;
    }

    console.warn("[visual-proposal] respuesta sin imagen");
    return null;
  } catch (error) {
    console.warn("[visual-proposal] error", error);
    return null;
  }
}
