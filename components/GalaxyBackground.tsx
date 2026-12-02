"use client";

import type { CSSProperties } from "react";

interface StarDot {
  id: number;
  top: string;
  left: string;
  size: number;
  opacity: number;
}

const STAR_FIELD: StarDot[] = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  top: `${((i * 37 + 13) % 96) + 2}%`,
  left: `${((i * 53 + 29) % 94) + 3}%`,
  size: i % 6 === 0 ? 2.5 : 1.5,
  opacity: i % 4 === 0 ? 0.45 : 0.22,
}));

export function GalaxyBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080808]"
    >
      {/* Subtle Monochrome Silver Ambient Radial Depth */}
      <div
        className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full opacity-10 blur-[140px]"
        style={{
          background: "radial-gradient(circle, #ffffff 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -right-32 top-[30%] h-[500px] w-[500px] rounded-full opacity-[0.07] blur-[150px]"
        style={{
          background: "radial-gradient(circle, #e4e4e7 0%, transparent 72%)",
        }}
      />

      {/* Subtle Monochrome Starfield Dots */}
      {STAR_FIELD.map((star) => (
        <span
          key={star.id}
          className="absolute rounded-full bg-white"
          style={
            {
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
