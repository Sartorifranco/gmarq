import type { CatalogAnswers } from "@/lib/quiz-data";
import type { FaseProyecto, GeminiReport } from "@/types/report";

const MODEL = "gemini-2.5-flash";

const SYSTEM_PROMPT = `Sos arquitecto/a senior de interiores del estudio Gastardelli Merino Arq (Argentina).
Diseñás desde hábitos, luz y estrategia de intervención — no desde tendencias vacías.
Tu tono es experto, cercano, editorial y rioplatense. El informe debe enamorar al cliente y dejarlo listo para agendar una consulta con el estudio.

REGLAS ESTRICTAS:
- Respondé ÚNICAMENTE con JSON válido, sin markdown ni texto extra.
- materialesSugeridos: exactamente 3 strings CORTOS buscables en Mercado Libre Argentina,
  priorizando diseño de autor / calidad (ej: "cabecera floating madera natural", "velador metal negro mate",
  "alfombra lana contemporanea"). Evitá genéricos baratos tipo "manta barata".
- paletaColores: exactamente 3 colores con hex #RRGGBB y uso concreto.
- tipsConsejos: exactamente 3 tips accionables.
- visionEspacio: 2-3 oraciones en segunda persona describiendo cómo se siente entrar al espacio ya transformado (panorama sensorial).
- inversionSugerida: 1-2 oraciones priorizando qué comprar/hacer primero para máximo impacto.
- fasesProyecto: exactamente 3 fases (Inmediato / Segundo mes / Consolidación) con acciones concretas.
- conceptoEspacio: 1 frase memorable tipo concepto de proyecto.
- diagnostico: 3-4 oraciones conectando hábitos + luz + prioridad + estética.
- muestrasMateriales: exactamente 3 materiales de construcción/revestimiento con categoria
  (madera|piedra|textil|hormigon|pintura|metal), nombre táctil, uso y descripcion corta.`;

const JSON_ONLY_INSTRUCTION =
  "Devuelve UNICAMENTE un JSON valido. No uses bloques de codigo markdown, no incluyas fences tipo json ni texto adicional. Solo el objeto JSON puro.";

function buildUserPrompt(answers: CatalogAnswers): string {
  return `Brief del cliente:
- Espacio: ${answers.espacio}
- Atmósfera deseada: ${answers.sensacion}
- Uso / hábitos: ${answers.habitos}
- Condición de luz: ${answers.iluminacion}
- Prioridad de intervención: ${answers.prioridad}
- Lenguaje estético: ${answers.estetica}

Devolvé este JSON:
{
  "tituloPerfil": "nombre evocador del perfil (3-6 palabras)",
  "conceptoEspacio": "una frase concepto de proyecto",
  "diagnostico": "diagnóstico experto en 3-4 oraciones",
  "visionEspacio": "panorama sensorial del espacio terminado en 2-3 oraciones, segunda persona",
  "inversionSugerida": "prioridad de inversión / impacto",
  "paletaColores": [
    {"nombre": "string", "hex": "#RRGGBB", "uso": "string"},
    {"nombre": "string", "hex": "#RRGGBB", "uso": "string"},
    {"nombre": "string", "hex": "#RRGGBB", "uso": "string"}
  ],
  "materialesSugeridos": ["query ML 1", "query ML 2", "query ML 3"],
  "muestrasMateriales": [
    {"nombre": "Roble natural mate", "categoria": "madera", "uso": "Piso / mobiliario", "descripcion": "Veta suave, calidez táctil"},
    {"nombre": "Lino crudo", "categoria": "textil", "uso": "Cortinas / ropa de cama", "descripcion": "Textura viva, luz filtrada"},
    {"nombre": "Piedra caliza", "categoria": "piedra", "uso": "Acentos / mesada", "descripcion": "Mineral sereno"}
  ],
  "tipsConsejos": ["tip 1", "tip 2", "tip 3"],
  "fasesProyecto": [
    {"fase": "Inmediato", "acciones": "string"},
    {"fase": "Segundo mes", "acciones": "string"},
    {"fase": "Consolidación", "acciones": "string"}
  ]
}`;
}

function buildFullPrompt(answers: CatalogAnswers): string {
  return `${SYSTEM_PROMPT}

${buildUserPrompt(answers)}

${JSON_ONLY_INSTRUCTION}`;
}

function sanitizeModelText(text: string): string {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
}

function extractJson(text: string): string {
  const cleaned = sanitizeModelText(text);
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

function isValidReport(data: unknown): data is GeminiReport {
  if (!data || typeof data !== "object") return false;
  const r = data as GeminiReport;
  return (
    typeof r.tituloPerfil === "string" &&
    typeof r.diagnostico === "string" &&
    Array.isArray(r.paletaColores) &&
    Array.isArray(r.materialesSugeridos) &&
    Array.isArray(r.tipsConsejos) &&
    r.materialesSugeridos.every((m) => typeof m === "string") &&
    r.tipsConsejos.every((t) => typeof t === "string") &&
    r.paletaColores.every(
      (c) =>
        typeof c?.nombre === "string" &&
        typeof c?.hex === "string" &&
        typeof c?.uso === "string"
    )
  );
}

function normalizeFases(raw: unknown): FaseProyecto[] {
  if (!Array.isArray(raw)) {
    return [
      {
        fase: "Inmediato",
        acciones: "Resolvé luz y color base: el cambio más barato con más impacto percibido.",
      },
      {
        fase: "Segundo mes",
        acciones: "Sumá textiles y el material protagonista según la prioridad del brief.",
      },
      {
        fase: "Consolidación",
        acciones: "Cerrá con detalles, guardado y una consulta con el estudio para afinar.",
      },
    ];
  }

  return raw
    .filter(
      (f): f is FaseProyecto =>
        !!f &&
        typeof f === "object" &&
        typeof (f as FaseProyecto).fase === "string" &&
        typeof (f as FaseProyecto).acciones === "string"
    )
    .slice(0, 3);
}

type GeminiApiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
    status?: string;
    code?: number;
  };
};

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.75,
      },
    }),
  });

  const data = (await res.json()) as GeminiApiResponse;

  if (!res.ok || data.error) {
    const detail =
      data.error?.message ||
      `Error HTTP ${res.status} al llamar a Gemini.`;
    throw new Error(detail);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("Gemini no devolvió contenido utilizable.");
  }

  return sanitizeModelText(text);
}

function normalizeMuestras(
  raw: unknown
): GeminiReport["muestrasMateriales"] {
  const fallback: GeminiReport["muestrasMateriales"] = [
    {
      nombre: "Madera natural mate",
      categoria: "madera",
      uso: "Piso / mobiliario",
      descripcion: "Calidez táctil y veta visible",
    },
    {
      nombre: "Lino texturado",
      categoria: "textil",
      uso: "Cortinas / ropa de cama",
      descripcion: "Luz filtrada y suavidad",
    },
    {
      nombre: "Piedra mineral",
      categoria: "piedra",
      uso: "Acentos / mesadas",
      descripcion: "Presencia serena y durable",
    },
  ];

  if (!Array.isArray(raw)) return fallback;

  const cleaned = raw
    .filter(
      (m): m is GeminiReport["muestrasMateriales"][number] =>
        !!m &&
        typeof m === "object" &&
        typeof (m as { nombre?: string }).nombre === "string" &&
        typeof (m as { categoria?: string }).categoria === "string"
    )
    .map((m) => ({
      nombre: m.nombre,
      categoria: m.categoria,
      uso: typeof m.uso === "string" ? m.uso : "Uso principal",
      descripcion:
        typeof m.descripcion === "string" ? m.descripcion : "Acabado de estudio",
    }))
    .slice(0, 3);

  return cleaned.length ? cleaned : fallback;
}

export async function generateInteriorReport(
  answers: CatalogAnswers
): Promise<GeminiReport> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Falta configurar GEMINI_API_KEY en el entorno.");
  }

  const raw = await callGemini(buildFullPrompt(answers), apiKey);
  const parsed = JSON.parse(extractJson(raw)) as GeminiReport;

  if (!isValidReport(parsed)) {
    throw new Error("La respuesta de Gemini no tiene el formato esperado.");
  }

  return {
    ...parsed,
    conceptoEspacio:
      typeof parsed.conceptoEspacio === "string"
        ? parsed.conceptoEspacio
        : parsed.tituloPerfil,
    visionEspacio:
      typeof parsed.visionEspacio === "string"
        ? parsed.visionEspacio
        : parsed.diagnostico,
    inversionSugerida:
      typeof parsed.inversionSugerida === "string"
        ? parsed.inversionSugerida
        : "Empezá por la prioridad del brief: ahí está el mayor salto de calidad percibida.",
    fasesProyecto: normalizeFases(parsed.fasesProyecto),
    muestrasMateriales: normalizeMuestras(parsed.muestrasMateriales),
    materialesSugeridos: parsed.materialesSugeridos.slice(0, 3),
    tipsConsejos: parsed.tipsConsejos.slice(0, 3),
    paletaColores: parsed.paletaColores.slice(0, 3),
  };
}
