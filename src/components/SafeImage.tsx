"use client";

import { useState } from "react";

type SafeImageProps = {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  fallbackLabel?: string;
  accent?: string;
};

/**
 * Usa <img> nativo para evitar fallos de Next/Image con CDNs externos.
 * Cadena: src → fallbackSrc → placeholder editorial.
 */
export default function SafeImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  fallbackSrc,
  fallbackLabel,
  accent = "#e8e8e4",
}: SafeImageProps) {
  const [stage, setStage] = useState<"primary" | "fallback" | "empty">("primary");

  if (stage === "empty" || (!src && !fallbackSrc)) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center"
        style={{
          background: `linear-gradient(145deg, ${accent} 0%, #f4f4f0 55%, #eeeeea 100%)`,
        }}
      >
        <span className="text-xs font-semibold tracking-[0.14em] text-[var(--sage)] uppercase">
          Look de estudio
        </span>
        <span className="font-display text-lg text-[var(--ink)]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const current =
    stage === "primary" ? src || fallbackSrc! : fallbackSrc || src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === "primary" && fallbackSrc && fallbackSrc !== src) {
          setStage("fallback");
        } else {
          setStage("empty");
        }
      }}
    />
  );
}
