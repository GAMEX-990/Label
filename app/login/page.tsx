"use client";
import LabelBackground from "@/components/bg/ClickEffect";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const page = () => {
  const [bracnch_id, getbracnch_id] = useState("");
  const route = useRouter();
  const [loding, setloding] = useState<boolean>(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setloding(true);
      if (!bracnch_id.trim()) return;
      const res = await fetch(`/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bracnch_id: bracnch_id
        })
      })
      const data = await res.json();
      if (res.ok) {
        toast.add({ type: "success", description: `เข้าใช้งานสาขา ${data.branch_name}` });
        route.push(`/home`)
      } else {
        toast.add({ type: "error", description: "ID สาขาไม่ถูกต้อง" })
      }
    } catch (error) {
      toast.add({ type: "error", description: "เกิดข้อผิดพลาดฝั่ง use client" });
    } finally {
      setloding(false);
    }

  }

  return (
    <div className="login-bg flex flex-col min-h-screen items-center justify-center">
      <div className="mb-10 items-center flex flex-col">
        <h1 className="flex items-center text-4xl space-x-2 font-bold tracking-tight">
          <span className="text-yellow-500">
            {/* ตัว E พร้อมหมวกซานต้า */}
            <span className="relative inline-block">
              <svg
                viewBox="0 0 32 32"
                className="pointer-events-none absolute -top-3.5 -left-3.5 h-8 w-8 -rotate-12 drop-shadow-xs"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="login-snow-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#e0f2fe" />
                  </linearGradient>
                </defs>
                <path
                  d="M5 22 C7 11, 16 6, 25 8 C22 12, 24 15, 27 16 L22 22 Z"
                  fill="#dc2626"
                />
                <rect
                  x="3"
                  y="20"
                  width="21"
                  height="5.5"
                  rx="2.75"
                  fill="#ffffff"
                  stroke="#e2e8f0"
                  strokeWidth="0.8"
                />
                <circle
                  cx="27.5"
                  cy="16.5"
                  r="3"
                  fill="#ffffff"
                  stroke="#e2e8f0"
                  strokeWidth="0.8"
                />
              </svg>
              E
            </span>

            {/* คำว่า asy + หิมะเกาะ */}
            <span className="relative inline-block">
              <svg
                viewBox="0 0 60 16"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-[5px] left-0 h-4 w-full drop-shadow-[0_1px_1.5px_rgba(14,165,233,0.28)]"
                aria-hidden="true"
              >
                <path
                  d="M1 8.5 C1 4.5, 11 4, 19 6 C27 4, 36 4, 43 6 C50 4, 59 4.5, 59 8.5 C59 10.5, 53 10.5, 49 9.5 C46.5 9.5, 45.5 13, 44 13 C42.5 13, 41.5 9.5, 38 9.5 C30 9.5, 24 10.5, 17 9.5 C10 9.5, 4 10.5, 1 8.5 Z"
                  fill="url(#login-snow-grad)"
                  stroke="#bae6fd"
                  strokeWidth="1"
                />
              </svg>
              asy
            </span>
          </span>{" "}

          {/* คำว่า Label + หิมะเกาะ */}
          <span className="relative inline-block text-slate-800">
            <svg
              viewBox="0 0 90 22"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -top-[1px] left-0 h-5 w-full drop-shadow-[0_1px_1.5px_rgba(14,165,233,0.28)]"
              aria-hidden="true"
            >
              <path
                d="M2 7 C2 2.5, 14 2.5, 16 7 C20 10, 31 10, 35 7 C37 2.5, 50 2.5, 53 7 C57 10, 69 10, 73 7 C75 2.5, 87 2.5, 88 7 C88 9, 82 9, 77 9 C73 9, 70 12.5, 62 12.5 C55 12.5, 52 9, 45 9 C38 9, 34 12.5, 26 12.5 C19 12.5, 15 9, 8 9 C4 9, 2 9, 2 7 Z"
                fill="url(#login-snow-grad)"
                stroke="#bae6fd"
                strokeWidth="1"
              />
            </svg>
            Label
          </span>{" "}

          {/* คำว่า Print + หิมะเกาะ + ต้นคริสต์มาสข้างตัว t */}
          <span className="inline-flex items-center">
            <span className="relative inline-block">
              <svg
                viewBox="0 0 84 22"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -top-[1px] left-0 h-5 w-full drop-shadow-[0_1px_1.5px_rgba(14,165,233,0.28)]"
                aria-hidden="true"
              >
                <path
                  d="M2 7 C2 2.5, 19 2.5, 22 7 C28 9.5, 56 9.5, 63 7 C66 4, 79 4, 81 7 C81 9.5, 74 9.5, 68 9.5 C60 9.5, 52 10, 47 10 C45.5 10, 45 15, 43.5 15 C42 15, 41.5 10, 39 10 C31 10, 24 10, 17 9 C9 9, 2 9, 2 7 Z"
                  fill="url(#login-snow-grad)"
                  stroke="#bae6fd"
                  strokeWidth="1"
                />
              </svg>
              Print
            </span>
          </span>
        </h1>
      </div>
      <motion.div initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }} className="border p-6 w-90 rounded-2xl bg-white">
        <div className="flex flex-col justify-center items-center">
          <p>กรุณากรอก ID สาขาครับ</p>
          <Field>
            <FieldGroup>
              <form onSubmit={handleLogin}>
                <Field>
                  <FieldLabel htmlFor="username">ID สาขา (เช่น 1234)</FieldLabel>
                  <Input id="username" value={bracnch_id} onChange={(e) => getbracnch_id(e.target.value)} type="text" placeholder="กรุณากรอก ID สาขา" />
                  <FieldDescription>
                    <span className="text-yellow-500">Tips: </span>เพื่อให้ระบบสามารถดึงข้อมูลได้แม่นยำขึ้น <span className="text-blue-500">"ขออภัยในความไม่สะดวกนะครับ"</span>
                  </FieldDescription>
                  <Button disabled={loding} type="submit">{loding ? <div className="flex items-center"><Spinner /> กำลังเข้าสู่ระบบ...</div> : <div>เข้าสู่ระบบ</div>}</Button>
                </Field>
              </form>
            </FieldGroup>
          </Field>
          <footer className="text-gray-400 text-[10px] mt-4">
            <hr className="w-full text-black" />
            <p>Web Developer: GAMEX.</p>
            <p>GITHUB: GAMEX-990</p>
            <hr className="w-full text-black" />
          </footer>
        </div>
      </motion.div>
    </div>
  )
}

export default page