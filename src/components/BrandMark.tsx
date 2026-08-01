import Image from "next/image";
import Link from "next/link";

type BrandMarkProps = {
  href?: string;
  tone?: "light" | "dark";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
};

const sizes = {
  sm: { logo: 64, text: "text-base", gap: "gap-3" },
  md: { logo: 80, text: "text-lg", gap: "gap-3.5" },
  lg: { logo: 104, text: "text-xl", gap: "gap-4" },
  xl: { logo: 128, text: "text-2xl", gap: "gap-4" },
};

export default function BrandMark({
  href = "/",
  tone = "dark",
  showWordmark = true,
  size = "md",
}: BrandMarkProps) {
  const dims = sizes[size];
  const textColor = tone === "light" ? "text-white" : "text-[var(--ink)]";
  const mutedColor = tone === "light" ? "text-white/75" : "text-[var(--secondary)]";

  const content = (
    <span className={`inline-flex items-center ${dims.gap} ${textColor}`}>
      <span
        className="relative shrink-0 overflow-hidden bg-[#1a1a1a] shadow-sm ring-1 ring-black/10"
        style={{
          width: dims.logo,
          height: dims.logo,
          borderRadius: "9999px",
        }}
      >
        <Image
          src="/brand/logo-gm.jpeg"
          alt="Gastardelli Merino Arq"
          fill
          className="object-cover object-center scale-110"
          sizes={`${dims.logo}px`}
          priority
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span className={`font-display ${dims.text} tracking-[-0.02em]`}>
            Gastardelli Merino
          </span>
          <span className={`label-caps ${mutedColor}`}>Arq & Diseño</span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="transition hover:opacity-80">
      {content}
    </Link>
  );
}
