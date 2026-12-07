// Genera los datos ficticios de la demostración (src/datos/periodos.json). Todo es inventado: los códigos, los inscritos, los
// cupos y las proyecciones. Tienen la misma forma que entrega la plataforma en GET /proyeccion/datos, así la página es la
// misma que la del módulo. Con la semilla fija, cada vez sale lo mismo.
//
// Uso: npm run datos

import { writeFileSync } from "node:fs";

// Generador pseudoaleatorio con semilla (mulberry32): reproducible y sin dependencias.
function azar(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = azar(2026);
const entre = (a, b) => a + r() * (b - a);
const a_5 = (x) => Math.max(5, Math.round(x / 5) * 5);

// Asignaturas de un plan de computación cualquiera, con la demanda base inventada.
const ASIGNATURAS = [
  ["Introducción a la Programación", 95],
  ["Programación Orientada a Objetos", 80],
  ["Estructuras de Datos", 72],
  ["Matemáticas Discretas", 70],
  ["Bases de Datos", 64],
  ["Arquitectura de Computadores", 58],
  ["Sistemas Operativos", 55],
  ["Redes de Computadores", 52],
  ["Ingeniería de Software", 50],
  ["Análisis de Algoritmos", 47],
  ["Desarrollo Web", 44],
  ["Computación Gráfica", 30],
  ["Inteligencia Artificial", 42],
  ["Aprendizaje Automático", 36],
  ["Seguridad Informática", 33],
  ["Compiladores", 26],
  ["Sistemas Distribuidos", 28],
  ["Gestión de Proyectos de Software", 40],
  ["Interacción Humano Computador", 24],
  ["Taller de Integración", 38],
];
// Electivas que se abren por primera vez en el segundo periodo: no tienen inscritos anteriores y no se estiman.
const NUEVAS = ["Computación Cuántica", "Ciencia de Datos Aplicada"];

const PERIODOS = [
  { id: 1, codigo: "202610", historia: ["202510", "202520"] },
  { id: 2, codigo: "202620", historia: ["202520", "202610"] },
];

// Los inscritos de cada asignatura en cada periodo pasado (con tendencia y ruido), compartidos entre los dos periodos.
const inscritos = new Map();
ASIGNATURAS.forEach(([nombre, base], i) => {
  const tendencia = entre(-0.06, 0.08);
  const serie = {};
  ["202510", "202520", "202610"].forEach((p, k) => {
    serie[p] = Math.max(4, Math.round(base * (1 + tendencia * k) + entre(-9, 9)));
  });
  inscritos.set(i, serie);
});

const periodos = PERIODOS.map(({ id, codigo, historia }, pi) => {
  const asignaturas = ASIGNATURAS.map(([nombre, base], i) => {
    const serie = inscritos.get(i);
    // dos asignaturas se dictaron por primera vez en 202520: en 202610 tienen un solo periodo anterior
    const desde_202520 = i === 11 || i === 16;
    const historial = historia.filter((p) => !(desde_202520 && p === "202510")).map((p) => ({ periodo: p, inscritos: serie[p] }));
    const promedio = historial.reduce((s, h) => s + h.inscritos, 0) / historial.length;
    // el cupo actual suele dejar holgura sobre el promedio; en algunas queda corto
    const cupo = a_5(i % 5 === 0 ? promedio * 0.9 : promedio + entre(14, 32));
    // la Proyección del Encargado Docente suele estar cerca; en tres casos se aleja mucho (se marcan para revisar)
    const lejos = (i + pi) % 7 === 3;
    const encargado_docente = Math.round(promedio * (lejos ? entre(1.6, 2.0) : entre(0.9, 1.12)));
    // ARGOS viene, en general, muy sobre los inscritos
    const argos = i % 3 === 0 ? Math.round(promedio * entre(1.3, 1.9)) : null;
    return {
      id: i + 1,
      codigo: `DEMO-${String(1000 + i * 7).padStart(5, "0")}`,
      nombre,
      cupo,
      historial,
      externas: { encargado_docente, argos },
    };
  });
  if (pi === 1) {
    NUEVAS.forEach((nombre, k) =>
      asignaturas.push({
        id: 100 + k,
        codigo: `DEMO-${String(2000 + k * 7).padStart(5, "0")}`,
        nombre,
        cupo: 30,
        historial: [],
        externas: { encargado_docente: 25 + k * 5, argos: null },
      }),
    );
  }
  return { id, codigo, departamento: "Departamento de demostración", asignaturas };
});

const salida = new URL("../src/datos/periodos.json", import.meta.url);
writeFileSync(salida, `${JSON.stringify({ aviso: "Datos ficticios, generados por scripts/generar_datos.mjs", periodos }, null, 1)}\n`);
console.log(`${periodos.length} periodos, ${periodos.reduce((s, p) => s + p.asignaturas.length, 0)} filas de asignaturas`);
