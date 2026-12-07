"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { filtrar_menu, resaltar } from "../../lib/busqueda_menu";
import styles from "../../styles/panel.module.css";
import { avisar_demo } from "./aviso_demo";

// Copia del menú lateral de DISC Scheduling (src/components/panel/menu_lateral.js) para la demostración pública. Cambia solo
// la navegación: la página abierta es siempre la del módulo, y cualquier otro enlace muestra el aviso de la demostración
// en vez de navegar. El buscador del menú funciona igual que en la plataforma.
export const ACTIVA = "/modulos/prediccion";
const BASE = process.env.RUTA_BASE ?? "";

function Enlace({ href, prefetch: _prefetch, onClick, children, ...resto }) {
  return (
    <a
      href={`${BASE}/`}
      onClick={(e) => {
        onClick?.(e);
        e.preventDefault(); // también con Ctrl, Cmd o Mayús: no hay otra página que abrir
        if (href !== ACTIVA) avisar_demo();
      }}
      onAuxClick={(e) => {
        e.preventDefault(); // clic del medio: tampoco abre una pestaña nueva
        if (href !== ACTIVA) avisar_demo();
      }}
      {...resto}
    >
      {children}
    </a>
  );
}

const editable = (el) => el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

function Lupa() {
  return (
    <svg className={styles.buscadorIcono} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="7" cy="7" r="4.75" />
      <path d="m10.5 10.5 3.25 3.25" />
    </svg>
  );
}

function Texto({ texto, consulta }) {
  return resaltar(texto, consulta).map((tramo, i) =>
    tramo.marca ? (
      <mark key={i} className={styles.coincidencia}>
        {tramo.texto}
      </mark>
    ) : (
      tramo.texto
    ),
  );
}

// Menú lateral. Queda fijo a la altura de la ventana y su lista se desplaza sola hasta la página actual, así el ítem marcado siempre
// se ve aunque el menú sea más largo que la pantalla. Arriba tiene un buscador: filtra por nombre, grupo y palabras clave (también
// las pestañas de Datos maestros), sin distinguir tildes ni mayúsculas. «/» lo enfoca desde cualquier parte de la página, Enter
// abre el primer resultado, las flechas recorren los resultados y Escape limpia la búsqueda.
export default function MenuLateral({ menu, inicio_href = "/inicio" }) {
  const pathname = ACTIVA;
  const [consulta, setConsulta] = useState("");
  const campo = useRef(null);
  const lista = useRef(null);
  const ya_ubicado = useRef(false);
  const id = useId();
  const id_lista = `${id}-lista`;

  const buscando = consulta.trim() !== "";
  const visible = useMemo(() => filtrar_menu(menu, consulta), [menu, consulta]);
  const resultados = visible.reduce((n, g) => n + g.items.length, 0);

  // un ítem cuya dirección contiene a la de otro visible (/restricciones y /restricciones/por-defecto, o Datos maestros y su
  // pestaña Salas mientras se busca) se marca solo si el otro no coincide
  const coincide = (href) => pathname === href || pathname.startsWith(`${href}/`);
  const direcciones = visible.flatMap(({ items }) => items.map(({ href }) => href));
  const es_activo = (href) => coincide(href) && !direcciones.some((otra) => otra.length > href.length && coincide(otra));

  const limpiar = () => {
    setConsulta("");
    campo.current?.focus();
  };

  // la página actual a la vista: al entrar sin animación, al navegar con una suave (salvo con movimiento reducido), y solo si no se ve
  useEffect(() => {
    if (buscando) return;
    const caja = lista.current;
    const activo = caja?.querySelector('[aria-current="page"]');
    if (!caja || !activo) return;
    const margen = 24;
    const arriba = activo.offsetTop;
    const abajo = arriba + activo.offsetHeight;
    const se_ve = arriba >= caja.scrollTop + margen && abajo <= caja.scrollTop + caja.clientHeight - margen;
    if (!se_ve) {
      const suave = ya_ubicado.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      caja.scrollTo({ top: arriba - caja.clientHeight / 2 + activo.offsetHeight / 2, behavior: suave ? "smooth" : "auto" });
    }
    ya_ubicado.current = true;
  }, [pathname, buscando]);

  // «/» enfoca el buscador, salvo mientras se escribe en otro campo
  useEffect(() => {
    const al_teclear = (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || editable(e.target)) return;
      e.preventDefault();
      campo.current?.focus();
    };
    document.addEventListener("keydown", al_teclear);
    return () => document.removeEventListener("keydown", al_teclear);
  }, []);

  const enlaces = () => [...(lista.current?.querySelectorAll("a") ?? [])];

  function al_teclear_buscador(e) {
    if (e.key === "Escape") {
      if (consulta) setConsulta("");
      else campo.current?.blur();
    } else if (e.key === "ArrowDown" && buscando) {
      e.preventDefault();
      enlaces()[0]?.focus();
    } else if (e.key === "Enter") {
      // un clic en el primer resultado, no router.push: así pasa por el aviso de cambios sin guardar de la pantalla
      e.preventDefault();
      if (buscando) enlaces()[0]?.click();
    }
  }

  // mientras se busca, las flechas recorren los resultados; Escape vuelve al buscador
  function al_teclear_lista(e) {
    if (!buscando) return;
    const todos = enlaces();
    const i = todos.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i !== -1) {
      e.preventDefault();
      todos[Math.min(i + 1, todos.length - 1)]?.focus();
    } else if (e.key === "ArrowUp" && i !== -1) {
      e.preventDefault();
      (i === 0 ? campo.current : todos[i - 1])?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      campo.current?.focus();
    }
  }

  return (
    <nav className={styles.menu} aria-label="Menú principal">
      {/* la tarjeta blanca de la marca es un botón que vuelve a la página inicial de la cuenta */}
      <Enlace href={inicio_href} className={`${styles.marca} ${styles.marcaEnlace}`} aria-label="Programación académica: ir al inicio">
        <img className={styles.logoDisc} src={`${BASE}/panel/logo-disc.png`} alt="" width={52} height={52} draggable={false} />
        <span className={styles.logoUcn}>
          <img src={`${BASE}/panel/logo-ucn.png`} alt="" width={66} height={66} draggable={false} />
        </span>
        <span className={styles.nombreSistema} aria-hidden="true">
          Programación académica
        </span>
      </Enlace>

      <div role="search" className={styles.buscador}>
        <label htmlFor={`${id}-campo`} className={styles.soloLector}>
          Buscar en el menú
        </label>
        <Lupa />
        <input
          ref={campo}
          id={`${id}-campo`}
          className={styles.buscadorCampo}
          type="text"
          inputMode="search"
          enterKeyHint="go"
          autoComplete="off"
          spellCheck={false}
          placeholder="Buscar en el menú"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          onKeyDown={al_teclear_buscador}
          aria-controls={id_lista}
          aria-describedby={`${id}-ayuda`}
        />
        {consulta ? (
          <button type="button" className={styles.buscadorLimpiar} onClick={limpiar} aria-label="Limpiar la búsqueda">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="m3.5 3.5 7 7m0-7-7 7" />
            </svg>
          </button>
        ) : (
          <kbd className={styles.buscadorAtajo} aria-hidden="true">
            /
          </kbd>
        )}
        <span id={`${id}-ayuda`} className={styles.soloLector}>
          Escriba para filtrar las secciones. Enter abre la primera; las flechas recorren los resultados.
        </span>
      </div>

      <div id={id_lista} ref={lista} className={styles.menuLista} onKeyDown={al_teclear_lista}>
        <p className={styles.soloLector} role="status">
          {buscando ? (resultados ? `${resultados} ${resultados === 1 ? "sección" : "secciones"}` : "Ninguna sección coincide") : ""}
        </p>
        {buscando && !resultados ? (
          <div className={styles.sinResultados}>
            <p>Ninguna sección coincide con la búsqueda.</p>
            <button type="button" className={styles.sinResultadosLimpiar} onClick={limpiar}>
              Limpiar la búsqueda
            </button>
          </div>
        ) : null}
        {visible.map(({ grupo, items }) => (
          <div key={grupo ?? "general"} className={styles.grupo}>
            {grupo && <span className={styles.grupoTitulo}>{grupo}</span>}
            {items.map(({ etiqueta, href, padre }) => {
              const activo = es_activo(href);
              return (
                <Enlace
                  key={href}
                  href={href}
                  prefetch
                  className={activo ? `${styles.item} ${styles.itemActivo}` : styles.item}
                  aria-current={activo ? "page" : undefined}
                  onClick={buscando ? () => setConsulta("") : undefined}
                >
                  <span className={styles.itemTexto}>
                    <Texto texto={etiqueta} consulta={consulta} />
                    {padre ? <span className={styles.itemPadre}>en {padre}</span> : null}
                  </span>
                </Enlace>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
