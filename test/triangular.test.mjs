import assert from "node:assert/strict";
import { test } from "node:test";
import { MARGEN, cuantil, densidad, estimar } from "../src/lib/triangular.js";

const cerca = (x, y, tol = 1e-9) => assert.ok(Math.abs(x - y) <= tol, `${x} no es ${y}`);
const historia = (...valores) => valores.map(([periodo, inscritos]) => ({ periodo, inscritos }));

test("los cuantiles de la triangular simétrica caen donde corresponde", () => {
  const t = { a: 0, c: 50, b: 100 };
  cerca(cuantil(t, 0.5), 50);
  cerca(cuantil(t, 0), 0);
  cerca(cuantil(t, 1), 100);
  cerca(cuantil(t, 0.1), Math.sqrt(0.1 * 100 * 50));
  assert.ok(cuantil(t, 0.1) < cuantil(t, 0.5) && cuantil(t, 0.5) < cuantil(t, 0.9));
});

test("la densidad integra 1 y es cero fuera del rango", () => {
  const t = { a: 10, c: 25, b: 60 };
  let area = 0;
  for (let x = 10; x < 60; x += 0.01) area += densidad(t, x + 0.005) * 0.01;
  cerca(area, 1, 1e-3);
  assert.equal(densidad(t, 5), 0);
  assert.equal(densidad(t, 61), 0);
});

test("lo más probable es el promedio histórico y el rango es fijo a cada lado", () => {
  const e = estimar({ historial: historia(["202520", 27], ["202610", 31]) });
  cerca(e.c, 29);
  cerca(e.a, 29 - MARGEN);
  cerca(e.b, 29 + MARGEN);
  assert.ok(e.p10 < e.p50 && e.p50 < e.p90 && e.cupo_sugerido === Math.ceil(e.p90));
  assert.equal(e.un_solo_periodo, false);
});

test("las proyecciones no mueven el cálculo, aunque ARGOS venga muy alto y la Proyección muy baja", () => {
  const sin = estimar({ historial: historia(["202520", 27], ["202610", 31]) });
  const con = estimar({ historial: historia(["202520", 27], ["202610", 31]), externas: { argos: 115, encargado_docente: 8 } });
  assert.equal(con.cupo_sugerido, sin.cupo_sugerido);
  assert.ok(con.cupo_sugerido < 60, `cupo ${con.cupo_sugerido}`);
  assert.equal(con.argos, 115);
  assert.equal(con.proyeccion, 8);
});

test("avisa solo cuando la Proyección se aleja más de la mitad de la historia", () => {
  const h = historia(["202520", 27], ["202610", 31]);
  assert.equal(estimar({ historial: h, externas: { encargado_docente: 8 } }).proyeccion_distinta, true);
  assert.equal(estimar({ historial: h, externas: { encargado_docente: 34 } }).proyeccion_distinta, false);
  assert.equal(estimar({ historial: h }).proyeccion_distinta, false);
});

test("sin inscritos anteriores no hay estimación, aunque haya proyecciones", () => {
  assert.equal(estimar({ historial: [], externas: { argos: 50, encargado_docente: 40 } }), null);
  assert.equal(estimar({}), null);
});

test("con un solo periodo se estima igual y se marca, y el mínimo nunca es negativo", () => {
  const e = estimar({ historial: historia(["202610", 5]) });
  assert.equal(e.un_solo_periodo, true);
  assert.equal(e.a, 0);
  assert.ok(e.p10 >= 0);
});
