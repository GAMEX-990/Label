"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const STAR_SHAPES = [
  { char: "✦", color: "text-amber-400" },
  { char: "✧", color: "text-yellow-500" },
  { char: "⋆", color: "text-amber-500" },
  { char: "✦", color: "text-sky-400" },
  { char: "•", color: "text-pink-400" },
];

type StarParticle = {
  id: number;
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  size: number;
  rotate: number;
  char: string;
  color: string;
};

export default function StarTrailEffect() {
  const [stars, setStars] = useState<StarParticle[]>([]);
  const lastPos = useRef({ x: 0, y: 0 });
  const lastTime = useRef(0);

  useEffect(() => {
    // ปิดการทำงานบนอุปกรณ์จอสัมผัส (มือถือ/แท็บเล็ต)
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const distance = Math.hypot(dx, dy);

      // สร้างสะเก็ดดาวเมื่อเมาส์ขยับเกิน 22px และเว้นจังหวะ 35ms เพื่อให้ลื่นไม่กินสเปก
      if (distance < 22 || now - lastTime.current < 35) return;

      lastPos.current = { x: e.clientX, y: e.clientY };
      lastTime.current = now;

      const picked = STAR_SHAPES[Math.floor(Math.random() * STAR_SHAPES.length)];
      const newStar: StarParticle = {
        id: now + Math.random(),
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + (Math.random() - 0.5) * 10,
        driftX: (Math.random() - 0.5) * 24,
        driftY: 16 + Math.random() * 20, // ค่อยๆ ร่วงลงเบาๆ เหมือนละอองดาว
        size: 10 + Math.random() * 8,
        rotate: (Math.random() - 0.5) * 120,
        char: picked.char,
        color: picked.color,
      };

      setStars((prev) => [...prev.slice(-24), newStar]);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none print:hidden">
      <AnimatePresence>
        {stars.map((star) => (
          <motion.span
            key={star.id}
            style={{
              left: star.x,
              top: star.y,
              fontSize: `${star.size}px`,
            }}
            initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0, rotate: 0 }}
            animate={{
              opacity: 0,
              scale: [0.4, 1.15, 0.2],
              x: star.driftX,
              y: star.driftY,
              rotate: star.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            onAnimationComplete={() =>
              setStars((prev) => prev.filter((item) => item.id !== star.id))
            }
            className={`fixed -translate-x-1/2 -translate-y-1/2 leading-none ${star.color}`}
          >
            {star.char}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}