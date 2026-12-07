"use client";

import { useEffect, useRef, useState } from "react";

// El aviso de la demostración: aparece al entrar (una vez por pestaña, para que se sepa desde el principio que los datos
// son ficticios) y al abrir cualquier otra sección del menú, el logo o «Cerrar sesión», que en el sistema completo llevan
// a otras pantallas.
const EVENTO = "demo:otra-seccion";

export function avisar_demo() {
  window.dispatchEvent(new Event(EVENTO));
}

const fondo = {
  position: "fixed", inset: 0, background: "rgba(17, 24, 39, 0.45)", display: "grid", placeItems: "center", zIndex: 1000,
  padding: 16,
};
const caja = {
  maxWidth: 460, background: "var(--c-surface, #fff)", color: "var(--c-text, #1b1f2a)", borderRadius: 12, padding: "22px 24px",
  boxShadow: "0 18px 48px rgba(0, 0, 0, 0.25)", border: "1px solid var(--c-border, #d5dbe5)",
};

export default function AvisoDemo() {
  const [abierto, setAbierto] = useState(false);
  const boton = useRef(null);
  const origen = useRef(null); // el elemento que tenía el foco al abrir: lo recupera al cerrar
  const cerrar = () => {
    setAbierto(false);
    origen.current?.focus?.();
  };
  useEffect(() => {
    const abrir = () => {
      origen.current = document.activeElement;
      setAbierto(true);
    };
    window.addEventListener(EVENTO, abrir);
    // con el almacenamiento bloqueado (cookies apagadas, algunos modos privados) se muestra igual, en cada visita
    let visto = false;
    try {
      visto = Boolean(window.sessionStorage.getItem("demo:aviso-visto"));
      window.sessionStorage.setItem("demo:aviso-visto", "1");
    } catch {
      visto = false;
    }
    if (!visto) abrir();
    return () => window.removeEventListener(EVENTO, abrir);
  }, []);
  useEffect(() => {
    if (!abierto) return undefined;
    boton.current?.focus();
    const tecla = (e) => {
      if (e.key === "Escape") cerrar();
      else if (e.key === "Tab" || e.key === "/") {
        e.preventDefault(); // el foco se queda en el aviso: su único control es «Entendido»
        e.stopPropagation();
        boton.current?.focus();
      }
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [abierto]);
  if (!abierto) return null;
  return (
    <div style={fondo} onClick={cerrar}>
      <div style={caja} role="dialog" aria-modal="true" aria-labelledby="aviso-demo-titulo" onClick={(e) => e.stopPropagation()}>
        <h2 id="aviso-demo-titulo" style={{ margin: "0 0 8px", fontSize: 18 }}>
          Esta página es una demostración con datos ficticios
        </h2>
        <p style={{ margin: "0 0 10px", lineHeight: 1.5 }}>
          Muestra solo el módulo de <strong>estimación de demanda</strong> de DISC Scheduling, con datos ficticios. No incluye el
          sistema completo: las demás secciones del menú (horarios, mesa de trabajo, finanzas y administración) no están
          disponibles aquí.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            ref={boton}
            type="button"
            onClick={cerrar}
            style={{
              font: "inherit", fontWeight: 600, padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer",
              background: "var(--c-brand, #326691)", color: "#fff",
            }}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
