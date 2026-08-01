import type { GenerateReportResponse } from "@/types/report";

export const REPORT_STORAGE_KEY = "espacioideal:report";

function stripHeavyImages(
  data: GenerateReportResponse,
  keepProposal: boolean
): GenerateReportResponse {
  return {
    ...data,
    fotoOriginal: null,
    propuestaVisual: keepProposal ? data.propuestaVisual : null,
  };
}

export function saveReport(data: GenerateReportResponse): void {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(data));
    return;
  } catch {
    // Quota: guardar sin foto original (suele ser lo más pesado)
  }

  try {
    sessionStorage.setItem(
      REPORT_STORAGE_KEY,
      JSON.stringify(stripHeavyImages(data, true))
    );
    return;
  } catch {
    // Último recurso: solo el brief textual + muestras
  }

  sessionStorage.setItem(
    REPORT_STORAGE_KEY,
    JSON.stringify(stripHeavyImages(data, false))
  );
}

export function loadReport(): GenerateReportResponse | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = sessionStorage.getItem(REPORT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GenerateReportResponse;
  } catch {
    return null;
  }
}

export function clearReport(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(REPORT_STORAGE_KEY);
}
