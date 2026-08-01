import type { MaterialProducto } from "@/types/report";
import { getMaterialReferenceImage } from "@/lib/reference-images";

type MercadoLibreSearchItem = {
  title?: string;
  price?: number;
  permalink?: string;
  thumbnail?: string;
  secure_thumbnail?: string;
};

type MercadoLibreSearchResponse = {
  results?: MercadoLibreSearchItem[];
};

function toHighResThumbnail(url: string): string {
  return url
    .replace(/-I\.jpg/i, "-O.jpg")
    .replace(/-I\.webp/i, "-O.webp")
    .replace(/-Y\.jpg/i, "-O.jpg");
}

function toListadoPermalink(query: string): string {
  const slug = query
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-");

  return `https://listado.mercadolibre.com.ar/${slug}`;
}

function emptyProduct(query: string): MaterialProducto {
  return {
    query,
    title: query,
    price: 0,
    permalink: toListadoPermalink(query),
    thumbnail: getMaterialReferenceImage(query),
    found: false,
    source: "referencia",
  };
}

export async function searchMercadoLibreProduct(
  query: string
): Promise<MaterialProducto> {
  const url = `https://api.mercadolibre.com/sites/MLA/search?q=${encodeURIComponent(query)}&limit=3`;
  const token = process.env.MELI_ACCESS_TOKEN;

  try {
    const headers: HeadersInit = {
      Accept: "application/json",
      "User-Agent": "EspacioIdeal/1.0 (interior design assistant)",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(`[mercadolibre] ${res.status} para "${query}" — usando referencia visual`);
      return emptyProduct(query);
    }

    const data = (await res.json()) as MercadoLibreSearchResponse;
    const item = data.results?.find((r) => r.title && r.permalink);

    if (!item?.title || !item.permalink) {
      return emptyProduct(query);
    }

    const thumb = item.secure_thumbnail || item.thumbnail || "";

    return {
      query,
      title: item.title,
      price: typeof item.price === "number" ? item.price : 0,
      permalink: item.permalink,
      thumbnail: thumb ? toHighResThumbnail(thumb) : getMaterialReferenceImage(query),
      found: true,
      source: "mercadolibre",
    };
  } catch (error) {
    console.warn(`[mercadolibre] error para "${query}"`, error);
    return emptyProduct(query);
  }
}

export async function searchMaterialsInParallel(
  materials: string[]
): Promise<MaterialProducto[]> {
  return Promise.all(materials.map((material) => searchMercadoLibreProduct(material)));
}
