"use client";

import React, { useEffect, useRef } from "react";
import { useMusicPlayer } from "@/components/audio/MusicPlayerContext";

interface Star {
  x: number;
  y: number;
  r: number;
  color: string;
  vx: number;
  vy: number;
  gain: number;
}

const DOT_COLORS = ["#f7b538", "#ff7aa2", "#22d3ee", "#10b981", "#ffffff"];

export const BeatSyncBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    playerMode,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatPulse,
    audioBands,
    currentTrack,
  } = useMusicPlayer();

  const liveActive =
    playerMode === "deck" &&
    isPlaying &&
    beatSyncMode &&
    (beatSyncStatus === "syncing" || beatSyncStatus === "synced");

  const stateRef = useRef({
    liveActive,
    beatPulse,
    bass: audioBands.bass,
    beatCount: audioBands.beatCount,
    lastBeatStrength: audioBands.lastBeatStrength,
    songIntensity: audioBands.songIntensity,
    peakSustain: audioBands.peakSustain,
    overdrive: audioBands.overdrive,
    accent: currentTrack.accent,
    secondary: currentTrack.secondary,
  });

  useEffect(() => {
    stateRef.current = {
      liveActive,
      beatPulse,
      bass: audioBands.bass,
      beatCount: audioBands.beatCount,
      lastBeatStrength: audioBands.lastBeatStrength,
      songIntensity: audioBands.songIntensity,
      peakSustain: audioBands.peakSustain,
      overdrive: audioBands.overdrive,
      accent: currentTrack.accent,
      secondary: currentTrack.secondary,
    };
  }, [liveActive, beatPulse, audioBands, currentTrack]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const stars: Star[] = Array.from({ length: 46 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.7,
      color: DOT_COLORS[i % DOT_COLORS.length],
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      gain: 0.88 + Math.random() * 0.24,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    let lastBeatCount = stateRef.current.beatCount;
    let smoothPulse = 0;
    let smoothBass = 0;
    let smoothIntensity = 0;
    let smoothPeak = 0;
    let smoothBoost = 1;
    let hitTarget = 0;
    let hitGlow = 0;
    let ringPresence = 0;
    let prevTime = 0;
    let raf = 0;

    const render = (now: number) => {
      const dt =
        prevTime === 0
          ? 0.016
          : Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const dtScale = dt * 60;

      ctx.clearRect(0, 0, w, h);

      const {
        liveActive: active,
        beatPulse: pulse,
        bass,
        beatCount,
        lastBeatStrength,
        songIntensity,
        peakSustain,
        overdrive,
        accent,
        secondary,
      } = stateRef.current;

      // Each beat carries its true song amplitude (small intro hit vs massive peak drop)
      if (beatCount !== lastBeatCount) {
        if (active && beatCount > lastBeatCount) {
          const strength = Math.max(0.06, Math.min(1.0, lastBeatStrength));
          hitTarget = Math.max(hitTarget * 0.5, strength);
        }
        lastBeatCount = beatCount;
      }

      hitTarget *= Math.exp(-dt * 3.6);
      hitGlow +=
        (hitTarget - hitGlow) *
        (1 - Math.exp(-dt * (hitTarget > hitGlow ? 13.5 : 5.6)));

      const pulseGoal = active ? pulse : 0;
      const bassGoal = active ? bass : 0;
      const intensityGoal = active ? songIntensity : 0;
      const peakGoal = active ? peakSustain : 0;
      const boostGoal = active ? 0.92 + (overdrive - 1) * 0.65 : 1;

      smoothPulse += (pulseGoal - smoothPulse) * (1 - Math.exp(-dt * 10.5));
      smoothBass += (bassGoal - smoothBass) * (1 - Math.exp(-dt * 8.0));
      smoothIntensity +=
        (intensityGoal - smoothIntensity) * (1 - Math.exp(-dt * 4.5));
      smoothPeak += (peakGoal - smoothPeak) * (1 - Math.exp(-dt * 4.5));
      smoothBoost += (boostGoal - smoothBoost) * (1 - Math.exp(-dt * 4.5));
      ringPresence +=
        ((active ? 1 : 0) - ringPresence) * (1 - Math.exp(-dt * 5.0));

      // Drift follows true loudness + dynamic beat punch without shaking
      const dynamicHit = smoothPulse * 0.62 + hitGlow * 0.38;
      const speedMult =
        1 +
        (dynamicHit * 1.45 + smoothIntensity * 0.55) *
          smoothBoost *
          ringPresence;

      // Concentric beat rings (original geometry, scaled to each beat's real amplitude)
      if (ringPresence > 0.01) {
        const cx = w * 0.5;
        const cy = h * 0.5;
        for (let ring = 1; ring <= 3; ring++) {
          const color = ring % 2 === 0 ? accent : secondary;
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = dynamicHit * 8 * smoothBoost;
          ctx.globalAlpha =
            ringPresence *
            Math.min(
              0.44,
              0.035 +
                smoothIntensity * 0.06 +
                dynamicHit * 0.22 * smoothBoost +
                smoothPeak * 0.05
            );
          ctx.lineWidth = 0.85 + dynamicHit * 1.55 * smoothBoost;
          ctx.arc(
            cx,
            cy,
            ring * 175 +
              (dynamicHit * 26 + smoothBass * 6) * smoothBoost,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }

      // Floating retro confetti dots reacting differently to quiet vs peak beats
      for (const s of stars) {
        s.x += s.vx * speedMult * dtScale;
        s.y += s.vy * speedMult * dtScale;
        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;

        const pop =
          ringPresence * (dynamicHit * 1.15 + smoothIntensity * 0.14) * s.gain;

        ctx.beginPath();
        ctx.fillStyle = s.color;
        if (pop > 0.06) {
          ctx.shadowColor = s.color;
          ctx.shadowBlur = Math.min(18, (2 + pop * 10.5) * smoothBoost);
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = Math.min(1, 0.42 + pop * 0.56);
        const radius =
          s.r +
          ringPresence *
            dynamicHit *
            1.75 *
            s.gain *
            (0.88 + smoothPeak * 0.28);
        ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const washOpacity = liveActive
    ? Math.min(
        0.44,
        0.04 +
          audioBands.songIntensity * 0.14 +
          beatPulse * 0.2 * (0.9 + audioBands.peakSustain * 0.35)
      )
    : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08080a]">
      <div className="bg-arch-grid absolute inset-0" />

      {/* Dynamic beat-reactive ambient wash */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: washOpacity,
          background: `radial-gradient(circle at 50% 45%, ${currentTrack.accent}33, ${currentTrack.secondary}18 45%, transparent 72%)`,
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};