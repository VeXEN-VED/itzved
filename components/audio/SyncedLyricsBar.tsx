"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Music2 } from "lucide-react";
import { useMusicPlayer } from "./MusicPlayerContext";

export const SyncedLyricsBar: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const {
    currentLyric,
    isPlaying,
    beatPulse,
    audioBands,
    themePalette,
    togglePlay,
  } = useMusicPlayer();

  if (!isPlaying || !currentLyric) return null;

  const overdrive = audioBands.overdrive ?? 1;
  const glowSpread = Math.round((16 + beatPulse * 30) * overdrive);
  const glowAlpha = Math.min(
    0.58,
    0.16 + beatPulse * 0.24 + audioBands.peakSustain * 0.14
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => void togglePlay()}
      className={`fixed bottom-6 left-4 right-24 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-30 flex w-fit max-w-[calc(100vw-7rem)] sm:max-w-lg touch-manipulation items-center gap-3 px-4 sm:px-5 py-2.5 rounded-full border border-white/10 bg-[#090910]/85 backdrop-blur-xl cursor-pointer select-none transition-all ${className}`}
      style={{
        borderColor: `rgba(${themePalette.rgb}, ${(0.18 + beatPulse * 0.28).toFixed(3)})`,
        boxShadow: `0 0 ${glowSpread}px rgba(${themePalette.rgb}, ${glowAlpha.toFixed(3)})`,
      }}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full transition-transform duration-75"
        style={{
          backgroundColor: themePalette.primary,
          transform: `scale(${1 + beatPulse * 0.6 * overdrive})`,
          boxShadow: `0 0 ${6 + beatPulse * 12 * overdrive}px rgba(${themePalette.rgb}, 0.85)`,
        }}
      />

      <Music2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />

      <AnimatePresence mode="wait">
        <motion.span
          key={currentLyric}
          initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="truncate text-xs sm:text-sm font-medium tracking-wide text-zinc-100 italic"
        >
          &ldquo;{currentLyric}&rdquo;
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
};