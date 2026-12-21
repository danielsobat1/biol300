import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import ThemeToggle from "./lib/ThemeToggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-body-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BIOL 300 Practice Hub — UBC",
  description:
    "A study resource for BIOL 300 (Fundamentals of Biostatistics) at UBC. Practice hypothesis testing, explore key concepts, and prepare for exams.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${lora.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <head>
        {/* Set theme before first paint to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('theme')||'light';document.documentElement.dataset.theme=t;}catch(e){}` }} />
      </head>
      <body style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)" }}>
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
