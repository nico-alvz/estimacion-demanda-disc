"use client";

import { useEffect, useMemo, useState } from "react";
import { nombre_periodo } from "../lib/periodos";
import { AVISO_PROYECCION, MARGEN, densidad, estimar } from "../lib/triangular";
import styles from "../styles/modulo.module.css";

// La misma página del módulo (src/app/page.js del módulo en la plataforma), con los periodos ya cargados: elegir otro
// periodo no recarga la página. Cambios respecto del módulo: la Proyección del Encargado Docente va en cada fila, junto al
// promedio histórico; el periodo elegido se le avisa al panel para que su encabezado diga el mismo; y en el triángulo las
// etiquetas no se montan ni se salen del borde.

const entero = (x) => Math.round(x).toLocaleString("es-CL");

export default function Estimacion({ periodos }) {
  const ordenados = useMemo(() => [...periodos].sort((x, y) => String(y.codigo).localeCompare(String(x.codigo))), [periodos]);
  const [periodo_id, setPeriodoId] = useState(String(ordenados[0]?.id ?? ""));
  const periodo = ordenados.find((p) => String(p.id) === periodo_id) ?? ordenados[0];
  const codigo = periodo?.codigo;
  useEffect(() => {
    if (codigo === undefined || window.parent === window) return;
    window.parent.postMessage({ tipo: "modulo-periodo", etiqueta: nombre_periodo(codigo) }, window.location.origin);
  }, [codigo]);
  if (!periodo) return <p className={styles.aviso}>No hay periodos para estimar.</p>;

  const estimadas = periodo.asignaturas
    .map((a) => ({ ...a, e: estimar(a) }))
    .filter((a) => a.e)
    .sort((x, y) => (y.e.cupo_sugerido - (y.cupo ?? 0)) - (x.e.cupo_sugerido - (x.cupo ?? 0)));
  const cortas = estimadas.filter((a) => a.cupo !== null && a.cupo < a.e.cupo_sugerido);
  const sin_datos = periodo.asignaturas.length - estimadas.length;
  const distintas = estimadas.filter((a) => a.e.proyeccion_distinta).length;

  return (
    <>
      <section className={styles.tarjeta} aria-labelledby="titulo">
        <div className={styles.encabezado}>
          <div>
            <h1 id="titulo" className={styles.titulo}>
              Inscritos esperados en {nombre_periodo(periodo.codigo)}
            </h1>
            <p className={styles.nota}>
              Con los inscritos de periodos anteriores que trae la planilla. La Proyección del Encargado Docente va al lado
              en cada asignatura para leerlas juntas, pero no entra al cálculo.
            </p>
          </div>
          {ordenados.length > 1 ? (
            <div className={styles.selector}>
              <label htmlFor="periodo">Periodo</label>
              <select id="periodo" value={String(periodo.id)} onChange={(e) => setPeriodoId(e.target.value)}>
                {ordenados.map((p) => (
                  <option key={p.id} value={p.id}>
                    {nombre_periodo(p.codigo)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        <dl className={styles.cifras}>
          <div>
            <dt>Asignaturas estimadas</dt>
            <dd>{estimadas.length}</dd>
          </div>
          <div data-tono={cortas.length ? "aviso" : undefined}>
            <dt>Cupo actual bajo el sugerido</dt>
            <dd>{cortas.length}</dd>
          </div>
          <div data-tono={distintas ? "aviso" : undefined}>
            <dt>Con la Proyección lejos de la historia</dt>
            <dd>{distintas}</dd>
          </div>
          <div>
            <dt>Sin inscritos anteriores</dt>
            <dd>{sin_datos}</dd>
          </div>
        </dl>
        {sin_datos ? (
          <p className={styles.nota}>
            {sin_datos === 1
              ? "La asignatura sin inscritos anteriores no se estima"
              : `Las ${sin_datos} asignaturas sin inscritos anteriores no se estiman`}
            : la planilla no trae cuántos se inscribieron en los periodos pasados.
          </p>
        ) : null}
      </section>

      <section className={styles.tarjeta} aria-labelledby="titulo-tabla">
        <h2 id="titulo-tabla" className={styles.subtitulo}>
          Por asignatura
        </h2>
        <p className={styles.nota}>
          Primero las que más cupo necesitarían. Según el modelo, el cupo sugerido cubre la demanda en 9 de cada 10 casos
          (percentil 90): es una referencia, no una garantía. Abra una fila para ver su distribución.
        </p>
        <ul className={styles.lista}>
          {estimadas.map((a) => (
            <li key={`${periodo.id}-${a.id}`}>
              <Fila a={a} />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.tarjeta} aria-labelledby="titulo-metodo">
        <h2 id="titulo-metodo" className={styles.subtitulo}>
          Cómo se calcula
        </h2>
        <ol className={styles.metodo}>
          <li>
            <strong>Lo más probable</strong> es el promedio de los inscritos de los periodos anteriores que trae la planilla.
          </li>
          <li>
            <strong>El mínimo y el máximo</strong> son ese promedio menos y más {MARGEN} inscritos (el mínimo no baja de 0).
            Con esos tres números se arma una <strong>distribución triangular</strong>: la demanda puede caer en cualquier
            punto entre el mínimo y el máximo, y es más probable cuanto más cerca está del promedio.
          </li>
          <li>
            <strong>P10, P50 y P90</strong>: hay un 10 %, un 50 % y un 90 % de probabilidad de que los inscritos no pasen de ese
            número. El cupo sugerido es el P90 redondeado hacia arriba.
          </li>
          <li>
            <strong>Datos mínimos:</strong> un periodo anterior con inscritos. La especificación de requisitos propone pedir tres
            semestres y usar el menor y el mayor del historial como mínimo y máximo, pero la planilla trae a lo más dos
            semestres por asignatura: con ese criterio no se estimaría ninguna, y con dos datos el rango sería solo la
            distancia entre ellos. Por eso el margen es fijo, mientras ese criterio siga propuesto.
          </li>
          <li>
            <strong>Las proyecciones no se usan en el cálculo.</strong> La de ARGOS no está claro qué mide y venía muy por sobre
            los inscritos. La del Encargado Docente se compara con la historia: si se aleja más de un{" "}
            {Math.round(AVISO_PROYECCION * 100)} %, la asignatura se marca para revisarla.
          </li>
        </ol>
        <p className={styles.nota}>
          En la plataforma, el margen de {MARGEN} se calibró con la planilla real del departamento (que no se publica): el
          inscrito real quedó entre P10 y P90 en 12 de 15 asignaturas y en ninguna superó el cupo sugerido. Pero el promedio
          histórico se alejó más del real que la Proyección del Encargado Docente: son pocas asignaturas, y el resultado ayuda
          a fijar el cupo junto con esa Proyección, no la reemplaza.
        </p>
      </section>
    </>
  );
}

function Fila({ a }) {
  const { e } = a;
  const falta = a.cupo !== null && a.cupo < e.cupo_sugerido;
  return (
    <details className={styles.fila}>
      <summary>
        <span className={styles.asignatura}>
          <strong>{a.codigo ?? "Sin código"}</strong> {a.nombre}
          {e.proyeccion_distinta ? <span className={styles.marcaAviso}>Proyección lejos de la historia</span> : null}
        </span>
        <span className={styles.valor}>
          <small>Promedio histórico</small>
          {entero(e.c)}
        </span>
        <span className={styles.valor} data-tono={e.proyeccion_distinta ? "aviso" : undefined}>
          <small>Proyección del Encargado</small>
          {e.proyeccion !== null ? entero(e.proyeccion) : "Sin proyección"}
        </span>
        <span className={styles.valor}>
          <small>P10 a P90</small>
          {entero(e.p10)} a {entero(e.p90)}
        </span>
        <span className={styles.valor}>
          <small>Cupo actual</small>
          {a.cupo ?? "Sin cupo"}
        </span>
        <span className={styles.valor} data-tono={falta ? "aviso" : undefined}>
          <small>Cupo sugerido</small>
          {e.cupo_sugerido}
        </span>
      </summary>
      <div className={styles.detalle}>
        <Triangulo e={e} cupo={a.cupo} />
        <div>
          <p className={styles.nota}>Inscritos de periodos anteriores, con los que se calcula:</p>
          <ul className={styles.puntos}>
            {e.historial.map((h) => (
              <li key={h.periodo}>
                {nombre_periodo(h.periodo)} ({h.periodo}): <strong>{h.inscritos}</strong>
              </li>
            ))}
          </ul>
          {e.un_solo_periodo ? (
            <p className={styles.nota}>Hay un solo periodo anterior: el promedio es ese único valor.</p>
          ) : null}
          <p className={styles.nota}>
            Mínimo {entero(e.a)}, máximo {entero(e.b)}. P50: {entero(e.p50)}. En el gráfico, los puntos llenos son los
            inscritos anteriores{e.proyeccion !== null ? " y el círculo vacío es la Proyección" : ""}.
          </p>
          {e.proyeccion !== null ? (
            <p className={styles.nota} data-tono={e.proyeccion_distinta ? "aviso" : undefined}>
              Proyección del Encargado Docente: <strong>{e.proyeccion}</strong>.{" "}
              {e.proyeccion_distinta
                ? `Se aleja más de un ${Math.round(AVISO_PROYECCION * 100)} % del promedio histórico (${entero(e.c)}). Revise el cupo con el Encargado Docente: en los casos así de 2026, la Proyección acertó más que la historia.`
                : "Está cerca de la historia: no se usa en el cálculo, solo se compara."}
            </p>
          ) : null}
          {e.argos !== null ? (
            <p className={styles.nota}>
              ARGOS: {e.argos}. No se usa: no está claro qué mide.
            </p>
          ) : null}
        </div>
      </div>
    </details>
  );
}

// El triángulo de la distribución, con P10, P50 y P90, los datos de la asignatura y el cupo actual.
const ANCHO_LETRA = 5.8; // ancho aproximado de una cifra o letra del texto del gráfico (10 px)
const ancho_texto = (s) => s.length * ANCHO_LETRA;

// Ubica las etiquetas de P10, P50 y P90 bajo el eje. Cada una va centrada en su marca, sin salirse del gráfico. Si choca con
// la anterior de su fila, baja a la fila siguiente: pasa cuando los percentiles quedan muy juntos, en las asignaturas
// grandes.
function ubicar_etiquetas(marcas, x, W) {
  const fin_de_fila = [];
  return marcas.map(([nombre, v]) => {
    const texto = `${nombre} ${entero(v)}`;
    const mitad = ancho_texto(texto) / 2;
    const centro = Math.min(Math.max(x(v), mitad + 1), W - mitad - 1);
    let fila = fin_de_fila.findIndex((fin) => centro - mitad >= fin + 4);
    if (fila === -1) fila = fin_de_fila.length;
    fin_de_fila[fila] = centro + mitad;
    return { nombre, v, texto, centro, fila };
  });
}

function Triangulo({ e, cupo }) {
  const W = 360, M = 16, EJE = 112, ALTO_FILA = 12;
  const hasta = Math.max(e.b, cupo ?? 0, e.proyeccion ?? 0) * 1.05;
  const x = (v) => M + ((W - 2 * M) * v) / hasta;
  const tope = densidad(e, e.c) || 2 / (e.b - e.a); // con promedio 0 (c = a) la densidad en c es 0: se usa la altura del triángulo
  const y = (d) => EJE - ((EJE - 20) * d) / tope;
  const etiquetas = ubicar_etiquetas(
    [
      ["P10", e.p10],
      ["P50", e.p50],
      ["P90", e.p90],
    ],
    x,
    W,
  );
  const H = EJE + 28 + ALTO_FILA * Math.max(...etiquetas.map((t) => t.fila));
  const texto_cupo = `Cupo actual ${cupo}`;
  // la etiqueta del cupo va a la derecha de su línea; si ahí no cabe, a la izquierda
  const cupo_a_la_izquierda = cupo != null && x(cupo) + 4 + ancho_texto(texto_cupo) > W;
  return (
    <svg className={styles.grafico} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Distribución entre ${entero(e.a)} y ${entero(e.b)} inscritos, con lo más probable en ${entero(e.c)}`}>
      <line x1={M} x2={W - M} y1={EJE} y2={EJE} className={styles.eje} />
      <polygon points={`${x(e.a)},${y(0)} ${x(e.c)},${y(tope)} ${x(e.b)},${y(0)}`} className={styles.area} />
      {etiquetas.map((t) => (
        <g key={t.nombre}>
          <line x1={x(t.v)} x2={x(t.v)} y1={y(densidad(e, t.v))} y2={EJE} className={styles.marca} />
          <text x={t.centro} y={EJE + 16 + ALTO_FILA * t.fila} textAnchor="middle" className={styles.texto}>
            {t.texto}
          </text>
        </g>
      ))}
      {e.historial.map((h) => (
        <circle key={h.periodo} cx={x(h.inscritos)} cy={EJE} r={4} className={styles.punto}>
          <title>{`Inscritos ${h.periodo}: ${h.inscritos}`}</title>
        </circle>
      ))}
      {e.proyeccion !== null ? (
        <circle cx={x(e.proyeccion)} cy={EJE} r={5} className={styles.puntoProyeccion}>
          <title>{`Proyección del Encargado Docente: ${e.proyeccion} (no se usa en el cálculo)`}</title>
        </circle>
      ) : null}
      {cupo !== null && cupo !== undefined ? (
        <g>
          <line x1={x(cupo)} x2={x(cupo)} y1={8} y2={EJE} className={styles.cupo} />
          <text
            x={x(cupo)}
            y={8}
            dx={cupo_a_la_izquierda ? -4 : 4}
            dy={4}
            textAnchor={cupo_a_la_izquierda ? "end" : "start"}
            className={styles.texto}
          >
            {texto_cupo}
          </text>
        </g>
      ) : null}
    </svg>
  );
}
