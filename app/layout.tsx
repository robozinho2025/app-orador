import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Orador - Transcrição & Treino",
  description: "Aplicativo para transcrição de voz e treino de discursos. Converta audio em texto, texto em audio e pratique suas apresentações.",
  keywords: ["transcrição", "discurso", "oratória", "texto para voz", "voz para texto", "treino"],
  authors: [{ name: "Orador App" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e0e0f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} bg-[var(--bg)]`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
