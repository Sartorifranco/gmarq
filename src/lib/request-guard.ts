export const MAX_BODY_BYTES = 2_500_000;
export const MAX_PHOTO_CHARS = 2_000_000;
export const MAX_ANSWER_CHARS = 200;
export const RATE_LIMIT_MAX_REQUESTS = 5;
export const RATE_LIMIT_WINDOW_MS = 60_000;

const MAX_TRACKED_CLIENTS = 10_000;

export class BodyTooLargeError extends Error {
  constructor() {
    super("La solicitud es demasiado grande.");
    this.name = "BodyTooLargeError";
  }
}

export class InvalidJsonError extends Error {
  constructor() {
    super("El cuerpo de la solicitud no es JSON válido.");
    this.name = "InvalidJsonError";
  }
}

/**
 * Lee el cuerpo contando los bytes recibidos; Content-Length solo sirve para
 * rechazar antes, nunca para confiar en un cuerpo más chico de lo que llega.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number = MAX_BODY_BYTES
): Promise<unknown> {
  const declared = request.headers.get("content-length");
  if (declared !== null) {
    const length = Number(declared);
    if (Number.isFinite(length) && length > maxBytes) {
      throw new BodyTooLargeError();
    }
  }

  const chunks: Uint8Array[] = [];
  let received = 0;

  if (request.body) {
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new BodyTooLargeError();
      }
      chunks.push(value);
    }
  }

  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new InvalidJsonError();
  }
}

export function getClientId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

type Bucket = { windowStart: number; count: number };

export function createRateLimiter(
  maxRequests: number = RATE_LIMIT_MAX_REQUESTS,
  windowMs: number = RATE_LIMIT_WINDOW_MS
) {
  const buckets = new Map<string, Bucket>();

  function prune(now: number) {
    buckets.forEach((bucket, key) => {
      if (now - bucket.windowStart >= windowMs) buckets.delete(key);
    });
    const keys = buckets.keys();
    while (buckets.size > MAX_TRACKED_CLIENTS) {
      const oldest = keys.next();
      if (oldest.done) break;
      buckets.delete(oldest.value);
    }
  }

  /**
   * Sincrónico a propósito: chequea y suma en el mismo paso, antes de cualquier
   * await, para que requests en paralelo no pasen todas el límite.
   */
  return function consume(clientId: string): boolean {
    const now = Date.now();
    const bucket = buckets.get(clientId);

    if (!bucket || now - bucket.windowStart >= windowMs) {
      if (!bucket && buckets.size >= MAX_TRACKED_CLIENTS) prune(now);
      buckets.set(clientId, { windowStart: now, count: 1 });
      return true;
    }

    if (bucket.count >= maxRequests) return false;
    bucket.count += 1;
    return true;
  };
}
