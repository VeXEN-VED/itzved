"use client";

import React, { useState, useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Volume2, VolumeX, RotateCcw, Menu, X } from "lucide-react";
import { useStereoAudio } from "@/components/audio/StereoAudioProvider";

interface NavbarProps {
  onReplayIntro?: () => void;
}

const NAV_LINKS = [
  { label: "About", href: "#about", code: "01" },
  { label: "Loadout", href: "#loadout", code: "02" },
  { label: "Quests", href: "#projects", code: "03" },
  { label: "Journey", href: "#journey", code: "04" },
  { label: "Comms", href: "#contact", code: "05" },
];

export default function Navbar({ onReplayIntro }: NavbarProps) {
  const { isPlaying, toggleAudio, playClick } = useStereoAudio();
  const [istTime, setIstTime] = useState("00:00");
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
  });

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      setIstTime(formatted);
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#050508]/75 backdrop-blur-xl">
      {/* Scroll Telemetry Progress Bar */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0%" }}
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-500"
      />

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand + Live Stereo Bars */}
        <a
          href="#top"
          onClick={() => playClick(720)}
          className="group flex items-center gap-3"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/20 font-mono text-sm font-bold text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]">
            VP
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-sm font-semibold tracking-wider text-white">
              VED PATEL
            </span>
            <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              SVNIT • IST {istTime}
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => playClick(580)}
              className="group flex items-center gap-1.5 font-mono text-xs tracking-wider text-zinc-400 transition hover:text-white"
            >
              <span className="text-[10px] text-cyan-400/70 transition group-hover:text-cyan-300">
                {link.code}
              </span>
              <span>{link.label}</span>
            </a>
          ))}
        </div>

        {/* Stereo Controls */}
        <div className="flex items-center gap-2">
          {/* Animated L/R Equalizer Indicator */}
          <button
            onClick={toggleAudio}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
              isPlaying
                ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.25)]"
                : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white"
            }`}
            title="Toggle ambient stereo synth"
          >
            {isPlaying ? (
              <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span className="hidden sm:inline">
              STEREO {isPlaying ? "ON" : "OFF"}
            </span>
            <span className="flex items-end gap-[2px] h-3">
              {[0, 1, 2].map((bar) => (
                <span
                  key={bar}
                  className={`w-[2px] rounded-full transition-all ${
                    isPlaying
                      ? "bg-cyan-300 animate-eq"
                      : "h-1 bg-zinc-600"
                  }`}
                  style={{
                    animationDelay: `${bar * 0.16}s`,
                  }}
                />
              ))}
            </span>
          </button>

          {onReplayIntro && (
            <button
              onClick={() => {
                playClick(660);
                onReplayIntro();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-fuchsia-400/40 hover:text-fuchsia-200"
              title="Replay Hello intro"
            >
              <RotateCcw className="h-3 w-3" />
              HELLO
            </button>
          )}

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#07070c]/95 px-6 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-1.5 font-mono text-sm text-zinc-300"
              >
                <span>{link.label}</span>
                <span className="text-xs text-cyan-400">{link.code}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}