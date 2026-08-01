"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  BookOpen,
  Camera,
  CloudMoon,
  Contrast,
  CookingPot,
  Factory,
  Flame,
  Home,
  ImagePlus,
  Laptop,
  Layers,
  Leaf,
  Lightbulb,
  Loader2,
  Minus,
  Moon,
  Palette,
  PawPrint,
  Sofa,
  Sparkles,
  Sun,
  Target,
  Trees,
  Users,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";
import { createQuizSession, getQuizSteps } from "@/lib/quiz-data";
import { allowsSpacePhoto } from "@/lib/reference-images";
import { saveReport } from "@/lib/report-storage";
import type { QuizAnswers } from "@/types/report";

const ICONS: Record<string, LucideIcon> = {
  Sofa,
  BedDouble,
  CookingPot,
  Home,
  Flame,
  Target,
  Users,
  Sparkles,
  PawPrint,
  Laptop,
  UtensilsCrossed,
  Leaf,
  Sun,
  CloudMoon,
  Lightbulb,
  Trees,
  Factory,
  Minus,
  Contrast,
  Moon,
  BookOpen,
  Bath,
  Layers,
  Palette,
};

const emptyAnswers: QuizAnswers = {
  espacio: "",
  sensacion: "",
  habitos: "",
  iluminacion: "",
  prioridad: "",
  estetica: "",
};

async function compressImage(file: File): Promise<{ dataUrl: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1024;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la imagen.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  const mime = "image/jpeg";
  // Calidad moderada: cabe en sessionStorage junto con la propuesta
  const dataUrl = canvas.toDataURL(mime, 0.72);
  return { dataUrl, mime };
}

export default function QuizForm() {
  const router = useRouter();
  const [session] = useState(() => createQuizSession());
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(emptyAnswers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPhotoStep, setShowPhotoStep] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState("image/jpeg");

  const steps = useMemo(
    () => getQuizSteps(answers.espacio, session),
    [answers.espacio, session]
  );
  const step = steps[stepIndex];
  const selected = answers[step.id];
  const totalSteps = steps.length + (allowsSpacePhoto(answers.espacio) ? 1 : 0);
  const currentStepNumber = showPhotoStep ? steps.length + 1 : stepIndex + 1;
  const progress = (currentStepNumber / totalSteps) * 100;
  const isLastQuiz = stepIndex === steps.length - 1;
  const canPhoto = allowsSpacePhoto(answers.espacio);

  function selectOption(label: string) {
    setAnswers((prev) => {
      const next = { ...prev, [step.id]: label };
      if (step.id === "espacio" && label !== prev.espacio) {
        next.sensacion = "";
        next.habitos = "";
        next.iluminacion = "";
        next.prioridad = "";
        next.estetica = "";
        setPhotoPreview(null);
        setShowPhotoStep(false);
      }
      return next;
    });
    setError(null);
  }

  function goBack() {
    if (showPhotoStep) {
      setShowPhotoStep(false);
      return;
    }
    if (stepIndex === 0) {
      router.push("/");
      return;
    }
    setStepIndex((i) => i - 1);
  }

  async function submitReport() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          photoBase64: photoPreview,
          photoMime,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No pudimos generar tu informe.");
      saveReport(data);
      router.push("/report");
    } catch (err) {
      const raw =
        err instanceof Error
          ? err.message
          : "Hubo un problema al generar el informe.";
      setError(
        raw.toLowerCase().includes("not found") || raw.includes("404")
          ? "No pudimos conectar con el modelo de IA. Probá de nuevo en unos segundos."
          : raw
      );
      setLoading(false);
    }
  }

  async function goNext() {
    if (showPhotoStep) {
      await submitReport();
      return;
    }

    if (!selected) {
      setError("Elegí una opción para continuar.");
      return;
    }

    if (!isLastQuiz) {
      setStepIndex((i) => i + 1);
      return;
    }

    if (canPhoto) {
      setShowPhotoStep(true);
      setError(null);
      return;
    }

    await submitReport();
  }

  async function onPhotoSelected(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Subí una imagen (JPG o PNG).");
      return;
    }
    try {
      const { dataUrl, mime } = await compressImage(file);
      setPhotoPreview(dataUrl);
      setPhotoMime(mime);
      setError(null);
    } catch {
      setError("No se pudo leer la foto. Probá con otra imagen.");
    }
  }

  return (
    <div className="mx-auto flex min-h-[85vh] w-full max-w-6xl flex-col justify-center gap-10 px-5 py-12 sm:gap-12 sm:px-8 sm:py-16">
      <div className="w-full">
        <div className="mb-4 flex items-center justify-between">
          <span className="label-caps">Espacio Ideal</span>
          <span className="text-xs font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
            {showPhotoStep ? "07 · Foto" : step.phase} · {currentStepNumber}/
            {totalSteps}
          </span>
        </div>
        <div className="h-px overflow-hidden bg-[var(--line)]">
          <motion.div
            className="h-full bg-[var(--primary)]"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {showPhotoStep ? (
          <motion.div
            key="photo-step"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="flex w-full flex-col gap-8"
          >
            <div className="flex flex-col gap-4">
              <h1 className="font-display text-3xl leading-[1.15] text-[var(--ink)] sm:text-5xl">
                ¿Tenés una foto de {answers.espacio.toLowerCase()}?
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                Opcional. Si subís una foto del ambiente a remodelar, generamos una
                propuesta visual editada (no es un render 3D pesado): tu espacio con el
                diseño del brief.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <label className="flex min-h-[240px] cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-[var(--outline)] bg-white/80 px-6 py-10 text-center transition hover:border-[var(--primary)] hover:bg-white">
                <Camera className="h-8 w-8 text-[var(--sage)]" strokeWidth={1.5} />
                <span className="font-display text-xl text-[var(--ink)]">
                  Subir foto del espacio
                </span>
                <span className="text-sm text-[var(--muted)]">
                  JPG o PNG · se comprime automáticamente
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onPhotoSelected(e.target.files?.[0] || null)}
                />
              </label>

              <div className="relative min-h-[240px] overflow-hidden border border-[var(--line)] bg-[var(--surface-low)]">
                {photoPreview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoPreview}
                      alt="Foto del espacio"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoPreview(null)}
                      className="absolute right-3 top-3 bg-white/95 p-2 text-[var(--ink)]"
                      aria-label="Quitar foto"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 px-6 text-center text-[var(--muted)]">
                    <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
                    <p className="text-sm">Vista previa de tu foto</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`${step.id}-${answers.espacio}-${session.seed}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex w-full flex-col gap-8"
          >
            <div className="flex flex-col gap-4">
              <h1 className="font-display text-3xl leading-[1.15] tracking-[-0.02em] text-[var(--ink)] sm:text-5xl">
                {step.title}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                {step.subtitle}
              </p>
            </div>

            <div
              className={`grid gap-3 sm:gap-4 ${
                step.options.length > 4 ? "sm:grid-cols-3" : "sm:grid-cols-2"
              }`}
            >
              {step.options.map((option) => {
                const Icon = ICONS[option.icon] ?? Sparkles;
                const active = selected === option.label;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => selectOption(option.label)}
                    className={`group relative flex min-h-[120px] flex-col items-start gap-3 border px-5 py-5 text-left transition duration-200 ${
                      active
                        ? "border-[var(--primary)] bg-[var(--sage-soft)] shadow-lift"
                        : "editorial-card hover:border-[var(--outline)]"
                    }`}
                    style={{ borderRadius: "0.25rem" }}
                  >
                    <div className="flex w-full items-start gap-4">
                      <span
                        className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center transition-colors ${
                          active
                            ? "bg-[var(--primary)] text-white"
                            : "bg-[var(--surface-low)] text-[var(--ink)] group-hover:bg-[var(--surface-container)]"
                        }`}
                        style={{ borderRadius: "0.25rem" }}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-base font-medium text-[var(--ink)]">
                          {option.label}
                        </span>
                        <span className="mt-1.5 block text-sm leading-relaxed text-[var(--muted)]">
                          {option.description}
                        </span>
                      </span>
                    </div>
                    {option.swatches && (
                      <span className="mt-1 flex gap-1.5 pl-16">
                        {option.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 border border-[var(--line)]"
                            style={{
                              backgroundColor: hex,
                              borderRadius: "0.125rem",
                            }}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-xl border border-[var(--error-soft)] bg-[var(--error-soft)]/60 px-3 py-2 text-center text-xs leading-relaxed text-[var(--error)]"
        >
          {error}
        </motion.p>
      )}

      <div className="flex w-full items-center justify-between gap-4">
        <button
          type="button"
          onClick={goBack}
          disabled={loading}
          className="inline-flex items-center gap-2 px-2 py-2.5 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--ink)] disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Atrás
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={loading || (!showPhotoStep && !selected)}
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              {photoPreview
                ? "Generando propuesta visual..."
                : "Componiendo tu brief..."}
            </>
          ) : showPhotoStep ? (
            <>
              {photoPreview ? "Generar con mi foto" : "Continuar sin foto"}
              <Sparkles className="h-4 w-4" strokeWidth={1.5} />
            </>
          ) : isLastQuiz ? (
            <>
              {canPhoto ? "Continuar" : "Ver mi espacio ideal"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </>
          ) : (
            <>
              Continuar
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
