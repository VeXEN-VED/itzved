import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface DiscoveredSVGAsset {
  id: string;
  language: string;
  filename: string;
  type: "svg" | "json";
}

const LANGUAGE_LABELS: Record<string, string> = {
  hello: "English",
  en: "English",
  hi: "Hindi • नमस्ते",
  fr: "French • Bonjour",
  de: "German • Hallo",
  es: "Spanish • Hola",
  it: "Italian • Ciao",
  pt: "Portuguese • Olá",
  pt_br: "Portuguese (BR)",
  ja: "Japanese • こんにちは",
  ko: "Korean • 안녕하세요",
  "zh-hans": "Chinese (Simplified)",
  "zh-hant": "Chinese (Traditional)",
  zh_hk: "Cantonese (HK)",
  ru: "Russian • Привет",
  uk: "Ukrainian • Привіт",
  el: "Greek • Γεια",
  he: "Hebrew • שלום",
  th: "Thai • สวัสดี",
  vi: "Vietnamese • Xin chào",
  tr: "Turkish • Merhaba",
  pl: "Polish • Cześć",
  nl: "Dutch • Hallo",
  sv: "Swedish • Hej",
  da: "Danish • Hej",
  nb: "Norwegian • Hei",
  fi: "Finnish • Moi",
  cs: "Czech • Ahoj",
  sk: "Slovak • Ahoj",
  hu: "Hungarian • Szia",
  ro: "Romanian • Salut",
  hr: "Croatian • Bok",
  ca: "Catalan • Hola",
  id: "Indonesian • Halo",
  ms: "Malay • Hai",
  bg: "Bulgarian • Здравей",
  kk: "Kazakh • Сәлем",
};

const CUSTOM_ORDER = [
  "en",
  "hi",
  "ja",
  "ko",
  "fr",
  "de",
  "es",
  "it",
  "pt",
  "ru",
  "zh-Hans",
  "zh-Hant",
  "el",
  "th",
  "vi",
  "tr",
];

function formatLanguage(id: string): string {
  const normalized = id.replace(/^hello[-_]?/i, "").toLowerCase();
  if (!normalized) return "English";
  return (
    LANGUAGE_LABELS[normalized] ??
    normalized
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export async function GET() {
  try {
    const svgDir = path.join(process.cwd(), "public", "assets", "svg");
    const jsonDir = path.join(process.cwd(), "public", "assets", "json");

    const discovered = new Map<string, DiscoveredSVGAsset>();

    // Prefer JSON Bezier stroke files when present (ultra-smooth continuous strokes),
    // and also pick up any SVG files.
    if (fs.existsSync(svgDir)) {
      for (const file of fs.readdirSync(svgDir)) {
        if (!file.endsWith(".svg")) continue;
        const base = file.replace(/\.svg$/i, "");
        const code = base.replace(/^hello-?/i, "") || "en";
        discovered.set(code.toLowerCase(), {
          id: base.toLowerCase(),
          language: formatLanguage(base),
          filename: file,
          type: "svg",
        });
      }
    }

    if (fs.existsSync(jsonDir)) {
      for (const file of fs.readdirSync(jsonDir)) {
        if (!file.endsWith(".json") || file === "hello.json") continue;
        const base = file.replace(/\.json$/i, "");
        const code = base.replace(/^hello-?/i, "") || "en";
        if (!discovered.has(code.toLowerCase())) {
          discovered.set(code.toLowerCase(), {
            id: base.toLowerCase(),
            language: formatLanguage(base),
            filename: file,
            type: "json",
          });
        }
      }
    }

    const allAssets = Array.from(discovered.entries());
    const ordered: DiscoveredSVGAsset[] = [];

    for (const code of CUSTOM_ORDER) {
      const match = discovered.get(code.toLowerCase());
      if (match) ordered.push(match);
    }

    for (const [key, asset] of allAssets) {
      if (!CUSTOM_ORDER.some((c) => c.toLowerCase() === key)) {
        ordered.push(asset);
      }
    }

    return NextResponse.json({ assets: ordered });
  } catch (error) {
    console.error("Error auto-discovering hello assets:", error);
    return NextResponse.json({ assets: [] }, { status: 500 });
  }
}