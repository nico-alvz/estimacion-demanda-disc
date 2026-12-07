import localFont from "next/font/local";

// Inter, la misma fuente de la plataforma, servida por el propio módulo: el kit la nombra, pero la plataforma la carga con
// un nombre interno que el módulo no ve, y sin esto el navegador usaría su fuente por defecto. Sin Google Fonts, para que
// ni la compilación ni el módulo necesiten internet. Licencia: src/fonts/inter/OFL.txt.
export const inter = localFont({
  src: [
    { path: "../fonts/inter/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/inter/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--fuente-modulo",
  display: "swap",
});
