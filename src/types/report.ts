export type QuizAnswers = {
  espacio: string;
  sensacion: string;
  habitos: string;
  iluminacion: string;
  prioridad: string;
  estetica: string;
};

export type ColorPaletteItem = {
  nombre: string;
  hex: string;
  uso: string;
};

export type MaterialProducto = {
  query: string;
  title: string;
  price: number;
  permalink: string;
  thumbnail: string;
  found: boolean;
  source: "mercadolibre" | "referencia";
};

export type FaseProyecto = {
  fase: string;
  acciones: string;
};

export type MuestraMaterial = {
  nombre: string;
  categoria: string;
  uso: string;
  descripcion: string;
  texturaUrl: string;
};

export type GeminiReport = {
  tituloPerfil: string;
  diagnostico: string;
  conceptoEspacio: string;
  visionEspacio: string;
  inversionSugerida: string;
  paletaColores: ColorPaletteItem[];
  materialesSugeridos: string[];
  tipsConsejos: string[];
  fasesProyecto: FaseProyecto[];
  muestrasMateriales: Array<{
    nombre: string;
    categoria: string;
    uso: string;
    descripcion: string;
  }>;
};

export type GenerateReportResponse = {
  report: GeminiReport;
  productos: MaterialProducto[];
  muestras: MuestraMaterial[];
  visionImage: string;
  answers: QuizAnswers;
  /** Base64 data URL de la propuesta visual (solo remodelación con foto) */
  propuestaVisual?: string | null;
  fotoOriginal?: string | null;
};
