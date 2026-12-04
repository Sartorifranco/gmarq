/**
 * Spec for the self-hosted image optimizer denial of service.
 *
 * These tests fail while Next.js 14.2.35 is installed and remotePatterns
 * allow arbitrary URLs on the configured hosts. They pass when optimization
 * is turned off, when an attacker can no longer supply those URLs, or when
 * the running optimizer enforces the remote-body cap and the disk-cache cap
 * added in the later Next.js image optimizer.
 *
 * The tests call the same functions the production server calls after it
 * accepts GET /_next/image. The local HTTP server stands in only for the
 * allowlisted origin: Next.js still performs the allowlist check and the
 * body read.
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const { default: loadConfig } = require("next/dist/server/config");
const { PHASE_PRODUCTION_SERVER } = require("next/dist/shared/lib/constants");
const {
  ImageOptimizerCache,
  fetchExternalImage,
  ImageError,
} = require("next/dist/server/image-optimizer");

/**
 * Default maximumResponseBody in next@15.5.14 imageConfigDefault.
 * A body larger than this must not be buffered by the optimizer.
 */
const PATCHED_MAXIMUM_RESPONSE_BODY = 50_000_000;
const OVERSHOOT = 8 * 1024 * 1024;
// The patched reader checks the total after each chunk, so one chunk may
// cross the cap before the read stops.
const READ_SLACK = 256 * 1024;

const PROBE_URLS = [
  "https://http2.mlstatic.com/cursor-vuln-probe/a.jpg",
  "https://images.unsplash.com/cursor-vuln-probe/a.jpg",
  "https://image.pollinations.ai/cursor-vuln-probe/a.jpg",
  "https://loremflickr.com/cursor-vuln-probe/a.jpg",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2200&q=85&cursor_probe=1",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2200&q=85&cursor_probe=2",
];

function optimizerDisabled(nextConfig) {
  const images = nextConfig.images || {};
  return images.unoptimized === true || (images.loader && images.loader !== "default");
}

function validate(nextConfig, url, { w = "640", q = "75" } = {}) {
  return ImageOptimizerCache.validateParams(
    { headers: { accept: "image/webp" } },
    { url, w, q },
    nextConfig,
    false
  );
}

function acceptedProbes(nextConfig) {
  return PROBE_URLS.filter((url) => !("errorMessage" in validate(nextConfig, url)));
}

/**
 * fetchExternalImage calls global fetch. Redirect only hostnames the app
 * already allowlisted so the test does not contact those CDNs. The Next.js
 * function still receives the allowlisted href and reads the body.
 */
function redirectAllowlistedHosts(port, hostnames) {
  const original = globalThis.fetch;
  const seen = { bytesRead: 0 };
  globalThis.fetch = async (input, init) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw);
    if (!hostnames.has(url.hostname)) {
      throw new Error(`test refused a fetch to ${url.hostname}`);
    }
    const local = new URL(url.pathname + url.search, `http://127.0.0.1:${port}/`);
    const response = await original(local, init);
    if (!response.body) return response;
    const reader = response.body.getReader();
    const stream = new ReadableStream({
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        seen.bytesRead += value.byteLength;
        controller.enqueue(value);
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    });
    return new Response(stream, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  };
  return {
    seen,
    restore() {
      globalThis.fetch = original;
    },
  };
}

function startOrigin(payloadSize) {
  const chunk = Buffer.alloc(64 * 1024, 0xff);
  let bytesSent = 0;
  const server = createServer((req, res) => {
    let sent = 0;
    let stopped = false;
    req.on("close", () => {
      stopped = true;
    });
    res.writeHead(200, {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=60",
    });
    const pump = () => {
      while (sent < payloadSize && !stopped) {
        const n = Math.min(chunk.length, payloadSize - sent);
        const ok = res.write(n === chunk.length ? chunk : chunk.subarray(0, n));
        sent += n;
        bytesSent = sent;
        if (!ok) {
          res.once("drain", pump);
          return;
        }
      }
      if (!stopped) res.end();
    };
    pump();
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({
        port: address.port,
        get bytesSent() {
          return bytesSent;
        },
        close: () => server.close(),
      });
    });
  });
}

async function fetchAsServer(href, nextConfig) {
  const configured = nextConfig.images && nextConfig.images.maximumResponseBody;
  const maximumResponseBody =
    typeof configured === "number" ? configured : PATCHED_MAXIMUM_RESPONSE_BODY;
  return fetchExternalImage(href, maximumResponseBody);
}

function directoryBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += directoryBytes(full);
    else if (entry.isFile()) total += fs.statSync(full).size;
  }
  return total;
}

test("attacker remote optimizer URLs cannot exhaust memory", async () => {
  const nextConfig = await loadConfig(PHASE_PRODUCTION_SERVER, projectDir, { silent: true });
  if (optimizerDisabled(nextConfig)) return;

  const outsider = validate(nextConfig, "https://example.com/not-allowlisted.jpg");
  assert.ok(
    "errorMessage" in outsider,
    "a host outside remotePatterns must stay rejected"
  );

  const accepted = acceptedProbes(nextConfig);
  if (accepted.length === 0) return;

  const href = accepted[0];
  const parsed = new URL(href);
  const payloadSize = PATCHED_MAXIMUM_RESPONSE_BODY + OVERSHOOT;
  const origin = await startOrigin(payloadSize);
  const redirect = redirectAllowlistedHosts(origin.port, new Set([parsed.hostname]));
  try {
    let result;
    let error;
    try {
      result = await fetchAsServer(href, nextConfig);
    } catch (err) {
      error = err;
    }

    const buffered = result && result.buffer ? result.buffer.length : 0;
    assert.ok(
      buffered <= PATCHED_MAXIMUM_RESPONSE_BODY,
      `optimizer buffered ${buffered} bytes from ${href}`
    );
    assert.ok(error, "an oversized upstream image must be rejected");
    assert.ok(
      error instanceof ImageError || typeof error.statusCode === "number",
      `unexpected fetch failure: ${error}`
    );
    assert.ok(
      error.statusCode >= 400,
      `oversized upstream must be rejected, got ${error.statusCode}`
    );
    assert.ok(
      redirect.seen.bytesRead <= PATCHED_MAXIMUM_RESPONSE_BODY + READ_SLACK,
      `optimizer read ${redirect.seen.bytesRead} bytes; the read was not stopped at the cap`
    );
    assert.ok(
      redirect.seen.bytesRead < payloadSize,
      "the optimizer read the entire oversized body"
    );
  } finally {
    redirect.restore();
    origin.close();
  }
});

test("optimizer disk cache cannot grow without a bound", async () => {
  const nextConfig = await loadConfig(PHASE_PRODUCTION_SERVER, projectDir, { silent: true });
  if (optimizerDisabled(nextConfig)) return;

  const accepted = acceptedProbes(nextConfig);
  if (accepted.length < 2) return;

  try {
    const diskLru = require("next/dist/server/lib/disk-lru-cache.external");
    if (typeof diskLru.resetDiskLRU === "function") diskLru.resetDiskLRU();
  } catch {
    // Next.js 14.2.35 has no disk LRU. The cache must still stay bounded.
  }

  const fake = { bavail: 4, bsize: 1024 };
  const originalStatfs = fs.promises.statfs;
  fs.promises.statfs = async () => ({ bavail: fake.bavail, bsize: fake.bsize });

  const distDir = fs.mkdtempSync(path.join(os.tmpdir(), "img-cache-"));
  try {
    const configured = nextConfig.images.maximumDiskCacheSize;
    const cap =
      configured === 0
        ? 0
        : typeof configured === "number"
          ? configured
          : Math.floor((fake.bavail * fake.bsize) / 2);

    const cache = new ImageOptimizerCache({ distDir, nextConfig });
    const cacheDir = path.join(distDir, "cache", "images");
    const entrySize =
      cap === 0 ? 1024 : Math.min(1024 * 1024, Math.max(64, Math.floor(cap / 2) + 1));
    let attempted = 0;
    let i = 0;
    while (i < 8 && (cap === 0 ? i < 3 : attempted <= cap)) {
      const buffer = Buffer.alloc(entrySize, i + 1);
      attempted += buffer.length;
      await cache.set(
        `probe-${i}`,
        {
          kind: "IMAGE",
          buffer,
          etag: `etag-${i}`,
          extension: "jpg",
          upstreamEtag: `upstream-${i}`,
        },
        { revalidate: 60, cacheControl: { revalidate: 60 } }
      );
      i += 1;
    }

    const onDisk = directoryBytes(cacheDir);
    assert.ok(
      onDisk <= cap,
      `image cache kept ${onDisk} bytes, which is above the ${cap}-byte cap`
    );
    if (cap === 0) {
      assert.equal(onDisk, 0);
    } else {
      assert.ok(
        onDisk < attempted,
        `image cache retained every entry (${onDisk} of ${attempted} bytes)`
      );
    }
  } finally {
    fs.promises.statfs = originalStatfs;
    fs.rmSync(distDir, { recursive: true, force: true });
  }
});

test("distinct attacker URLs are the cache-key input the server hashes", async () => {
  const nextConfig = await loadConfig(PHASE_PRODUCTION_SERVER, projectDir, { silent: true });
  if (optimizerDisabled(nextConfig)) return;
  const accepted = acceptedProbes(nextConfig);
  if (accepted.length < 2) return;

  const first = validate(nextConfig, accepted[0]);
  const second = validate(nextConfig, accepted[1]);
  assert.equal(first.isAbsolute, true);
  assert.equal(second.isAbsolute, true);
  const low = validate(nextConfig, accepted[0], { q: "1" });
  const high = validate(nextConfig, accepted[0], { q: "100" });
  assert.ok(!("errorMessage" in low), low.errorMessage);
  assert.ok(!("errorMessage" in high), high.errorMessage);
  const keys = new Set([
    ImageOptimizerCache.getCacheKey(first),
    ImageOptimizerCache.getCacheKey(second),
    ImageOptimizerCache.getCacheKey(low),
    ImageOptimizerCache.getCacheKey(high),
  ]);
  assert.ok(keys.size >= 3, "width, quality, and url must not collapse to one cache entry");
});
