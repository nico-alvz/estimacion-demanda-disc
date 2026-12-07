import "../../styles/globals.css";

const BASE = process.env.RUTA_BASE ?? "";

export const metadata = {
  title: "Estimación de demanda | DISC Scheduling",
  description:
    "Demostración pública, con datos ficticios, del módulo de DISC Scheduling que estima los inscritos de cada asignatura y sugiere su cupo.",
  icons: { icon: [{ url: `${BASE}/panel/icono-disc.png`, type: "image/png", sizes: "192x192" }] },
};

export default function RaizPanel({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="stylesheet" href={`${BASE}/kit/tema.css`} />
      </head>
      <body>{children}</body>
    </html>
  );
}
