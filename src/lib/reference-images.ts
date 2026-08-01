/** Referencias locales fiables (public/samples) + mapeo por categoría. */

export type TextureKey =
  | "wood"
  | "linen"
  | "stone"
  | "concrete"
  | "textile"
  | "curtain"
  | "lamp"
  | "living"
  | "bedroom"
  | "kitchen"
  | "office"
  | "bath"
  | "house";

const LOCAL: Record<TextureKey, string> = {
  wood: "/samples/wood.jpg",
  linen: "/samples/linen.jpg",
  stone: "/samples/stone.jpg",
  concrete: "/samples/concrete.jpg",
  textile: "/samples/textile.jpg",
  curtain: "/samples/curtain.jpg",
  lamp: "/samples/lamp.jpg",
  living: "/samples/living.jpg",
  bedroom: "/samples/bedroom.jpg",
  kitchen: "/samples/kitchen.jpg",
  office: "/samples/office.jpg",
  bath: "/samples/bath.jpg",
  house: "/samples/house.jpg",
};

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

export function texturePath(key: TextureKey): string {
  return LOCAL[key];
}

export function getMaterialReferenceImage(query: string): string {
  const q = query.toLowerCase();
  if (/(cabecera|respaldo|cama|dormitorio)/.test(q)) return LOCAL.bedroom;
  if (/(cortina|blackout|roller|persiana|lino)/.test(q)) return LOCAL.curtain;
  if (/(alfombra|yute|kilim|textil|manta|tejido|almohadon)/.test(q))
    return LOCAL.textile;
  if (/(pintura|latex|esmalte|color)/.test(q)) return LOCAL.living;
  if (/(lampara|luminaria|aplique|colgante|velador)/.test(q)) return LOCAL.lamp;
  if (/(madera|roble|parket|melamina|deck)/.test(q)) return LOCAL.wood;
  if (/(piso|porcelanato|ceramica|hormigon|concreto)/.test(q)) return LOCAL.concrete;
  if (/(piedra|marmol|travertino)/.test(q)) return LOCAL.stone;
  if (/(cocina|mesada)/.test(q)) return LOCAL.kitchen;
  if (/(baño|bano|vanitory)/.test(q)) return LOCAL.bath;
  if (/(sillon|sofa|living|comedor)/.test(q)) return LOCAL.living;
  if (/(escritorio|office|trabajo)/.test(q)) return LOCAL.office;

  const pool = [LOCAL.living, LOCAL.bedroom, LOCAL.textile, LOCAL.wood, LOCAL.house];
  return pool[hash(query) % pool.length];
}

export function getSpaceVisionImage(espacioLabel: string): string {
  const key = espacioLabel.toLowerCase();
  if (key.includes("salón") || key.includes("salon") || key.includes("comedor"))
    return LOCAL.living;
  if (key.includes("dormitorio")) return LOCAL.bedroom;
  if (key.includes("cocina")) return LOCAL.kitchen;
  if (key.includes("office") || key.includes("trabajo")) return LOCAL.office;
  if (key.includes("baño") || key.includes("bano")) return LOCAL.bath;
  if (key.includes("casa")) return LOCAL.house;
  return LOCAL.living;
}

export function getTextureForCategoria(categoria: string): string {
  const c = categoria.toLowerCase();
  if (/(madera|wood|roble|nogal)/.test(c)) return LOCAL.wood;
  if (/(piedra|stone|marmol)/.test(c)) return LOCAL.stone;
  if (/(textil|lino|tela|lana|algod)/.test(c)) return LOCAL.textile;
  if (/(hormigon|concreto|cemento)/.test(c)) return LOCAL.concrete;
  if (/(pintura|revest)/.test(c)) return LOCAL.living;
  if (/(metal|hierro|acero)/.test(c)) return LOCAL.lamp;
  return LOCAL.textile;
}

/** ¿Aplica upload de foto? Solo remodelación de un ambiente, no casa completa. */
export function allowsSpacePhoto(espacioLabel: string): boolean {
  return !espacioLabel.toLowerCase().includes("casa completa");
}
