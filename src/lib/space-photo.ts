export const MAX_PHOTO_BYTES = 1_500_000;
const MAX_BASE64_LENGTH = Math.ceil(MAX_PHOTO_BYTES / 3) * 4;

export type SpacePhotoMime = "image/jpeg" | "image/png";

declare const spacePhotoBrand: unique symbol;

/** Foto ya validada: JPEG o PNG chico, con base64 canónico. */
export type SpacePhoto = {
  readonly mimeType: SpacePhotoMime;
  readonly data: string;
  readonly [spacePhotoBrand]: true;
};

const SIGNATURES: Record<SpacePhotoMime, number[]> = {
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
};

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const DATA_URL = /^data:([^;,]*);base64,/;

function asPhotoMime(value: unknown): SpacePhotoMime | null {
  return value === "image/jpeg" || value === "image/png" ? value : null;
}

function hasSignature(bytes: Buffer, mime: SpacePhotoMime): boolean {
  const signature = SIGNATURES[mime];
  if (bytes.length < signature.length) return false;
  return signature.every((byte, i) => bytes[i] === byte);
}

/**
 * Acepta la foto solo como JPEG o PNG de hasta MAX_PHOTO_BYTES decodificados,
 * con el tipo declarado y los bytes coincidiendo. Cualquier otra cosa → null.
 */
export function parseSpacePhoto(
  photoBase64: unknown,
  photoMime: unknown
): SpacePhoto | null {
  if (typeof photoBase64 !== "string" || photoBase64.length === 0) return null;

  let encoded = photoBase64;
  let urlMime: SpacePhotoMime | null = null;
  if (encoded.startsWith("data:")) {
    const match = encoded.match(DATA_URL);
    if (!match) return null;
    urlMime = asPhotoMime(match[1]);
    if (!urlMime) return null;
    encoded = encoded.slice(match[0].length);
  }

  let mime: SpacePhotoMime | null;
  if (photoMime === undefined || photoMime === null) {
    mime = urlMime ?? "image/jpeg";
  } else {
    mime = asPhotoMime(photoMime);
    if (!mime || (urlMime && urlMime !== mime)) return null;
  }

  if (encoded.length === 0 || encoded.length > MAX_BASE64_LENGTH) return null;
  if (encoded.length % 4 !== 0 || !BASE64.test(encoded)) return null;

  const bytes = Buffer.from(encoded, "base64");
  if (bytes.length > MAX_PHOTO_BYTES || !hasSignature(bytes, mime)) return null;

  return Object.freeze({
    mimeType: mime,
    data: bytes.toString("base64"),
  }) as SpacePhoto;
}

export function spacePhotoDataUrl(photo: SpacePhoto): string {
  return `data:${photo.mimeType};base64,${photo.data}`;
}
