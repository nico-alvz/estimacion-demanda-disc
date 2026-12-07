"use client";

import { useState } from "react";
import Encabezado from "./encabezado";
import MarcoModulo from "./marco_modulo";

// El encabezado y el marco del módulo comparten el periodo: el que elige el módulo es el que muestra el encabezado.
export default function PantallaModulo({ ruta, titulo, subtitulo, periodo_inicial, src }) {
  const [periodo, setPeriodo] = useState(periodo_inicial);
  return (
    <>
      <Encabezado ruta={ruta} titulo={titulo} subtitulo={subtitulo} periodo={periodo} />
      <MarcoModulo src={src} titulo={titulo} al_cambiar_periodo={setPeriodo} />
    </>
  );
}
