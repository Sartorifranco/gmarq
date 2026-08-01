import BrandMark from "@/components/BrandMark";
import AtmosphereShell from "@/components/AtmosphereShell";
import QuizForm from "@/components/QuizForm";

export const metadata = {
  title: "Brief Espacio Ideal | Gastardelli Merino Arq",
  description:
    "Completá el brief de interiores y recibí un informe curado por Gastardelli Merino Arq.",
};

export default function QuizPage() {
  return (
    <AtmosphereShell>
      <header className="border-b border-[var(--line)]/80 bg-[rgba(250,249,245,0.72)] backdrop-blur-[20px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <BrandMark size="md" />
          <span className="label-caps">Brief</span>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-2 sm:px-4">
        <QuizForm />
      </div>
    </AtmosphereShell>
  );
}
