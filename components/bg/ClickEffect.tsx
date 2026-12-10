"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const CLICK_ITEMS = [
  { char: "✦", color: "text-amber-400" },
  { char: "♥", color: "text-rose-400" },
  { char: "✿", color: "text-pink-400" },
  { char: "★", color: "text-yellow-500" },
  { char: "✧", color: "text-sky-400" },
  { char: "•", color: "text-emerald-400" },
];

type ClickParticle = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  scale: number;
  rotate: number;
  rotateEnd: number;
  item: { char: string; color: string };
};

type ClickWave = {
  id: number;
  x: number;
  y: number;
};

export default function ClickEffect() {
  const [particles, setParticles] = useState<ClickParticle[]>([]);
  const [waves, setWaves] = useState<ClickWave[]>([]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const now = Date.now();

      // 1. วงคลื่นขยายตัวตอนคลิก
      const newWave: ClickWave = {
        id: now + Math.random(),
        x: e.clientX,
        y: e.clientY,
      };
      setWaves((prev) => [...prev.slice(-4), newWave]);

      // 2. ละอองดาว-หัวใจ-ดอกไม้แตกตัว 10 ชิ้น
      const count = 10;
      const newParticles: ClickParticle[] = Array.from({ length: count }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const distance = 45 + Math.random() * 55;
        const startRotate = Math.random() * 360;

        return {
          id: now + i + Math.random(),
          x: e.clientX,
          y: e.clientY,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance,
          scale: 0.75 + Math.random() * 0.5,
          rotate: startRotate,
          rotateEnd: startRotate + (Math.random() > 0.5 ? 160 : -160),
          item: CLICK_ITEMS[Math.floor(Math.random() * CLICK_ITEMS.length)],
        };
      });

      setParticles((prev) => [...prev.slice(-30), ...newParticles]);

      setTimeout(() => {
        setWaves((prev) => prev.filter((w) => w.id !== newWave.id));
      }, 650);

      setTimeout(() => {
        setParticles((prev) =>
          prev.filter((p) => !newParticles.some((np) => np.id === p.id))
        );
      }, 850);
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none print:hidden">
      {/* วงคลื่นตอนคลิก */}
      <AnimatePresence>
        {waves.map((wave) => (
          <motion.div
            key={wave.id}
            style={{ left: wave.x, top: wave.y }}
            initial={{ scale: 0.15, opacity: 0.85 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="fixed h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-amber-400/70 bg-amber-300/10"
          />
        ))}
      </AnimatePresence>

      {/* ละอองน่ารักกระจายออก */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.span
            key={p.id}
            style={{ left: p.x, top: p.y }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.2, rotate: p.rotate }}
            animate={{
              x: p.dx,
              y: p.dy,
              opacity: [1, 1, 0],
              scale: [p.scale * 0.4, p.scale * 1.2, 0],
              rotate: p.rotateEnd,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed -translate-x-1/2 -translate-y-1/2 text-base font-bold ${p.item.color}`}
          >
            {p.item.char}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}