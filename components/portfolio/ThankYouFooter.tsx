"use client";

import React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export const ThankYouFooter: React.FC<{ onReplayIntro: () => void }> = ({
  onReplayIntro,
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 120, damping: 18 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 18 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-12, 12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <footer
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative bg-black pt-32 pb-12 px-4 text-center overflow-hidden"
      style={{ perspective: 900 }}
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <motion.h2
          style={{ rotateX, rotateY }}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="font-retro text-retro-3d text-6xl sm:text-8xl md:text-9xl tracking-tight select-none inline-block"
        >
          THANK YOU
        </motion.h2>

        <p className="text-base sm:text-lg text-zinc-300">
          Psst... You&apos;ve reached the end. Or is it just the beginning?
        </p>
      </div>

      <div className="mx-auto mt-28 max-w-6xl border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <span>VED PATEL • B.TECH SEM 2 • SVNIT SURAT</span>
        <div className="flex items-center gap-6">
          <button
            onClick={onReplayIntro}
            className="hover:text-white transition"
          >
            Replay Hello
          </button>
          <a href="#top" className="hover:text-white transition">
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
};