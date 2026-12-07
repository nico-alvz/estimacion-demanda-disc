"use client";

import styles from "../../styles/panel.module.css";
import { avisar_demo } from "./aviso_demo";

// El encabezado de las páginas del panel (src/components/panel/encabezado_pagina.js de DISC Scheduling), con los datos de
// la cuenta de demostración fijos: el Encargado Docente, administrador, en el DISC. «Cerrar sesión» muestra el aviso.
export default function Encabezado({ ruta, titulo, subtitulo }) {
  return (
    <header className={styles.encabezado}>
      <div className={styles.titulos}>
        <span className={styles.ruta}>{ruta}</span>
        <h1 className={styles.titulo}>{titulo}</h1>
        <p className={styles.subtitulo}>{subtitulo}</p>
      </div>

      <div className={styles.periodoUsuario}>
        <div className={styles.pildora}>
          <span className={styles.pildoraEtiqueta}>Departamento:</span> <span className={styles.pildoraValor}>DISC</span>{" "}
          <span className={styles.fijo}>(fijo)</span>
        </div>
        <div className={styles.pildora}>
          <span className={styles.pildoraEtiqueta}>Periodo:</span> <span className={styles.pildoraValor}>2.º semestre 2026</span>
        </div>
        <div className={styles.usuario}>
          <span className={styles.avatar} title="Encargado Docente">
            ED
          </span>
          <div className={styles.datosUsuario}>
            <span className={styles.pildoraValor}>Administrador</span>
            <button type="button" className={styles.cerrarSesion} onClick={avisar_demo}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
