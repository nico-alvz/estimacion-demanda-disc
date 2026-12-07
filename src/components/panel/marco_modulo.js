"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "../../styles/panel.module.css";

const ALTO_INICIAL = 480;

// El contenido de un módulo externo, en un marco del mismo origen. El módulo avisa su alto (postMessage «modulo-altura») y
// el marco crece con él, así la página tiene una sola barra de desplazamiento. Solo se aceptan avisos de este marco. Como el
// primer aviso puede llegar antes de que esta página escuche, también se mide el marco al cargar (mismo origen).
export default function MarcoModulo({ src, titulo }) {
  const marco = useRef(null);
  const [alto, setAlto] = useState(ALTO_INICIAL);
  const medir = useCallback(() => {
    const cuerpo = marco.current?.contentDocument?.body;
    if (cuerpo) setAlto(Math.max(120, Math.ceil(cuerpo.getBoundingClientRect().height)));
  }, []);
  useEffect(() => {
    const recibir = (e) => {
      if (e.origin !== window.location.origin || e.source !== marco.current?.contentWindow) return;
      if (e.data?.tipo === "modulo-altura" && Number.isFinite(e.data.altura)) setAlto(Math.max(120, Math.ceil(e.data.altura)));
    };
    window.addEventListener("message", recibir);
    if (marco.current?.contentDocument?.readyState === "complete") medir();
    return () => window.removeEventListener("message", recibir);
  }, [medir]);
  return <iframe ref={marco} src={src} title={titulo} className={styles.marcoModulo} style={{ height: alto }} onLoad={medir} />;
}
