"use client";

import React from "react";

interface RibbonConfig {
  text: string;
  bg: string;
  textColor: string;
  angle: string;
  direction: "left" | "right";
}

const RIBBONS: RibbonConfig[] = [
  {
    text: "COMPETITIVE GAMING & LAN SQUADS • STRATEGY & REFLEXES •",
    bg: "#c81e2b",
    textColor: "#f7f0d8",
    angle: "-2.2deg",
    direction: "left",
  },
  {
    text: "SVNIT TECH EXPLORER • SEM 2 B.TECH • LATE NIGHT CODE RUNS •",
    bg: "#1d5fd6",
    textColor: "#f7f0d8",
    angle: "1.9deg",
    direction: "right",
  },
  {
    text: "MOTION & UI TINKERER • BEZIER CURVES • SOUND & BEAT SYNC •",
    bg: "#b87408",
    textColor: "#f7f0d8",
    angle: "-1.5deg",
    direction: "left",
  },
  {
    text: "HACKATHON ROOKIE • LEARNING IN PUBLIC • ALWAYS LEVELING UP •",
    bg: "#099250",
    textColor: "#f7f0d8",
    angle: "2.3deg",
    direction: "right",
  },
];

export const ExtracurricularsSection: React.FC = () => {
  return (
    <section
      id="clubs"
      className="relative overflow-hidden bg-[#22200d] py-28 border-y border-white/10"
    >
      <div className="mx-auto max-w-5xl px-4 text-center mb-16">
        <h2 className="font-display text-6xl sm:text-8xl tracking-tight text-[#f7f0d8]">
          EXTRACURRICULARS
        </h2>
        <p className="mt-3 font-sans italic text-sm sm:text-base text-[#e6dfc8]/80">
          Proof I sometimes unplug from the Matrix..
        </p>
      </div>

      {/* 4 Tilted Scrolling Ribbons */}
      <div className="space-y-4 sm:space-y-5">
        {RIBBONS.map((ribbon, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: ribbon.bg,
              color: ribbon.textColor,
              transform: `rotate(${ribbon.angle}) scale(1.04)`,
            }}
            className="w-full py-2.5 sm:py-3 shadow-[0_8px_24px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            <div
              className={
                ribbon.direction === "left"
                  ? "animate-marquee-left"
                  : "animate-marquee-right"
              }
            >
              {Array.from({ length: 6 }).map((_, repeatIdx) => (
                <span
                  key={repeatIdx}
                  className="font-display text-2xl sm:text-4xl tracking-wide uppercase px-4 whitespace-nowrap"
                >
                  {ribbon.text}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};