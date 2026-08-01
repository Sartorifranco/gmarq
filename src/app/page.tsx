"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import BrandMark from "@/components/BrandMark";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)]/80 bg-[rgba(250,249,245,0.88)] backdrop-blur-[20px]">
        <div className="mx-auto flex max-w-container items-center justify-between px-5 py-5 sm:px-8">
          <BrandMark size="lg" />
          <Link href="/quiz" className="btn-ghost !px-4 !py-2 text-xs">
            Iniciar brief
          </Link>
        </div>
      </header>

      <section className="relative min-h-[90vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2200&q=85"
            alt="Interior arquitectónico curado"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,13,13,0.72)_0%,rgba(12,13,13,0.45)_55%,rgba(12,13,13,0.22)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,13,13,0.35)_0%,rgba(12,13,13,0.2)_40%,rgba(250,249,245,0.55)_78%,#faf9f5_100%)]" />
        </div>

        {/* Banda full-width armoniosa (no recuadro flotante) */}
        <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[rgba(12,13,13,0.62)] backdrop-blur-[16px]">
          <div className="mx-auto flex min-h-[48vh] max-w-container flex-col justify-end px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[42vh] lg:py-20">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="text-xs font-semibold tracking-[0.16em] text-[#d5dece] uppercase"
            >
              The Curated Space · Gastardelli Merino
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="mt-4 max-w-4xl font-display text-[2.75rem] leading-[1.05] tracking-[-0.02em] text-white sm:text-6xl lg:text-[4.25rem]"
            >
              Arquitectura de interiores
              <span className="block text-white/90">con mirada editorial</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26 }}
              className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
            >
              <p className="max-w-xl text-base leading-relaxed text-[#f0f0ea] sm:text-lg">
                Un brief breve sobre cómo vivís — y un informe con concepto,
                paleta y materiales de calidad para tu espacio ideal.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/quiz"
                  className="inline-flex items-center justify-center gap-2 bg-[#faf9f5] px-7 py-3.5 text-sm font-semibold text-[#141516] transition duration-200 hover:scale-[1.02] hover:bg-white"
                  style={{ borderRadius: "0.25rem" }}
                >
                  Comenzar Espacio Ideal
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-sm font-medium text-[#dcdcd4]">
                  6 pasos · brief dinámico · sin cargar fotos
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-container gap-10 px-5 py-20 sm:grid-cols-3 sm:px-8">
        {[
          {
            title: "Brief real",
            body: "Hábitos, luz y prioridad de intervención — como en un estudio de arquitectura.",
          },
          {
            title: "Criterio curado",
            body: "Cada sesión cambia. El sistema se adapta al espacio que elegís.",
          },
          {
            title: "Materiales de autor",
            body: "Referencias visuales de calidad editorial + links para comprar en Mercado Libre.",
          },
        ].map((item, i) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.08 }}
            className="border-t border-[var(--line)] pt-6"
          >
            <p className="label-caps">0{i + 1}</p>
            <h2 className="mt-3 font-display text-2xl text-[var(--ink)]">
              {item.title}
            </h2>
            <p className="mt-3 text-[var(--muted)] leading-relaxed">{item.body}</p>
          </motion.article>
        ))}
      </section>
    </main>
  );
}
