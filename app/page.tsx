"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Music2 } from "lucide-react";

import { HelloAnimation } from "@/components/hello";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import {
  MusicPlayerProvider,
  useMusicPlayer,
} from "@/components/audio/MusicPlayerContext";
import { BeatSyncBackdrop } from "@/components/effects/BeatSyncBackdrop";
import { DynamicIslandNav } from "@/components/navbar/DynamicIslandNav";
import { SideMusicTrigger } from "@/components/portfolio/SideMusicTrigger";
import { HeroConsoleSection } from "@/components/portfolio/HeroConsoleSection";
import { AboutAndProjectsSection } from "@/components/portfolio/AboutAndProjectsSection";
import { ExtracurricularsSection } from "@/components/portfolio/ExtracurricularsSection";
import { OrbitalLinksSection } from "@/components/portfolio/OrbitalLinksSection";
import { ThankYouFooter } from "@/components/portfolio/ThankYouFooter";

const REOPEN_COOLDOWN_MS = 800;

// Inner content component so we can use useMusicPlayer() safely
function PortfolioContent() {
  const [showIntro, setShowIntro] = useState(true);
  const [isReentering, setIsReentering] = useState(false);
  const lastToggleRef = useRef(0);

  const { play, isPlaying, beatPulse, currentLyric, currentTrack, togglePlay } =
    useMusicPlayer();

  // Enter portfolio & start the synced music at 00:50 drop
  const handleEnterPortfolio = useCallback(() => {
    lastToggleRef.current = Date.now();
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setShowIntro(false);

    // Audio starts smoothly via user click gesture
    if (!isPlaying) {
      play().catch(() => {});
    }
  }, [isPlaying, play]);

  // Re-open intro
  const handleReplayIntro = useCallback(() => {
    lastToggleRef.current = Date.now();
    setIsReentering(true);
    setShowIntro(true);
  }, []);

  // Lock scroll while intro is visible
  useEffect(() => {
    if (!showIntro) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showIntro]);

  // Silky smooth reverse: pull up at the top of the page returns gently to the intro
  useEffect(() => {
    if (showIntro) return;

    let touchStartY: number | null = null;
    let startedAtTop = false;

    const reopenIntro = () => {
      if (Date.now() - lastToggleRef.current < REOPEN_COOLDOWN_MS) return;
      lastToggleRef.current = Date.now();
      setIsReentering(true);
      setShowIntro(true);
    };

    const handleWheel = (e: WheelEvent) => {
      if (window.scrollY <= 2 && e.deltaY < -24) {
        reopenIntro();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowUp" && window.scrollY <= 2) {
        e.preventDefault();
        reopenIntro();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      startedAtTop = window.scrollY <= 2;
      touchStartY = e.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!startedAtTop || touchStartY === null) {
        touchStartY = null;
        return;
      }
      const endY = e.changedTouches[0]?.clientY ?? null;
      const pullDown = endY !== null ? endY - touchStartY : 0;
      touchStartY = null;

      if (window.scrollY <= 2 && pullDown > 45) {
        reopenIntro();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [showIntro]);

  return (
    <>
      <SmoothScroll />
      <BeatSyncBackdrop />

      {/* Atmospheric Intro Curtain */}
      <AnimatePresence>
        {showIntro && (
          <HelloAnimation
            key="hello-intro"
            mode="intro"
            drawDurationSec={1.85}
            isReentering={isReentering}
            onEnterPortfolio={handleEnterPortfolio}
          />
        )}
      </AnimatePresence>

      {/* Super-aesthetic depth-blur entrance for the main site */}
      <motion.div
        initial={false}
        animate={{
          opacity: showIntro ? 0 : 1,
          scale: showIntro ? 0.96 : 1,
          y: showIntro ? 24 : 0,
          filter: showIntro ? "blur(14px)" : "blur(0px)",
        }}
        transition={{
          duration: 0.85,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-10 min-h-screen flex flex-col will-change-[transform,opacity,filter]"
      >
        <DynamicIslandNav onReplayIntro={handleReplayIntro} />
        <SideMusicTrigger />

        <main className="flex-1">
          <HeroConsoleSection />
          <AboutAndProjectsSection />
          <ExtracurricularsSection />
          <OrbitalLinksSection />
        </main>

        <ThankYouFooter onReplayIntro={handleReplayIntro} />

        {/* Real-time Synced Lyrics Floating Pill */}
        <AnimatePresence>
          {!showIntro && isPlaying && currentLyric && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={togglePlay}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-5 py-2.5 rounded-full border border-white/10 bg-[#090910]/85 backdrop-blur-xl cursor-pointer select-none transition-all hover:border-cyan-400/40"
              style={{
                boxShadow: `0 0 ${16 + beatPulse * 28}px ${
                  currentTrack?.accentColor || "#22d3ee"
                }33`,
              }}
              title="Click to pause / resume"
            >
              {/* Beat pulse indicator dot */}
              <span
                className="h-2 w-2 rounded-full transition-transform duration-75"
                style={{
                  backgroundColor: currentTrack?.accentColor || "#22d3ee",
                  transform: `scale(${1 + beatPulse * 0.7})`,
                }}
              />

              <Music2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />

              {/* Timestamped Lyrics Line */}
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentLyric}
                  initial={{ opacity: 0, y: 5, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -5, filter: "blur(4px)" }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="text-xs sm:text-sm font-medium tracking-wide text-zinc-100 italic"
                >
                  &ldquo;{currentLyric}&rdquo;
                </motion.span>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

export default function Page() {
  return (
    <MusicPlayerProvider>
      <PortfolioContent />
    </MusicPlayerProvider>
  );
}