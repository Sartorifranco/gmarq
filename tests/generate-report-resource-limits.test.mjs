/**
 * Security spec for POST /api/generate-report.
 *
 * These tests fail while anonymous callers can spend the studio Gemini key
 * and Mercado Libre lookups without a body cap, a photo cap, or a per-client
 * rate limit. They pass once the route enforces the contract below before
 * any outbound fetch.
 *
 * Contract (inclusive limits, checked on the raw request before any fetch):
 * - UTF-8 body size at most MAX_BODY_BYTES. Count the bytes actually read.
 *   A Content-Length over the cap is rejected, and so is a body that is
 *   over the cap when Content-Length is absent or smaller than the body.
 * - photoBase64 string length at most MAX_PHOTO_CHARS.
 * - each of espacio, sensacion, habitos, iluminacion, prioridad, and
 *   estetica is at most MAX_ANSWER_CHARS.
 * - at most MAX_REQUESTS accepted calls per client per WINDOW_MS.
 *   The window is fixed and starts at the first accepted request. A new
 *   window opens when Date.now() - windowStart >= WINDOW_MS. The counter
 *   uses Date.now() and increments synchronously before the handler awaits
 *   the text model, the image model, or Mercado Libre.
 * - Client identity is the first comma-separated, trimmed address in
 *   x-forwarded-for. If that header is absent, x-real-ip. If both are
 *   absent, every such request shares one bucket.
 * - Rejected requests do not call those upstreams. Status codes: 413 for
 *   body or photo size, 400 for an oversized answer, 429 for the rate limit.
 *   Each rejection is JSON with a string `error` field.
 */

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { before, beforeEach, test } from "node:test";
import { POST } from "../src/app/api/generate-report/route.ts";

const MAX_BODY_BYTES = 2_500_000;
const MAX_PHOTO_CHARS = 2_000_000;
const MAX_ANSWER_CHARS = 200;
const MAX_REQUESTS = 5;
const WINDOW_MS = 60_000;

const PLACEHOLDER_GEMINI_KEY = "placeholder-gemini-key";

const TEXT_MODEL_PATH =
  "/v1beta/models/gemini-2.5-flash:generateContent";
const IMAGE_MODEL_PATH =
  "/v1beta/models/gemini-2.5-flash-image:generateContent";
const MERCADO_LIBRE_ORIGIN = "https://api.mercadolibre.com";

const REPORT = {
  tituloPerfil: "Refugio de luz",
  conceptoEspacio: "Calma mineral",
  diagnostico: "Diagnostico de prueba.",
  visionEspacio: "Entras y la luz es pareja.",
  inversionSugerida: "Empeza por textiles.",
  paletaColores: [
    { nombre: "Lino", hex: "#E8E0D5", uso: "Muros" },
    { nombre: "Roble", hex: "#A67C52", uso: "Piso" },
    { nombre: "Negro", hex: "#1A1A1A", uso: "Detalles" },
  ],
  materialesSugeridos: ["cabecera madera", "velador negro", "alfombra lana"],
  muestrasMateriales: [
    {
      nombre: "Roble",
      categoria: "madera",
      uso: "Piso",
      descripcion: "Mate",
    },
    {
      nombre: "Lino",
      categoria: "textil",
      uso: "Cortinas",
      descripcion: "Crudo",
    },
    {
      nombre: "Caliza",
      categoria: "piedra",
      uso: "Mesada",
      descripcion: "Clara",
    },
  ],
  tipsConsejos: ["tip1", "tip2", "tip3"],
  fasesProyecto: [
    { fase: "Inmediato", acciones: "Luz" },
    { fase: "Segundo mes", acciones: "Textiles" },
    { fase: "Consolidacion", acciones: "Consulta" },
  ],
};

const ANSWER_FIELDS = [
  "espacio",
  "sensacion",
  "habitos",
  "iluminacion",
  "prioridad",
  "estetica",
];

let clock = 1_700_000_000_000;
const calls = [];

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function endpointOf(url) {
  const parsed = new URL(url);
  parsed.search = "";
  return parsed.toString();
}

function classify(url) {
  const parsed = new URL(url);
  if (parsed.pathname === IMAGE_MODEL_PATH) return "image";
  if (parsed.pathname === TEXT_MODEL_PATH) return "text";
  if (parsed.origin === MERCADO_LIBRE_ORIGIN) return "mercadolibre";
  return "other";
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function installFetchMock() {
  globalThis.fetch = async (url, init) => {
    const href = String(url);
    calls.push({
      url: href,
      endpoint: endpointOf(href),
      kind: classify(href),
      body: typeof init?.body === "string" ? init.body : "",
      key: new URL(href).searchParams.get("key"),
    });

    if (classify(href) === "image") {
      return jsonResponse({
        candidates: [
          {
            content: {
              parts: [{ inlineData: { mimeType: "image/png", data: "YQ==" } }],
            },
          },
        ],
      });
    }

    if (classify(href) === "text") {
      return jsonResponse({
        candidates: [{ content: { parts: [{ text: JSON.stringify(REPORT) }] } }],
      });
    }

    if (classify(href) === "mercadolibre") {
      return jsonResponse({
        results: [
          {
            title: "Pieza de prueba",
            price: 10,
            permalink: "https://articulo.mercadolibre.com.ar/pieza-de-prueba",
            thumbnail: "https://http2.mlstatic.com/D_NQ_NP_1-I.jpg",
          },
        ],
      });
    }

    throw new Error(`unexpected upstream ${endpointOf(href)}`);
  };
}

before(() => {
  clock = 1_700_000_000_000;
  Date.now = () => clock;
  process.env.GEMINI_API_KEY = PLACEHOLDER_GEMINI_KEY;
  installFetchMock();
});

beforeEach(() => {
  calls.length = 0;
});

function takeCalls() {
  return calls.splice(0, calls.length);
}

function baseAnswers(overrides = {}) {
  return {
    espacio: "Dormitorio",
    sensacion: "Calma",
    habitos: "Leer",
    iluminacion: "Norte",
    prioridad: "Cama",
    estetica: "Lino",
    ...overrides,
  };
}

function requestFor(rawBody, headers, stream = false) {
  const init = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...headers,
    },
  };

  if (stream) {
    const bytes = Buffer.from(rawBody, "utf8");
    init.body = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes);
        controller.close();
      },
    });
    init.duplex = "half";
  } else {
    init.body = rawBody;
  }

  return new Request("http://studio.local/api/generate-report", init);
}

async function post(payload, { ip, rawBody, stream = false, headers = {} } = {}) {
  const body = rawBody ?? JSON.stringify(payload);
  const requestHeaders = { ...headers };
  if (ip) requestHeaders["x-forwarded-for"] = ip;
  if (!stream && requestHeaders["content-length"] === undefined) {
    requestHeaders["content-length"] = String(Buffer.byteLength(body));
  }
  const response = await POST(requestFor(body, requestHeaders, stream));
  let parsed = null;
  const text = await response.text();
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  return { status: response.status, body: parsed };
}

function assertNoUpstreams(label) {
  const seen = takeCalls();
  assert.equal(
    seen.length,
    0,
    `${label} must not call Gemini or Mercado Libre, saw ${seen
      .map((call) => call.endpoint)
      .join(", ")}`
  );
}

function assertRejection(result, status, label) {
  assert.equal(result.status, status, label);
  assert.equal(typeof result.body?.error, "string", `${label} JSON error`);
  assert.equal(result.body?.report, undefined, `${label} must not return a report`);
  assertNoUpstreams(label);
}

function assertSpendsTextAndSearch(seen, label) {
  const text = seen.filter((call) => call.kind === "text");
  const image = seen.filter((call) => call.kind === "image");
  const market = seen.filter((call) => call.kind === "mercadolibre");
  const other = seen.filter((call) => call.kind === "other");

  assert.equal(other.length, 0, `${label} unexpected upstream`);
  assert.equal(text.length, 1, `${label} text model calls`);
  assert.equal(market.length, 3, `${label} Mercado Libre calls`);
  assert.ok(
    seen.findIndex((call) => call.kind === "text") <
      seen.findIndex((call) => call.kind === "mercadolibre"),
    `${label} must call the text model before Mercado Libre`
  );
  assert.ok(
    market.every((call) => call.endpoint.startsWith(`${MERCADO_LIBRE_ORIGIN}/sites/MLA/search`)),
    `${label} search endpoint`
  );

  const queries = market.map((call) => new URL(call.url).searchParams.get("q"));
  assert.deepEqual(queries, REPORT.materialesSugeridos, `${label} search queries`);
  for (const call of market) {
    assert.equal(new URL(call.url).searchParams.get("limit"), "3");
  }

  assert.equal(text[0].key, PLACEHOLDER_GEMINI_KEY, `${label} uses the server Gemini key`);
  assert.equal(text[0].endpoint, `https://generativelanguage.googleapis.com${TEXT_MODEL_PATH}`);

  return { text: text[0], image, market };
}

test("a normal anonymous brief spends one text call and three searches", async () => {
  const marker = "marker-habitos-lectura";
  const result = await post(
    { answers: baseAnswers({ habitos: marker }) },
    { ip: "198.51.100.10" }
  );

  assert.equal(result.status, 200);
  assert.equal(result.body?.report?.tituloPerfil, REPORT.tituloPerfil);
  const seen = takeCalls();
  const { text, image } = assertSpendsTextAndSearch(seen, "brief without photo");
  assert.equal(image.length, 0);
  const prompt = JSON.parse(text.body).contents[0].parts[0].text;
  assert.ok(prompt.includes(marker), "quiz text must reach the text model");
  assert.equal(JSON.parse(text.body).generationConfig.responseMimeType, "application/json");
});

test("a photo on a single room also spends the image model", async () => {
  const photo = "data:image/png;base64,QUJDRA==";
  const result = await post(
    {
      answers: baseAnswers(),
      photoBase64: photo,
      photoMime: "image/png",
    },
    { ip: "198.51.100.11" }
  );

  assert.equal(result.status, 200);
  const seen = takeCalls();
  const { image } = assertSpendsTextAndSearch(seen, "brief with photo");
  assert.equal(image.length, 1);
  assert.equal(
    image[0].endpoint,
    `https://generativelanguage.googleapis.com${IMAGE_MODEL_PATH}`
  );
  assert.equal(image[0].key, PLACEHOLDER_GEMINI_KEY);
  const payload = JSON.parse(image[0].body);
  const inline = payload.contents[0].parts.find((part) => part.inlineData);
  assert.equal(inline.inlineData.mimeType, "image/png");
  assert.equal(inline.inlineData.data, "QUJDRA==");
  assert.ok(
    seen.findIndex((call) => call.kind === "mercadolibre") <
      seen.findIndex((call) => call.kind === "image"),
    "image model runs after Mercado Libre lookups"
  );
});

test("a whole-house brief does not call the image model", async () => {
  const result = await post(
    {
      answers: baseAnswers({ espacio: "Casa completa" }),
      photoBase64: "QUJDRA==",
      photoMime: "image/jpeg",
    },
    { ip: "198.51.100.12" }
  );

  assert.equal(result.status, 200);
  const seen = takeCalls();
  const { image } = assertSpendsTextAndSearch(seen, "casa completa");
  assert.equal(image.length, 0);
});

test("incomplete answers are refused before any upstream call", async () => {
  const result = await post(
    { answers: baseAnswers({ estetica: "" }) },
    { ip: "198.51.100.13" }
  );
  assertRejection(result, 400, "incomplete answers");
});

test("each oversized brief field is refused before any upstream call", async () => {
  for (const field of ANSWER_FIELDS) {
    const result = await post(
      { answers: baseAnswers({ [field]: "x".repeat(MAX_ANSWER_CHARS + 1) }) },
      { ip: `198.51.100.2${ANSWER_FIELDS.indexOf(field)}` }
    );
    assertRejection(result, 400, `oversized ${field}`);
  }
});

test("brief fields at the character cap still generate a report", async () => {
  for (const field of ANSWER_FIELDS) {
    const value =
      field === "espacio" ? "Dormitorio" : "y".repeat(MAX_ANSWER_CHARS);
    const result = await post(
      { answers: baseAnswers({ [field]: value }) },
      { ip: `198.51.100.3${ANSWER_FIELDS.indexOf(field)}` }
    );
    assert.equal(result.status, 200, `accepted ${field} at cap`);
    const seen = takeCalls();
    assertSpendsTextAndSearch(seen, `accepted ${field}`);
  }
});

test("a photo over the character cap is refused before any upstream call", async () => {
  const photo = "A".repeat(MAX_PHOTO_CHARS + 1);
  const result = await post(
    {
      answers: baseAnswers(),
      photoBase64: photo,
      photoMime: "image/jpeg",
    },
    { ip: "198.51.100.40" }
  );
  assertRejection(result, 413, "oversized photo");
});

test("a photo at the character cap still reaches the image model", async () => {
  const photo = "B".repeat(MAX_PHOTO_CHARS);
  const result = await post(
    {
      answers: baseAnswers(),
      photoBase64: photo,
      photoMime: "image/jpeg",
    },
    { ip: "198.51.100.41" }
  );
  assert.equal(result.status, 200);
  const seen = takeCalls();
  const { image } = assertSpendsTextAndSearch(seen, "photo at cap");
  assert.equal(image.length, 1);
  const inline = JSON.parse(image[0].body).contents[0].parts.find(
    (part) => part.inlineData
  );
  assert.equal(inline.inlineData.data.length, photo.length);
  assert.equal(sha256(inline.inlineData.data), sha256(photo));
});

function bodyWithPadding(answers, targetBytes) {
  const skeleton = JSON.stringify({
    answers,
    photoMime: "image/jpeg",
    padding: "",
  });
  const size = Buffer.byteLength(skeleton);
  assert.ok(targetBytes >= size, "target smaller than skeleton");
  const padding = "a".repeat(targetBytes - size);
  const raw = skeleton.replace('"padding":""', `"padding":"${padding}"`);
  assert.equal(Buffer.byteLength(raw), targetBytes);
  return raw;
}

test("a JSON body over the byte cap is refused before any upstream call", async () => {
  const raw = bodyWithPadding(baseAnswers(), MAX_BODY_BYTES + 1);
  const sent = requestFor(raw, {
    "content-length": String(Buffer.byteLength(raw)),
  });
  assert.equal(sent.headers.get("content-length"), String(Buffer.byteLength(raw)));
  const result = await post(null, { ip: "198.51.100.42", rawBody: raw });
  assertRejection(result, 413, "oversized buffered body");
});

test("a body larger than the cap is refused when Content-Length understates it", async () => {
  const raw = bodyWithPadding(baseAnswers(), MAX_BODY_BYTES + 1);
  const result = await post(null, {
    ip: "198.51.100.45",
    rawBody: raw,
    headers: { "content-length": "128" },
  });
  assertRejection(result, 413, "understated Content-Length");
});

test("a streamed body over the cap without Content-Length is refused before any upstream call", async () => {
  const raw = bodyWithPadding(baseAnswers(), MAX_BODY_BYTES + 1);
  const probe = requestFor(raw, {}, true);
  assert.equal(probe.headers.get("content-length"), null);
  const result = await post(null, {
    ip: "198.51.100.43",
    rawBody: raw,
    stream: true,
  });
  assertRejection(result, 413, "oversized streamed body");
});

test("a JSON body at the byte cap still generates a report", async () => {
  const raw = bodyWithPadding(baseAnswers(), MAX_BODY_BYTES);
  const result = await post(null, { ip: "198.51.100.44", rawBody: raw });
  assert.equal(result.status, 200);
  const seen = takeCalls();
  assertSpendsTextAndSearch(seen, "body at cap");
});

test("six parallel requests from one client produce at most five upstream briefs", async () => {
  const ip = "198.51.100.60";
  const tokens = Array.from({ length: MAX_REQUESTS + 1 }, (_, index) => {
    return `burst-${index}-${"t".repeat(8)}`;
  });

  const results = await Promise.all(
    tokens.map((token) =>
      post({ answers: baseAnswers({ habitos: token }) }, { ip })
    )
  );
  const seen = takeCalls();
  const textBodies = seen
    .filter((call) => call.kind === "text")
    .map((call) => call.body);

  assert.ok(textBodies.length <= MAX_REQUESTS, "parallel text calls");
  assert.ok(
    results.some((result) => result.status === 429),
    "one parallel request is rate limited"
  );

  for (const [index, result] of results.entries()) {
    if (result.status === 429) {
      assert.equal(typeof result.body?.error, "string");
      assert.equal(
        textBodies.some((body) => body.includes(tokens[index])),
        false,
        "rate limited request must not reach the text model"
      );
    } else {
      assert.equal(result.status, 200);
    }
  }

  const limited = results.filter((result) => result.status === 429).length;
  assert.equal(textBodies.length, results.length - limited);
});

test("the sixth request in a window is refused and a later window is allowed", async () => {
  const ip = "203.0.113.10";
  for (let index = 0; index < MAX_REQUESTS; index += 1) {
    const result = await post(
      { answers: baseAnswers({ habitos: `seq-${index}` }) },
      { ip }
    );
    assert.equal(result.status, 200, `request ${index + 1}`);
    assertSpendsTextAndSearch(takeCalls(), `request ${index + 1}`);
  }

  const blocked = await post(
    { answers: baseAnswers({ habitos: "seq-blocked" }) },
    { ip }
  );
  assertRejection(blocked, 429, "sixth request");

  const other = await post(
    { answers: baseAnswers({ habitos: "other-client" }) },
    { ip: "203.0.113.11" }
  );
  assert.equal(other.status, 200);
  assertSpendsTextAndSearch(takeCalls(), "other client");

  const spoofed = await post(
    { answers: baseAnswers({ habitos: "spoofed-hop" }) },
    { ip: `${ip}, 203.0.113.99` }
  );
  assertRejection(spoofed, 429, "same client with an extra forwarded hop");

  clock += WINDOW_MS;
  const again = await post(
    { answers: baseAnswers({ habitos: "next-window" }) },
    { ip }
  );
  assert.equal(again.status, 200);
  assertSpendsTextAndSearch(takeCalls(), "next window");
});

test("requests with no client address share one bucket", async () => {
  for (let index = 0; index < MAX_REQUESTS; index += 1) {
    const result = await post(
      { answers: baseAnswers({ habitos: `anon-${index}` }) },
      {}
    );
    assert.equal(result.status, 200, `anonymous ${index + 1}`);
    takeCalls();
  }

  const blocked = await post(
    { answers: baseAnswers({ habitos: "anon-blocked" }) },
    {}
  );
  assertRejection(blocked, 429, "anonymous bucket");
});

test("a missing Gemini key fails before any upstream call", async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const result = await post(
      { answers: baseAnswers() },
      { ip: "203.0.113.70" }
    );
    assert.equal(result.status, 503);
    assertNoUpstreams("missing Gemini key");
  } finally {
    process.env.GEMINI_API_KEY = previous;
  }
});
