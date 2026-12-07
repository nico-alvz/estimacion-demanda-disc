import localFont from "next/font/local";

// Las fuentes del panel de la plataforma (src/lib/fuentes.js de DISC Scheduling): Inter para el texto e Iosevka Charon
// para los títulos. Licencias en src/fonts/*/OFL.txt.
export const inter = localFont({
  src: [
    { path: "../fonts/inter/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/inter/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/inter/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/inter/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
});

export const iosevka_charon = localFont({
  src: [{ path: "../fonts/iosevka-charon-mono/iosevka-charon-mono-latin-700-normal.woff2", weight: "700", style: "normal" }],
  variable: "--font-titulo",
  display: "swap",
});
