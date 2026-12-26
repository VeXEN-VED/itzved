"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ScrambleText, SpotlightCard } from "@/components/effects/KineticText";

type Category = "All" | "Web & Motion" | "Core CS" | "Gamer Edge";

interface LoadoutItem {
  name: string;
  category: Exclude<Category, "All">;
  level: number;
  tag: string;
  detail: string;
}

const LOADOUT: LoadoutItem[] = [
  {
    name: "Next.js & React",
    category: "Web & Motion",
    level: 78,
    tag: "PRIMARY WEAPON",
    detail: "App Router, client animations, API routes, clean component architecture.",
  },
  {
    name: "TypeScript & JavaScript",
    category: "Web & Motion",
    level: 74,
    tag: "PRECISION",
    detail: "Type-safe state, SVG/JSON geometry parsing, DOM & Canvas APIs.",
  },
  {
    name: "Framer Motion & Lenis",
    category: "Web & Motion",
    level: 82,
    tag: "FLUIDITY",
    detail: "Physics-based springs, length-weighted SVG strokes, inertial scroll.",
  },
  {
    name: "Tailwind CSS",
    category: "Web & Motion",
    level: 86,
    tag: "STYLING",
    detail: "Glassmorphism, responsive HUD grids, micro-spacing & dark palettes.",
  },
  {
    name: "C / C++ & DSA Basics",
    category: "Core CS",
    level: 72,
    tag: "SVNIT SEM 2",
    detail: "Pointers, arrays, recursion, problem solving, algorithmic thinking.",
  },
  {
    name: "Python & Scripting",
    category: "Core CS",
    level: 68,
    tag: "UTILITY",
    detail: "Automation, quick logic prototyping, and foundational computing.",
  },
  {
    name: "Git & GitHub",
    category: "Core CS",
    level: 75,
    tag: "VERSIONING",
    detail: "Branching, clean commits, shipping portfolio iterations in public.",
  },
  {
    name: "HUD & Stereo Feedback",
    category: "Gamer Edge",
    level: 88,
    tag: "PASSIVE BUFF",
    detail: "Spatial layouts, Web Audio micro-cues, zero-jank 60fps interaction feel.",
  },
];

const CATEGORIES: Category[] = ["All", "Web & Motion", "Core CS", "Gamer Edge"];

export const LoadoutSection: React.FC = () => {
  const [active, setActive] = useState<Category>("All");

  const filtered =
    active === "All" ? LOADOUT : LOADOUT.filter((i) => i.category === active);

  return (
    <section id="loadout" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.25em] text-fuchsia-400">
              02 // TECH INVENTORY
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-5xl">
              <ScrambleText text="CURRENT LOADOUT" />
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={`rounded-full border px-4 py-1.5 transition ${
                  active === cat
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-white/5 text-zinc-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item, idx) => (
            <motion.div
              key={item.name}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
            >
              <SpotlightCard className="h-full p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-cyan-300/90">{item.tag}</span>
                    <span className="text-zinc-500">XP {item.level}%</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-white">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500"
                    />
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};