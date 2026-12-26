"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Gamepad2, Code2, Sparkles } from "lucide-react";

const PROJECTS = [
  {
    num: "01",
    title: "Apple-Style Hello Stroke Engine",
    tag: "Bezier Math • Framer Motion",
    desc: "Rebuilt the multilingual 'hello' cursive renderer using real arc-length calculations so every loop and accent draws at smooth, natural pen speed.",
    accent: "#f7b538",
  },
  {
    num: "02",
    title: "Playdate Stereo Deck & Dynamic Island",
    tag: "Web Audio • Spotify • Interactive HUD",
    desc: "A tactile handheld console paired with a Mac-style Dynamic Island controller and live bass-reactive background visuals.",
    accent: "#ff7aa2",
  },
  {
    num: "03",
    title: "SVNIT Sem-2 Study & Streak Lab",
    tag: "Next.js • In Progress",
    desc: "My next build—turning first-year engineering coursework, labs, and coding practice into daily game-like quests.",
    accent: "#22d3ee",
  },
];

export const AboutAndProjectsSection: React.FC = () => {
  return (
    <section id="about" className="relative py-24 px-4 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-20">
        {/* About + First-Build Honest Thoughts */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[#f7b538]">
              About Me
            </p>
            <h2 className="font-display text-5xl sm:text-6xl text-[#f7f0d8] leading-[0.96]">
              FIRST YEAR.
              <br />
              NO SHORTCUTS.
            </h2>
            <p className="font-hand text-2xl text-zinc-400">
              — Ved Patel, Sem 2 @ SVNIT Surat
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#111115] p-6">
              <Code2 className="h-5 w-5 text-[#f7b538]" />
              <h3 className="mt-4 text-lg font-semibold text-white">
                Why build this in Sem 2?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Since this is my first time building a real portfolio, I didn’t
                want a boring resume page. Starting in Semester 2 gives me room
                to experiment, obsess over small interactions, and grow this
                site alongside my engineering degree.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111115] p-6">
              <Gamepad2 className="h-5 w-5 text-[#ff7aa2]" />
              <h3 className="mt-4 text-lg font-semibold text-white">
                Coder × Gamer DNA
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Good games reward curiosity—press a button, spin a crank, hear a
                sound, feel the screen react. That’s the exact feeling I try to
                bring into websites using Next.js, TypeScript, and C/C++.
              </p>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                Selected Builds
              </p>
              <h2 className="mt-1 font-display text-4xl sm:text-6xl text-[#f7f0d8]">
                THINGS I&apos;M CRAFTING
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
              <Sparkles className="h-3.5 w-3.5 text-[#f7b538]" />
              First-year experimental stack
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROJECTS.map((project, idx) => (
              <motion.div
                key={project.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-6 transition-colors hover:border-white/25"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="font-display text-3xl"
                      style={{ color: project.accent }}
                    >
                      {project.num}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-zinc-500 transition group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {project.desc}
                  </p>
                </div>

                <p className="mt-6 border-t border-white/10 pt-4 font-mono text-[11px] text-zinc-400">
                  {project.tag}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};