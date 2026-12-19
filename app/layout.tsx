import type { Metadata } from "next";
import { K2D } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import StarTrailEffect from "@/components/bg/StarTrailEffect";
import ClickEffect from "@/components/bg/ClickEffect";
import CatchableFallingBackground from "@/components/bg/SnowfallBackground";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

const K2d = K2D({
  variable: "--font-k2d-name",
  subsets: ["thai", "latin"],
  weight: ["500"]
});

export const metadata: Metadata = {
  title: "Easy Label Print",
  description: "Easy Label Print",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${K2d.variable} font-k2d-name h-full antialiased`}
    >
      <Toaster/>
      <body className="min-h-full flex flex-col"><div className="print:hidden"><ClickEffect /><StarTrailEffect /><CatchableFallingBackground/></div>{children}</body>
    </html>
  );
}
