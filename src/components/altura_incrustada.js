"use client";

import { useEffect } from "react";

// Dentro del panel de la plataforma, el módulo se muestra en un marco: cada vez que cambia su alto se lo avisa a la página
// que lo contiene (mismo origen), para que el marco crezca y no haya una segunda barra de desplazamiento.
export default function AlturaIncrustada() {
  useEffect(() => {
    if (window.parent === window) return undefined;
    // el alto del contenido (body), no el del documento: documentElement.scrollHeight nunca baja del alto del marco, y el
    // marco no podría achicarse al cerrar una fila o cambiar de periodo
    const avisar = () =>
      window.parent.postMessage(
        { tipo: "modulo-altura", altura: Math.ceil(document.body.getBoundingClientRect().height) },
        window.location.origin,
      );
    const observador = new ResizeObserver(avisar);
    observador.observe(document.body);
    avisar();
    return () => observador.disconnect();
  }, []);
  return null;
}
