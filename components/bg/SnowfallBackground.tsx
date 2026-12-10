"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimationFrame } from "motion/react";

const FALLING_STYLES = [
    { char: "❄", color: "text-sky-400" },
    { char: "❅", color: "text-blue-300" },
    { char: "•", color: "text-slate-300" },
];

type FallingItem = {
  id: number;
  x: number;
  y: number;
  speedY: number;
  swaySpeed: number;
  swayRange: number;
  phase: number;
  size: number;
  char: string;
  color: string;
};

type CaughtPop = {
  id: number;
  x: number;
  y: number;
  char: string;
  color: string;
};

export default function CatchableFallingBackground() {
  const [items, setItems] = useState<FallingItem[]>([]);
  const [caughtPops, setCaughtPops] = useState<CaughtPop[]>([]);

  // เก็บข้อมูลตำแหน่งจริงใน Ref เพื่ออัปเดตเฟรมละ 60 ครั้งโดยไม่ทำให้หน้าเว็บกระตุก
  const itemsRef = useRef<FallingItem[]>([]);
  const elRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mouseRef = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // สุ่มสร้างไอเทมร่วง 18 ชิ้น (กำลังพอดี ไม่รกตา)
    const initialItems: FallingItem[] = Array.from({ length: 10 }).map((_, i) => {
      const style = FALLING_STYLES[i % FALLING_STYLES.length];
      return {
        id: i,
        x: Math.random() * w,
        y: Math.random() * h - h, // เริ่มกระจายจากด้านบน
        speedY: 0.9 + Math.random() * 1.1, // ความเร็วในการร่วงช้าๆ นุ่มๆ
        swaySpeed: 0.015 + Math.random() * 0.015,
        swayRange: 18 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        size: 14 + Math.random() * 6,
        char: style.char,
        color: style.color,
      };
    });

    itemsRef.current = initialItems;
    setItems(initialItems);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const handleMouseLeave = () => {
      mouseRef.current = { x: -999, y: -999 };
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  // อัปเดตการร่วง + เช็กว่าเมาส์จับโดนหรือยังในทุกเฟรม
  useAnimationFrame(() => {
    if (itemsRef.current.length === 0) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const { x: mx, y: my } = mouseRef.current;
    const catchRadius = 32; // รัศมีระยะจับของเมาส์ (px)

    itemsRef.current.forEach((item, idx) => {
      item.y += item.speedY;
      item.phase += item.swaySpeed;
      const currentX = item.x + Math.sin(item.phase) * item.swayRange;

      // เช็กระยะห่างระหว่างเมาส์กับตัวที่ร่วงลงมา
      const dist = Math.hypot(currentX - mx, item.y - my);

      if (dist < catchRadius && item.y > 0 && item.y < h) {
        // จับได้แล้ว! สร้างเอฟเฟกต์ Pop ตรงจุดที่จับ
        const popId = Date.now() + Math.random();
        setCaughtPops((prev) => [
          ...prev.slice(-12),
          {
            id: popId,
            x: currentX,
            y: item.y,
            char: item.char,
            color: item.color,
          },
        ]);

        // รีเซ็ตตัวนี้กลับไปร่วงลงมาจากด้านบนใหม่
        item.y = -30 - Math.random() * 120;
        item.x = Math.random() * w;
      } else if (item.y > h + 30) {
        // ถ้าร่วงเลยขอบล่าง ให้วนกลับไปด้านบน
        item.y = -30;
        item.x = Math.random() * w;
      }

      // ขยับตำแหน่ง Element จริงด้วย GPU Transform
      const el = elRefs.current[idx];
      if (el) {
        el.style.transform = `translate3d(${currentX}px, ${item.y}px, 0)`;
      }
    });
  });

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none print:hidden">
      {/* 1. ตัวที่กำลังร่วงลงมา */}
      {items.map((item, idx) => (
        <div
          key={item.id}
          ref={(el) => {
            elRefs.current[idx] = el;
          }}
          style={{
            fontSize: `${item.size}px`,
            transform: `translate3d(${item.x}px, ${item.y}px, 0)`,
          }}
          className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 leading-none opacity-80 drop-shadow-[0_2px_4px_rgba(0,0,0,0.06)] ${item.color}`}
        >
          {item.char}
        </div>
      ))}

      {/* 2. เอฟเฟกต์ตอนเอาเมาส์จับได้ (Pop & Sparkle) */}
      <AnimatePresence>
        {caughtPops.map((pop) => (
          <motion.div
            key={pop.id}
            style={{ left: pop.x, top: pop.y }}
            initial={{ scale: 0.6, opacity: 1 }}
            animate={{ scale: 1.8, opacity: 0, y: -24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            onAnimationComplete={() =>
              setCaughtPops((prev) => prev.filter((p) => p.id !== pop.id))
            }
            className="fixed -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          >
            {/* วงคลื่นตอนจับโดน */}
            <span className="absolute h-8 w-8 rounded-full border border-amber-400/70 bg-amber-300/15" />
            {/* ไอคอนเด้งขึ้น */}
            <span className={`text-lg font-bold ${pop.color}`}>{pop.char}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}