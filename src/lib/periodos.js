// El nombre de un periodo a partir de su código: 202610 es el primer semestre de 2026 y 202620 el segundo.
export const nombre_periodo = (codigo) => {
  const t = String(codigo);
  return t.endsWith("10") ? `1.er semestre ${t.slice(0, 4)}` : t.endsWith("20") ? `2.º semestre ${t.slice(0, 4)}` : t;
};

// El periodo que se abre primero: el más nuevo.
export const mas_nuevo = (periodos) => [...periodos].sort((x, y) => String(y.codigo).localeCompare(String(x.codigo)))[0];
