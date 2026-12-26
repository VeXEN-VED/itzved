import type { Metadata } from "next";
import {
  Space_Grotesk,
  Anton,
  Caveat,
  Titan_One,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-sans-custom",
});

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display-custom",
});

const caveat = Caveat({
  weight: ["500", "700"],
  subsets: ["latin"],
  variable: "--font-hand-custom",
});

const titanOne = Titan_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-retro-custom",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono-custom",
});

export const metadata: Metadata = {
  title: "Ved Patel — Coder, Gamer & B.Tech @ SVNIT",
  description:
    "Personal portfolio of Ved Patel, first-year Sem 2 B.Tech student at SVNIT Surat. Interactive console, beat-synced visuals, and creative web craft.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${anton.variable} ${caveat.variable} ${titanOne.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#08080a] text-[#f4efe6] font-sans selection:bg-[#f7b538]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}