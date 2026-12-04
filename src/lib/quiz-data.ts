import type { QuizAnswers } from "@/types/report";

export type QuizOption = {
  id: string;
  label: string;
  description: string;
  icon: string;
  swatches?: string[];
};

export type EspacioId =
  | "salon"
  | "dormitorio"
  | "cocina"
  | "homeoffice"
  | "bano"
  | "casa";

export type QuizStepId = keyof QuizAnswers;

export type QuizStep = {
  id: QuizStepId;
  title: string;
  subtitle: string;
  phase: string;
  options: QuizOption[];
};

export type QuizSession = {
  seed: number;
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickVariant<T>(variants: T[], seed: number, salt: number): T {
  return variants[(seed + salt) % variants.length];
}

export function createQuizSession(seedSource?: string): QuizSession {
  const source =
    seedSource || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return { seed: hashSeed(source) };
}

export const ESPACIO_OPTIONS: QuizOption[] = [
  {
    id: "salon",
    label: "Salón / Comedor",
    description: "Donde se convive, se recibe y se desconecta",
    icon: "Sofa",
  },
  {
    id: "dormitorio",
    label: "Dormitorio",
    description: "Un cuarto que priorice descanso real",
    icon: "BedDouble",
  },
  {
    id: "cocina",
    label: "Cocina",
    description: "Flujo de trabajo, higiene y encuentro",
    icon: "CookingPot",
  },
  {
    id: "homeoffice",
    label: "Home office",
    description: "Foco, ergonomía y límites claros",
    icon: "Laptop",
  },
  {
    id: "bano",
    label: "Baño",
    description: "Spa chico: luz, humedad y textura",
    icon: "Bath",
  },
  {
    id: "casa",
    label: "Casa completa",
    description: "Una narrativa coherente en todo el hogar",
    icon: "Home",
  },
];

const SENSACION_BY_ESPACIO: Record<EspacioId, QuizOption[]> = {
  salon: [
    {
      id: "refugio",
      label: "Refugio suave",
      description: "Bajar revoluciones apenas cruzás la puerta",
      icon: "Flame",
    },
    {
      id: "social",
      label: "Escenario social",
      description: "Charlas largas, visitas y buena energía",
      icon: "Users",
    },
    {
      id: "gallery",
      label: "Galería contemporánea",
      description: "Presencia visual, arte y líneas limpias",
      icon: "Sparkles",
    },
    {
      id: "cinema",
      label: "Living de serie y lectura",
      description: "Luz controlada, textiles y comodidad",
      icon: "BookOpen",
    },
  ],
  dormitorio: [
    {
      id: "sueno",
      label: "Cueva para dormir mejor",
      description: "Oscuridad, silencio visual y calma",
      icon: "Moon",
    },
    {
      id: "hotel",
      label: "Suite boutique",
      description: "Sensación hotelera, orden y detalle",
      icon: "Sparkles",
    },
    {
      id: "romance",
      label: "Íntimo y cálido",
      description: "Tonos envolventes y luz baja",
      icon: "Flame",
    },
    {
      id: "retiro",
      label: "Retiro de lectura",
      description: "Un rincón sereno para soltar la cabeza",
      icon: "BookOpen",
    },
  ],
  cocina: [
    {
      id: "atelier",
      label: "Atelier culinario",
      description: "Eficiencia al cocinar todos los días",
      icon: "UtensilsCrossed",
    },
    {
      id: "brunch",
      label: "Cocina para recibir",
      description: "Que invite a quedarse mientras se cocina",
      icon: "Users",
    },
    {
      id: "zen",
      label: "Orden casi invisible",
      description: "Superficies libres y poco ruido visual",
      icon: "Target",
    },
    {
      id: "statement",
      label: "Pieza con carácter",
      description: "Materiales con presencia y diseño fuerte",
      icon: "Sparkles",
    },
  ],
  homeoffice: [
    {
      id: "deepwork",
      label: "Cápsula de foco",
      description: "Mínimas distracciones, máxima claridad",
      icon: "Target",
    },
    {
      id: "warm",
      label: "Estudio cálido",
      description: "Productividad sin sensación de oficina fría",
      icon: "Flame",
    },
    {
      id: "creative",
      label: "Taller creativo",
      description: "Inspiración, textura y movimiento visual",
      icon: "Sparkles",
    },
    {
      id: "hybrid",
      label: "Rincón híbrido",
      description: "Trabajar y vivir en el mismo espacio",
      icon: "Laptop",
    },
  ],
  bano: [
    {
      id: "spa",
      label: "Mini spa diario",
      description: "Ritual de cuidado, vapor y calma",
      icon: "Flame",
    },
    {
      id: "hotelbath",
      label: "Baño de hotel",
      description: "Limpio, luminoso y bien resuelto",
      icon: "Sparkles",
    },
    {
      id: "natural",
      label: "Baño orgánico",
      description: "Piedra, madera tratada y tonos tierra",
      icon: "Trees",
    },
    {
      id: "compact",
      label: "Compacto inteligente",
      description: "Cada centímetro rinde sin verse chico",
      icon: "Target",
    },
  ],
  casa: [
    {
      id: "cohesion",
      label: "Hogar coherente",
      description: "Una misma historia de materiales en todos lados",
      icon: "Home",
    },
    {
      id: "calidez",
      label: "Calidez cotidiana",
      description: "Ambientes que abrazan sin saturar",
      icon: "Flame",
    },
    {
      id: "social",
      label: "Casa para convivir",
      description: "Circulación social y espacios generosos",
      icon: "Users",
    },
    {
      id: "gallery",
      label: "Casa con carácter",
      description: "Diseño moderno con identidad propia",
      icon: "Sparkles",
    },
  ],
};

const HABITOS_BY_ESPACIO: Record<EspacioId, QuizOption[]> = {
  salon: [
    {
      id: "visitas",
      label: "Recibo gente seguido",
      description: "Necesito flexibilidad y buena presencia",
      icon: "Users",
    },
    {
      id: "familia",
      label: "Chicos o mascotas en casa",
      description: "Materiales resistentes y fáciles de limpiar",
      icon: "PawPrint",
    },
    {
      id: "hybrid",
      label: "También trabajo en el living",
      description: "Zona de foco sin perder calidez",
      icon: "Laptop",
    },
    {
      id: "low",
      label: "Quiero cero drama de mantenimiento",
      description: "Menos esfuerzo, más disfrutar",
      icon: "Leaf",
    },
  ],
  dormitorio: [
    {
      id: "insomnio",
      label: "Priorizo dormir mejor",
      description: "Luz, textiles y orden que ayuden al sueño",
      icon: "Moon",
    },
    {
      id: "doble",
      label: "También leo o laburo ahí",
      description: "Un rincón funcional sin saturar la cama",
      icon: "BookOpen",
    },
    {
      id: "compania",
      label: "Hay niños o mascotas cerca",
      description: "Textiles lavables y superficies nobles",
      icon: "PawPrint",
    },
    {
      id: "orden",
      label: "Necesito guardado inteligente",
      description: "Orden visual = mente más quieta",
      icon: "Leaf",
    },
  ],
  cocina: [
    {
      id: "diario",
      label: "Cocino casi todos los días",
      description: "Ergonomía y mesadas que aguanten",
      icon: "UtensilsCrossed",
    },
    {
      id: "social",
      label: "Cocino y recibo al mismo tiempo",
      description: "Que sea sociable sin volverse caos",
      icon: "Users",
    },
    {
      id: "chica",
      label: "Cocina chica / compartida",
      description: "Maximizar metros y circulación",
      icon: "Target",
    },
    {
      id: "higiene",
      label: "Obsesión sana por lo fácil de limpiar",
      description: "Antihongos, lisos y prácticos",
      icon: "Leaf",
    },
  ],
  homeoffice: [
    {
      id: "calls",
      label: "Muchas videollamadas",
      description: "Fondo presentable y buena luz de rostro",
      icon: "Laptop",
    },
    {
      id: "long",
      label: "Jornadas largas sentado",
      description: "Ergonomía y descanso visual",
      icon: "Target",
    },
    {
      id: "shared",
      label: "Espacio compartido con la casa",
      description: "Límites claros sin levantar paredes",
      icon: "Home",
    },
    {
      id: "creative",
      label: "Trabajo creativo / proyectual",
      description: "Inspiración sin desorden crónico",
      icon: "Sparkles",
    },
  ],
  bano: [
    {
      id: "humidity",
      label: "Hay mucha humedad",
      description: "Materiales que no sufran ni se manchen",
      icon: "CloudMoon",
    },
    {
      id: "shared",
      label: "Baño de uso intensivo",
      description: "Familia, visitas o turno mañana intenso",
      icon: "Users",
    },
    {
      id: "storage",
      label: "Falta guardado real",
      description: "Necesito ordenar productos sin verse feo",
      icon: "Target",
    },
    {
      id: "ritual",
      label: "Es mi ritual de desconexión",
      description: "Quiero que se sienta especial cada día",
      icon: "Flame",
    },
  ],
  casa: [
    {
      id: "familia",
      label: "Casa con chicos / mascotas",
      description: "Durabilidad en zonas de alto tráfico",
      icon: "PawPrint",
    },
    {
      id: "remote",
      label: "Varios home office en casa",
      description: "Zonas de foco + zonas de descanso",
      icon: "Laptop",
    },
    {
      id: "host",
      label: "Recibimos mucho",
      description: "Hospitalidad y circulación fluida",
      icon: "Users",
    },
    {
      id: "easy",
      label: "Bajo mantenimiento total",
      description: "Menos limpieza, más vida",
      icon: "Leaf",
    },
  ],
};

const ILUMINACION_BY_ESPACIO: Record<EspacioId, QuizOption[]> = {
  salon: [
    {
      id: "solar",
      label: "Entra mucho sol",
      description: "Hay que domesticar el brillo y los reflejos",
      icon: "Sun",
    },
    {
      id: "tenue",
      label: "Queda medio oscuro",
      description: "Pocas ventanas o patio interno",
      icon: "CloudMoon",
    },
    {
      id: "mixta",
      label: "Luz mixta del día",
      description: "Natural de día, artificial de noche",
      icon: "Lightbulb",
    },
    {
      id: "fria",
      label: "Hoy predomina luz fría",
      description: "Techos fríos o artefactos blancos",
      icon: "Lightbulb",
    },
  ],
  dormitorio: [
    {
      id: "amanecer",
      label: "Me despierta el sol",
      description: "Orientación fuerte a la mañana",
      icon: "Sun",
    },
    {
      id: "oscuro",
      label: "Queda sombrío",
      description: "Poca ventana o edificio enfrente",
      icon: "CloudMoon",
    },
    {
      id: "noche",
      label: "Vivo más de noche ahí",
      description: "Importa más la luz artificial cálida",
      icon: "Moon",
    },
    {
      id: "fria",
      label: "La luz actual es fría / dura",
      description: "Necesita suavizarse ya",
      icon: "Lightbulb",
    },
  ],
  cocina: [
    {
      id: "buena",
      label: "Buena luz natural",
      description: "Ventana generosa sobre mesada o comedor",
      icon: "Sun",
    },
    {
      id: "pobre",
      label: "Poca luz natural",
      description: "Cocina interior o con poca ventana",
      icon: "CloudMoon",
    },
    {
      id: "tarea",
      label: "Falta luz de tarea",
      description: "Se cocina a sombra, mal para picar",
      icon: "Lightbulb",
    },
    {
      id: "fria",
      label: "Artefactos fríos / hospitalarios",
      description: "Blanquecinos y poco acogedores",
      icon: "Lightbulb",
    },
  ],
  homeoffice: [
    {
      id: "lateral",
      label: "Luz lateral de ventana",
      description: "Buena base; evitar glare en pantalla",
      icon: "Sun",
    },
    {
      id: "fondo",
      label: "Ventana a contraluz",
      description: "Quedo oscuro en cámara",
      icon: "CloudMoon",
    },
    {
      id: "artificial",
      label: "Casi todo artificial",
      description: "Poca o nula luz natural",
      icon: "Lightbulb",
    },
    {
      id: "fria",
      label: "Luz fría de techo",
      description: "Cansa la vista a las dos horas",
      icon: "Lightbulb",
    },
  ],
  bano: [
    {
      id: "ventana",
      label: "Tiene ventana",
      description: "Ventilación y luz natural ayudan mucho",
      icon: "Sun",
    },
    {
      id: "ciego",
      label: "Sin ventana / muy oscuro",
      description: "Todo depende de la iluminación artificial",
      icon: "CloudMoon",
    },
    {
      id: "espejo",
      label: "Mal frente al espejo",
      description: "Sombras duras en la cara",
      icon: "Lightbulb",
    },
    {
      id: "fria",
      label: "Luz fría poco amable",
      description: "Se ve clínico, no relajado",
      icon: "Lightbulb",
    },
  ],
  casa: [
    {
      id: "generosa",
      label: "Casa luminosa",
      description: "Buena entrada de sol en varios ambientes",
      icon: "Sun",
    },
    {
      id: "irregular",
      label: "Luz irregular",
      description: "Ambientes muy claros y otros oscuros",
      icon: "CloudMoon",
    },
    {
      id: "artificial",
      label: "Dependemos de artificial",
      description: "Poca luz natural general",
      icon: "Lightbulb",
    },
    {
      id: "fria",
      label: "Predomina luz fría",
      description: "Hay que recalibrar temperatura de color",
      icon: "Lightbulb",
    },
  ],
};

const PRIORIDAD_BY_ESPACIO: Record<EspacioId, QuizOption[]> = {
  salon: [
    {
      id: "piso",
      label: "Piso y base del ambiente",
      description: "Lo que pisás define todo lo demás",
      icon: "Layers",
    },
    {
      id: "paredes",
      label: "Paredes y color",
      description: "Pintura, revestimientos, acentos",
      icon: "Palette",
    },
    {
      id: "luz",
      label: "Iluminación y atmósfera",
      description: "Artefactos, capas de luz, ritmos",
      icon: "Lightbulb",
    },
    {
      id: "textil",
      label: "Textiles y confort",
      description: "Cortinas, alfombra, sillones",
      icon: "Sofa",
    },
  ],
  dormitorio: [
    {
      id: "sueno",
      label: "Cama y textiles de descanso",
      description: "Ropa de cama, respaldos, suavidad",
      icon: "BedDouble",
    },
    {
      id: "oscuridad",
      label: "Control de luz / blackout",
      description: "Dormir de verdad, sin filtraciones",
      icon: "Moon",
    },
    {
      id: "paredes",
      label: "Color y cabecera",
      description: "El plano que ves al despertar",
      icon: "Palette",
    },
    {
      id: "orden",
      label: "Guardado y orden visual",
      description: "Menos objetos a la vista",
      icon: "Layers",
    },
  ],
  cocina: [
    {
      id: "mesada",
      label: "Mesada y salpicadero",
      description: "La superficie que más sufrís",
      icon: "Layers",
    },
    {
      id: "guardado",
      label: "Guardado y flujo",
      description: "Que cocinar no sea un tetris",
      icon: "Target",
    },
    {
      id: "luz",
      label: "Luz de tarea",
      description: "Ver bien donde se corta y se cocina",
      icon: "Lightbulb",
    },
    {
      id: "frente",
      label: "Frente / revestimiento",
      description: "El cambio visual con más impacto",
      icon: "Palette",
    },
  ],
  homeoffice: [
    {
      id: "escritorio",
      label: "Superficie de trabajo",
      description: "Escritorio, altura y cableado",
      icon: "Laptop",
    },
    {
      id: "fondo",
      label: "Fondo de cámara",
      description: "Lo que se ve en cada meeting",
      icon: "Sparkles",
    },
    {
      id: "luz",
      label: "Luz para foco y videollamadas",
      description: "Sin glare ni cara en sombra",
      icon: "Lightbulb",
    },
    {
      id: "acustica",
      label: "Confort visual / acústico",
      description: "Textiles y absorción para concentrarse",
      icon: "Leaf",
    },
  ],
  bano: [
    {
      id: "revestir",
      label: "Revestimientos húmedos",
      description: "Piso y paredes que aguanten vapor",
      icon: "Layers",
    },
    {
      id: "luz",
      label: "Luz de espejo",
      description: "Verse bien sin sombras duras",
      icon: "Lightbulb",
    },
    {
      id: "guardado",
      label: "Guardado oculto",
      description: "Productos ordenados, estética limpia",
      icon: "Target",
    },
    {
      id: "textil",
      label: "Textiles y ritual",
      description: "Toallas, batitas, detalles de spa",
      icon: "Flame",
    },
  ],
  casa: [
    {
      id: "hilo",
      label: "Hilo conductor de materiales",
      description: "Misma familia en pisos, herrajes y madera",
      icon: "Home",
    },
    {
      id: "paleta",
      label: "Paleta general de color",
      description: "Coherencia entre ambientes",
      icon: "Palette",
    },
    {
      id: "luz",
      label: "Sistema de iluminación",
      description: "Capas de luz en toda la casa",
      icon: "Lightbulb",
    },
    {
      id: "trafico",
      label: "Zonas de alto tráfico",
      description: "Lo que más se desgasta primero",
      icon: "Layers",
    },
  ],
};

const ESTETICA_PACKS: QuizOption[][] = [
  [
    {
      id: "organico",
      label: "Orgánico y táctil",
      description: "Maderas, lino, piedra y tonos tierra",
      icon: "Trees",
      swatches: ["#C4A484", "#8B6B4A", "#EFE7DC", "#5F6F52"],
    },
    {
      id: "minimal",
      label: "Minimal claro",
      description: "Pocos elementos, mucho aire y luz",
      icon: "Minus",
      swatches: ["#F7F4EF", "#D9D2C5", "#A8A29A", "#2F2A25"],
    },
    {
      id: "industrial",
      label: "Industrial templado",
      description: "Metal, hormigón visto, madera oscura",
      icon: "Factory",
      swatches: ["#6E6E6E", "#2C2C2C", "#B08B5E", "#8A9BA8"],
    },
    {
      id: "noche",
      label: "Contraste profundo",
      description: "Oscuros elegantes con destellos cálidos",
      icon: "Contrast",
      swatches: ["#1F1A17", "#3E2F28", "#C2A27A", "#F0E6D8"],
    },
  ],
  [
    {
      id: "mediterraneo",
      label: "Caliza mediterránea",
      description: "Blancos rotos, arcilla y verde oliva",
      icon: "Sun",
      swatches: ["#F3EDE3", "#D8C3A5", "#7D8F69", "#B5654A"],
    },
    {
      id: "japandi",
      label: "Japandi sereno",
      description: "Madera clara, vacío útil y calma",
      icon: "Leaf",
      swatches: ["#E8E0D5", "#B7A99A", "#6D7F6B", "#2E2A26"],
    },
    {
      id: "brutal",
      label: "Contempo crudo",
      description: "Planos honestos, cemento y negro mate",
      icon: "Factory",
      swatches: ["#BBB7B0", "#8C8880", "#3A3A3A", "#D9C4A5"],
    },
    {
      id: "velvet",
      label: "Lounge sofisticado",
      description: "Textiles densos, bronce y profundidad",
      icon: "Sparkles",
      swatches: ["#4A2F35", "#7A4E3A", "#C6A67A", "#EDE4D8"],
    },
  ],
];

export function getEspacioIdByLabel(label: string): EspacioId | null {
  const match = ESPACIO_OPTIONS.find((option) => option.label === label);
  return (match?.id as EspacioId | undefined) ?? null;
}

declare const catalogBrand: unique symbol;

/** Brief cuyos campos son exactamente etiquetas del catálogo del quiz. */
export type CatalogAnswers = Readonly<QuizAnswers> & {
  readonly [catalogBrand]: true;
};

const ESTETICA_OPTIONS: QuizOption[] = ESTETICA_PACKS.flat();

function findOption(options: QuizOption[], value: unknown): QuizOption | null {
  if (typeof value !== "string") return null;
  return options.find((option) => option.label === value) ?? null;
}

/**
 * Devuelve el brief solo si cada campo coincide exactamente con una opción del
 * catálogo para ese espacio. Los valores devueltos son las etiquetas del
 * catálogo, nunca el texto recibido.
 */
export function toCatalogAnswers(input: unknown): CatalogAnswers | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;

  const espacio = findOption(ESPACIO_OPTIONS, raw.espacio);
  if (!espacio) return null;
  const espacioId = espacio.id as EspacioId;

  const sensacion = findOption(SENSACION_BY_ESPACIO[espacioId], raw.sensacion);
  const habitos = findOption(HABITOS_BY_ESPACIO[espacioId], raw.habitos);
  const iluminacion = findOption(
    ILUMINACION_BY_ESPACIO[espacioId],
    raw.iluminacion
  );
  const prioridad = findOption(PRIORIDAD_BY_ESPACIO[espacioId], raw.prioridad);
  const estetica = findOption(ESTETICA_OPTIONS, raw.estetica);
  if (!sensacion || !habitos || !iluminacion || !prioridad || !estetica) {
    return null;
  }

  return Object.freeze({
    espacio: espacio.label,
    sensacion: sensacion.label,
    habitos: habitos.label,
    iluminacion: iluminacion.label,
    prioridad: prioridad.label,
    estetica: estetica.label,
  }) as CatalogAnswers;
}

export function getArchitectNote(espacioLabel: string, seed: number): string {
  const espacioId = getEspacioIdByLabel(espacioLabel) ?? "casa";
  const notes: Record<EspacioId, string[]> = {
    salon: [
      "Bien. El living se diseña desde la circulación y la luz, no solo desde el sillón.",
      "Perfecto. Un salón bueno equilibra conversación, TV y respiro visual.",
    ],
    dormitorio: [
      "Excelente. El dormitorio se resuelve primero con sueño, después con estética.",
      "Clave. Acá menos estímulo visual suele significar mejor descanso.",
    ],
    cocina: [
      "Gran punto de partida. En cocina, el flujo de trabajo manda sobre la moda.",
      "Bien elegido. Mesada, luz de tarea y guardado definen casi todo.",
    ],
    homeoffice: [
      "Buena mirada. Un office se diseña para foco, cámara y límites mentales.",
      "Sí. Acá la ergonomía y el fondo de reunión importan tanto como el estilo.",
    ],
    bano: [
      "Acertado. En baño ganamos con materiales húmedos inteligentes y buena luz.",
      "Bien. El baño puede sentirse spa sin obra faraónica.",
    ],
    casa: [
      "Ambicioso y potente. Vamos a buscar un hilo conductor, no ambientes sueltos.",
      "Perfecto. Casa completa = coherencia de materiales, luz y ritmo.",
    ],
  };

  return pickVariant(notes[espacioId], seed, 11);
}

/** Construye los pasos del brief según espacio + seed de sesión. */
export function getQuizSteps(
  espacioLabel: string,
  session: QuizSession = { seed: 1 }
): QuizStep[] {
  const espacioId = getEspacioIdByLabel(espacioLabel) ?? "casa";
  const { seed } = session;
  const espacioName = espacioLabel || "tu espacio";

  const sensacionTitles = [
    `En ${espacioName}, ¿qué atmósfera querés habitar?`,
    `Cuando entres a ${espacioName}, ¿qué debería sentirse primero?`,
  ];
  const habitosTitles = [
    `¿Cómo se vive realmente ${espacioName}?`,
    `Contame el uso diario de ${espacioName}`,
  ];
  const luzTitles = [
    `¿Cómo se comporta la luz en ${espacioName}?`,
    `La luz de ${espacioName} hoy, ¿cómo es?`,
  ];
  const prioridadTitles = [
    "Si el presupuesto fuera inteligente, ¿por dónde empezarías?",
    "¿Cuál es la intervención con más impacto ahora?",
  ];
  const esteticaTitles = [
    "Elegí el lenguaje material que más te representa",
    "¿Qué familia estética debería guiar las decisiones?",
  ];

  const esteticaPack = pickVariant(ESTETICA_PACKS, seed, 3);

  return [
    {
      id: "espacio",
      phase: "01 · Brief",
      title: pickVariant(
        [
          "¿Qué espacio vamos a proyectar?",
          "Empecemos por el territorio a transformar",
        ],
        seed,
        1
      ),
      subtitle:
        "Como en un brief real de arquitectura de interiores: primero el lugar, después la atmósfera.",
      options: shuffleWithSeed(ESPACIO_OPTIONS, seed + 1),
    },
    {
      id: "sensacion",
      phase: "02 · Atmósfera",
      title: pickVariant(sensacionTitles, seed, 2),
      subtitle: getArchitectNote(espacioLabel, seed),
      options: shuffleWithSeed(SENSACION_BY_ESPACIO[espacioId], seed + 2),
    },
    {
      id: "habitos",
      phase: "03 · Uso real",
      title: pickVariant(habitosTitles, seed, 3),
      subtitle:
        "Los hábitos mandan sobre Pinterest. Diseñamos para cómo vivís, no para la foto.",
      options: shuffleWithSeed(HABITOS_BY_ESPACIO[espacioId], seed + 3),
    },
    {
      id: "iluminacion",
      phase: "04 · Luz",
      title: pickVariant(luzTitles, seed, 4),
      subtitle:
        "Sin leer la luz, cualquier paleta de color es una apuesta a ciegas.",
      options: shuffleWithSeed(ILUMINACION_BY_ESPACIO[espacioId], seed + 4),
    },
    {
      id: "prioridad",
      phase: "05 · Estrategia",
      title: pickVariant(prioridadTitles, seed, 5),
      subtitle:
        "Un arquitecto de interiores prioriza impacto: no se compra todo junto.",
      options: shuffleWithSeed(PRIORIDAD_BY_ESPACIO[espacioId], seed + 5),
    },
    {
      id: "estetica",
      phase: "06 · Lenguaje",
      title: pickVariant(esteticaTitles, seed, 6),
      subtitle:
        "Esta familia estética va a ordenar materiales, contrastes y compras.",
      options: shuffleWithSeed(esteticaPack, seed + 6),
    },
  ];
}
