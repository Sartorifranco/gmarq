import type { ReactNode } from "react";

type AtmosphereShellProps = {
  children: ReactNode;
  imageUrl?: string;
};

export default function AtmosphereShell({
  children,
  imageUrl = "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=80",
}: AtmosphereShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--background)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: `url('${imageUrl}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "grayscale(25%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(250,249,245,0.88)_0%,rgba(250,249,245,0.94)_40%,#faf9f5_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1000px_500px_at_10%_-10%,rgba(141,151,135,0.12),transparent_55%)]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
