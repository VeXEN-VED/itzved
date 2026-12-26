"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipForward,
  Sparkles,
  RotateCcw,
  Waves,
  Disc3,
} from "lucide-react";
import { useMusicPlayer } from "@/components/audio/MusicPlayerContext";

interface DynamicIslandNavProps {
  onReplayIntro: () => void;
}

export const DynamicIslandNav: React.FC<DynamicIslandNavProps> = ({
  onReplayIntro,
}) => {
  const {
    currentTrack,
    themePalette,
    playerMode,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatSyncProgress,
    eqBars,
    togglePlay,
    nextTrack,
    toggleBeatSync,
    setPlayerMode,
  } = useMusicPlayer();

  const [islandExpanded, setIslandExpanded] = useState(false);

  const isSpotify = playerMode === "spotify";
  const showMusicControls = isPlaying || islandExpanded;
  const syncLabel =
    beatSyncStatus === "syncing"
      ? `${Math.round(beatSyncProgress * 100)}%`
      : beatSyncStatus === "synced"
        ? "LIVE"
        : beatSyncStatus === "waiting"
          ? "ARMED"
          : "SYNC";

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-8 pointer-events-none">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Left: signature */}
        <a
          href="#top"
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-[#111115]/80 px-4 py-1.5 backdrop-blur-xl transition hover:border-white/25"
        >
          <span className="font-hand text-2xl leading-none text-[#f7f0d8]">
            Ved
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-widest text-zinc-400">
            SVNIT &apos;29
          </span>
        </a>

        {/* Center: Dynamic Island */}
        <motion.div
          layout
          onMouseEnter={() => setIslandExpanded(true)}
          onMouseLeave={() => setIslandExpanded(false)}
          onClick={() => {
            if (!isPlaying) setIslandExpanded((v) => !v);
          }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          className="pointer-events-auto relative flex items-center gap-3 rounded-full border border-white/15 bg-black/90 px-3.5 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
        >
          <AnimatePresence mode="wait">
            {showMusicControls ? (
              <motion.div
                key="island-player"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 sm:gap-3"
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 ${
                    isPlaying ? "animate-spin" : ""
                  }`}
                  style={{
                    animationDuration: "3.5s",
                    background: isSpotify
                      ? "conic-gradient(from 0deg, #18181b, #1ED760, #18181b)"
                      : `conic-gradient(from 0deg, #18181b, ${themePalette.primary}, #18181b)`,
                  }}
                >
                  <div className="h-2 w-2 rounded-full bg-black" />
                </div>

                <div className="hidden sm:flex flex-col leading-tight min-w-[105px] max-w-[145px]">
                  <span className="truncate text-xs font-medium text-white">
                    {isSpotify ? "Spotify Mode" : currentTrack.title}
                  </span>
                  <span className="truncate text-[10px] text-zinc-400">
                    {isPlaying
                      ? isSpotify
                        ? "Playing on Spotify"
                        : beatSyncStatus === "synced"
                          ? "Live FFT synced"
                          : beatSyncStatus === "syncing"
                            ? "Calibrating beats..."
                            : "Playing now"
                      : "Paused"}
                  </span>
                </div>

                {!isSpotify && (
                  <div className="flex items-end gap-[2px] h-4 px-1">
                    {eqBars.slice(0, 5).map((val, idx) => (
                      <span
                        key={idx}
                        className="w-[2.5px] rounded-full transition-all duration-75"
                        style={{
                          height:
                            isPlaying && beatSyncMode
                              ? `${Math.max(3, Math.round(val * 16))}px`
                              : "4px",
                          backgroundColor: themePalette.primary,
                        }}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void togglePlay();
                  }}
                  className="flex h-7 w-7 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-white text-black transition hover:scale-105"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-black" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-black ml-0.5" />
                  )}
                </button>

                {!isSpotify && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextTrack();
                    }}
                    className="flex h-7 w-7 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-200 transition hover:bg-white/15"
                    title="Next track"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                )}

                {!isSpotify ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBeatSync();
                    }}
                    className="inline-flex cursor-pointer touch-manipulation items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-mono font-semibold transition"
                    style={
                      beatSyncMode
                        ? {
                            backgroundColor: themePalette.primary,
                            borderColor: themePalette.primary,
                            color: "#09090b",
                          }
                        : {
                            backgroundColor: "rgba(255,255,255,0.05)",
                            borderColor: "rgba(255,255,255,0.16)",
                            color: "#e4e4e7",
                          }
                    }
                    title="Calibrate & sync full page visuals to real live audio"
                  >
                    <Waves className="h-3 w-3 shrink-0" />
                    <span>{syncLabel}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1ED760]/15 border border-[#1ED760]/40 px-2.5 py-1 text-[10px] font-mono font-semibold text-[#1ED760]">
                    SPOTIFY
                  </span>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayerMode(isSpotify ? "deck" : "spotify");
                  }}
                  className="hidden lg:inline-flex h-7 w-7 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:border-white/25 hover:text-white"
                  title={isSpotify ? "Switch to Beat Deck" : "Switch to Spotify"}
                >
                  <Disc3 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ) : (
              <motion.nav
                key="island-nav"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-4 sm:gap-6 px-2 text-xs text-zinc-300"
              >
                <a
                  href="#top"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition"
                >
                  Home
                </a>
                <a
                  href="#about"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition"
                >
                  Projects
                </a>
                <a
                  href="#clubs"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition"
                >
                  Clubs
                </a>
                <a
                  href="#links"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition"
                >
                  Links
                </a>
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right: Replay Hello + Quick Jump */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-white/10 bg-[#111115]/80 px-3.5 py-1.5 text-xs text-zinc-300 backdrop-blur-xl transition hover:border-white/25 hover:text-white"
            title="Replay Hello Intro"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Hello</span>
          </button>
          <a
            href="#links"
            className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#f7f0d8] px-3.5 py-1.5 text-xs font-semibold text-black transition hover:scale-[1.03]"
          >
            <Sparkles className="h-3 w-3" />
            Connect
          </a>
        </div>
      </div>
    </header>
  );
};