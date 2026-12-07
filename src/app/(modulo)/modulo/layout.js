import AlturaIncrustada from "../../../components/altura_incrustada";
import { inter } from "../../../lib/fuentes";
import styles from "../../../styles/modulo.module.css";

const BASE = process.env.RUTA_BASE ?? "";

export const metadata = { title: "Estimación de demanda | DISC Scheduling" };

// El layout del módulo (src/app/layout.js de modulo-prediccion-demanda): sin menú ni encabezado propios, los pone el panel.
// Avisa su alto al marco que lo contiene.
export default function RaizModulo({ children }) {
  return (
    <html lang="es" className={inter.variable}>
      <head>
        <link rel="stylesheet" href={`${BASE}/kit/tema.css`} />
      </head>
      <body className={styles.cuerpo}>
        {children}
        <AlturaIncrustada />
      </body>
    </html>
  );
}
