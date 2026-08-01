# EspacioIdeal

MVP que recomienda estilo de interiores y materiales a partir de un cuestionario de hábitos. Genera un informe con Gemini 1.5 Flash y busca productos reales en Mercado Libre Argentina.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + Lucide + Framer Motion
- Google Gemini (REST API con `fetch` nativo)
- API pública de Mercado Libre (MLA)

## Setup

```bash
npm install
cp .env.example .env.local
```

Editá `.env.local` y agregá tu `GEMINI_API_KEY` desde [Google AI Studio](https://aistudio.google.com/apikey).

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Flujo

1. `/` — Landing
2. `/quiz` — Cuestionario de 5 pasos
3. `POST /api/generate-report` — Gemini + búsquedas paralelas en Mercado Libre
4. `/report` — Informe con paleta, tips y productos (estado en `sessionStorage`)

## Estructura

```
src/
  app/
    page.tsx
    quiz/page.tsx
    report/page.tsx
    api/generate-report/route.ts
  components/
    QuizForm.tsx
    ReportView.tsx
  lib/
    gemini.ts
    mercadolibre.ts
    quiz-data.ts
    report-storage.ts
  types/
    report.ts
```
