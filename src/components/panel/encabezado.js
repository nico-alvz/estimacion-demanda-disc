"use client";

import styles from "../../styles/panel.module.css";
import { avisar_demo } from "./aviso_demo";

// El encabezado de las páginas del panel (src/components/panel/encabezado_pagina.js de DISC Scheduling), con los datos de
// la cuenta de demostración fijos: el Encargado Docente, administrador, en el DISC. El periodo es el que está mirando el
// módulo. Dos diferencias con la plataforma: la marca «Datos ficticios» junto a la ruta, siempre visible, y «Cerrar sesión»,
// que no cierra nada: las dos muestran el aviso de la demostración.
export default function Encabezado({ ruta, titulo, subtitulo, periodo }) {
  return (
    <header className={styles.encabezado}>
      <div className={styles.titulos}>
        <div className={styles.rutaDemo}>
          <span className={styles.ruta}>{ruta}</span>
          <button type="button" className={styles.marcaDemo} onClick={avisar_demo}>
            Datos ficticios
          </button>
        </div>
        <h1 className={styles.titulo}>{titulo}</h1>
        <p className={styles.subtitulo}>{subtitulo}</p>
      </div>

      <div className={styles.periodoUsuario}>
        <div className={styles.pildora}>
          <span className={styles.pildoraEtiqueta}>Departamento:</span> <span className={styles.pildoraValor}>DISC</span>{" "}
          <span className={styles.fijo}>(fijo)</span>
        </div>
        <div className={styles.pildora}>
          <span className={styles.pildoraEtiqueta}>Periodo:</span> <span className={styles.pildoraValor}>{periodo}</span>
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
