"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function SectionReveal({ children, className = "", delay = 0 }: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeader({ eyebrow, title, description }: SectionHeaderProps) {
  return (
    <div className="mb-12 max-w-2xl">
      <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        {eyebrow}
      </div>
      <h2 className="font-editorial bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-3.5 text-base leading-relaxed text-zinc-400 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}

interface EditorialCardFrameProps {
  title: string;
  description?: string;
  containerStyle?: React.CSSProperties;
  headingColor?: string;
  showDivider?: boolean;
  dividerColor?: string;
  showCornerGlows?: boolean;
  children: ReactNode;
}

/**
 * Shared dark matte container card with subtle corner metallic sheens,
 * editorial silver-gradient centered heading, and white underline bar.
 */
export function EditorialCardFrame({
  title,
  description,
  containerStyle,
  headingColor,
  showDivider = true,
  dividerColor,
  showCornerGlows = true,
  children,
}: EditorialCardFrameProps) {
  return (
    <div
      style={containerStyle}
      className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0e0e11] px-6 py-11 shadow-[0_24px_70px_rgba(0,0,0,0.22)] sm:px-10 sm:py-14 lg:px-14 lg:py-16"
    >
      {showCornerGlows && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -left-24 -top-28 h-72 w-80 rotate-[-24deg] rounded-[100%] bg-gradient-to-b from-white/[0.09] via-white/[0.025] to-transparent blur-2xl" />
          <div className="absolute -left-32 -top-36 h-80 w-96 rounded-[100%] border border-white/[0.05] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.06)_0%,transparent_70%)]" />
          <div className="absolute -bottom-28 -right-24 h-72 w-80 rotate-[-24deg] rounded-[100%] bg-gradient-to-t from-white/[0.08] via-white/[0.02] to-transparent blur-2xl" />
          <div className="absolute -bottom-36 -right-32 h-80 w-96 rounded-[100%] border border-white/[0.04] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]" />
        </div>
      )}

      <div className="relative z-10">
        <div className="text-center">
          <h2
            style={
              headingColor
                ? { color: headingColor, WebkitTextFillColor: headingColor, backgroundImage: "none" }
                : undefined
            }
            className="font-editorial bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl lg:text-[2.75rem]"
          >
            {title}
          </h2>
          {showDivider && (
            <div
              style={dividerColor ? { backgroundColor: dividerColor } : undefined}
              className="mx-auto mt-3.5 h-[2px] w-11 rounded-full bg-white/95"
            />
          )}
          {description && (
            <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-relaxed text-zinc-300 sm:text-base">
              {description}
            </p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
