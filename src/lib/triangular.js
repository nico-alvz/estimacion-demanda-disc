// Estimación de inscritos de una asignatura con una distribución triangular: mínimo (a), más probable (c) y máximo (b).
//
// Con qué se arma, por asignatura (lo entrega la plataforma en GET /proyeccion/datos):
// - lo más probable (c) es el promedio de los inscritos de los periodos anteriores que trae la planilla;
// - el mínimo y el máximo son c menos y más MARGEN inscritos (el mínimo no baja de 0);
// - el cupo sugerido es el P90 redondeado hacia arriba.
//
// Las proyecciones no entran al cálculo:
// - ARGOS se deja fuera: no sabemos qué mide y en la planilla de 2026 venía en general muy sobre los inscritos;
// - la Proyección del Encargado Docente solo se compara: si se aleja de la historia más que AVISO_PROYECCION, se avisa,
//   porque en esos cursos la historia erró más (16 inscritos en promedio, contra 4,7 de la Proyección) y conviene
//   revisarlos a mano.
//
// Calibración con la planilla de 2026, dejando cada curso fuera al calibrar (15 cursos con una sola cátedra y las dos
// historias): el real de 202620 cayó entre P10 y P90 en 12 de 15, y en ninguno superó el cupo sugerido. Son pocos cursos:
// ayuda a fijar el cupo, no lo predice.

export const MARGEN = 24; // inscritos hacia cada lado de lo más probable
export const PERCENTIL_CUPO = 0.9; // el cupo sugerido cubre la demanda en 9 de cada 10 casos
export const AVISO_PROYECCION = 0.5; // la Proyección se aleja más de un 50 % del promedio histórico

// El valor x tal que P(X <= x) = u, para la triangular (a, c, b).
export function cuantil({ a, c, b }, u) {
  if (b <= a) return a;
  const corte = (c - a) / (b - a);
  return u < corte ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c));
}

// La densidad en x (para dibujar el triángulo).
export function densidad({ a, c, b }, x) {
  if (x < a || x > b || b <= a) return 0;
  return x <= c ? (2 * (x - a)) / ((b - a) * (c - a || 1)) : (2 * (b - x)) / ((b - a) * (b - c || 1));
}

// La estimación de una asignatura, o null si no tiene inscritos de periodos anteriores.
//   { a, c, b, p10, p50, p90, cupo_sugerido, historial: [{ periodo, inscritos }], proyeccion, argos,
//     un_solo_periodo, proyeccion_distinta }
export function estimar(asignatura, { margen = MARGEN } = {}) {
  const historial = [...(asignatura.historial ?? [])]
    .filter((h) => Number.isFinite(h.inscritos))
    .sort((x, y) => String(x.periodo).localeCompare(String(y.periodo)));
  if (!historial.length) return null;
  const externas = asignatura.externas ?? {};
  const proyeccion = Number.isFinite(externas.encargado_docente) ? externas.encargado_docente : null;
  const argos = Number.isFinite(externas.argos) ? externas.argos : null;

  const c = historial.reduce((s, h) => s + h.inscritos, 0) / historial.length;
  const t = { a: Math.max(0, c - margen), c, b: c + margen };
  const p90 = cuantil(t, PERCENTIL_CUPO);
  return {
    ...t,
    p10: cuantil(t, 0.1),
    p50: cuantil(t, 0.5),
    p90,
    cupo_sugerido: Math.ceil(p90),
    historial,
    proyeccion,
    argos,
    un_solo_periodo: historial.length === 1,
    proyeccion_distinta: proyeccion !== null && Math.abs(proyeccion - c) > AVISO_PROYECCION * Math.max(c, 1),
  };
}
