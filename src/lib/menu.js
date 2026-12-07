// Copia de lib/menu.js de la plataforma: solo cambia de dónde sale `tiene` (allá, de lib/perfil, que lee la sesión).
const tiene = (perfil, permiso) => Boolean(perfil?.permisos && permiso in perfil.permisos);

// Menú lateral. Cada ítem se muestra solo si el perfil cumple su condición, así cada rol ve lo que su rol permite;
// un grupo sin ítems visibles no aparece.
const puede = (permiso) => (perfil) => tiene(perfil, permiso);
const soloConsulta = (perfil) => tiene(perfil, "horarios.ver") && !tiene(perfil, "horarios.generar");

const MENU = [
  {
    items: [{ etiqueta: "Inicio", href: "/inicio", visible: puede("horarios.generar") }],
  },
  {
    grupo: "PERIODO",
    // en el orden en que se prepara un periodo (lib/pasos_periodo.js); los datos maestros se consultan en cualquier momento
    items: [
      { etiqueta: "Importar planilla", href: "/importar-planilla", visible: puede("catalogo.importar") },
      { etiqueta: "Ciencias básicas", href: "/ciencias-basicas", visible: puede("horarios.editar") },
      { etiqueta: "Disponibilidad docente", href: "/disponibilidad-docente", visible: puede("horarios.editar") },
      { etiqueta: "Mesa de trabajo", href: "/mesa-de-trabajo", visible: (p) => tiene(p, "horarios.ver") && tiene(p, "catalogo.ver") },
      { etiqueta: "Datos maestros", href: "/datos-maestros", visible: puede("catalogo.editar") },
    ],
  },
  {
    grupo: "HORARIOS",
    items: [
      { etiqueta: "Horarios aprobados", href: "/horarios-aprobados", visible: soloConsulta },
      { etiqueta: "Ocupación de salas", href: "/ocupacion-salas", visible: soloConsulta },
      { etiqueta: "Restricciones", href: "/restricciones", visible: puede("restricciones.gestionar") },
      {
        etiqueta: "Restricciones (lectura)",
        href: "/restricciones",
        visible: (p) => tiene(p, "restricciones.ver") && !tiene(p, "restricciones.gestionar"),
      },
      { etiqueta: "Conjunto por defecto", href: "/restricciones/por-defecto", visible: puede("restricciones.gestionar_defecto") },
      { etiqueta: "Generar horario", href: "/generar-horario", visible: puede("horarios.generar") },
      { etiqueta: "Revisar y aprobar", href: "/revisar-aprobar", visible: puede("horarios.aprobar") },
      { etiqueta: "Exportar planilla", href: "/exportar-planilla", visible: puede("horarios.exportar") },
      { etiqueta: "Enviar a docentes", href: "/enviar-docentes", visible: puede("horarios.enviar") },
    ],
  },
  {
    grupo: "COSTOS",
    items: [
      { etiqueta: "Nombramientos", href: "/nombramientos", visible: puede("finanzas.ver") },
      { etiqueta: "Presupuesto y costos", href: "/presupuesto", visible: puede("finanzas.ver") },
    ],
  },
  {
    grupo: "ADMINISTRACIÓN",
    items: [
      { etiqueta: "Departamentos", href: "/departamentos", visible: puede("departamentos.gestionar") },
      { etiqueta: "Usuarios y permisos", href: "/usuarios", visible: puede("usuarios.gestionar") },
      { etiqueta: "Auditoría", href: "/auditoria", visible: puede("usuarios.gestionar") },
    ],
  },
  {
    grupo: "AJUSTES",
    items: [{ etiqueta: "Ajustes avanzados", href: "/ajustes-avanzados", visible: () => true }],
  },
  // La estimación de demanda es un módulo externo (modulo-prediccion-demanda): trae su propia sección, ESTIMACIÓN.
];

// Lo que encuentra el buscador del menú además del nombre de cada ítem: palabras con que la gente busca esa sección (sin tildes ni
// mayúsculas, el buscador las ignora) y, en Datos maestros, sus pestañas, que solo aparecen como resultado de una búsqueda.
const PALABRAS = {
  "/inicio": "pasos resumen periodo avisos",
  "/importar-planilla": "banner oferta excel xlsx subir cargar",
  "/ciencias-basicas": "calculo algebra fisica quimica ingles formacion general bloques reservados horario fijo malla",
  "/disponibilidad-docente": "profesores hora declarar a2 bloques disponibles",
  "/mesa-de-trabajo": "validar pendientes anotaciones choques planilla ajustar mover sesiones",
  "/datos-maestros": "catalogo",
  "/horarios-aprobados": "consulta version aprobada",
  "/ocupacion-salas": "uso salas",
  "/restricciones": "reglas rpd rpb pesos factibilidad",
  "/restricciones/por-defecto": "reglas ers tabla por defecto",
  "/generar-horario": "motor cp-sat fet corrida version generacion",
  "/revisar-aprobar": "versiones choques verificacion aprobar replanificar",
  "/exportar-planilla": "descargar excel xlsx original planilla con horario",
  "/enviar-docentes": "correo enviar horario",
  "/nombramientos": "contratos",
  "/presupuesto": "finanzas costos",
  "/departamentos": "unidades",
  "/usuarios": "cuentas roles accesos permisos",
  "/auditoria": "registro eventos cambios bitacora",
  "/ajustes-avanzados": "tema animaciones modulos configuracion",
};
const SUBPAGINAS = {
  "/datos-maestros": [
    { etiqueta: "Paralelos", href: "/datos-maestros/paralelos", palabras: "secciones nrc cupos" },
    { etiqueta: "Asignaturas", href: "/datos-maestros/asignaturas", palabras: "ramos cursos laboratorio" },
    { etiqueta: "Docentes", href: "/datos-maestros/docentes", palabras: "profesores planta hora" },
    { etiqueta: "Salas", href: "/datos-maestros/salas", palabras: "capacidad laboratorios" },
    { etiqueta: "Programas", href: "/datos-maestros/programas", palabras: "carreras malla" },
    { etiqueta: "Periodos", href: "/datos-maestros/periodos", palabras: "semestres" },
  ],
};

// Las secciones a las que un módulo externo puede sumar ítems con `grupo` en su manifiesto, y la que junta a los módulos
// que el administrador manda a «MÓDULOS» (Ajustes avanzados › Módulos). Las secciones nuevas que crea un módulo van antes
// de AJUSTES.
export const SECCION_MODULOS = "MÓDULOS";
const ANTES_DE = "AJUSTES";
const clave = (nombre) =>
  String(nombre ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toUpperCase();

// La estructura del menú de la plataforma (secciones e ítems, sin permisos), para que un módulo sepa dónde ubicar los
// suyos: se publica en /kit/menu.json.
export function estructuraDelMenu() {
  return MENU.filter((g) => g.grupo).map(({ grupo, items }) => ({
    grupo,
    items: [...new Map(items.map(({ etiqueta, href }) => [href, { etiqueta, href }])).values()],
  }));
}

// Suma al menú los ítems de los módulos externos. Cada aporte trae { nombre, en_seccion_modulos, items: [{ etiqueta, href,
// grupo, despues_de }] }, con los permisos ya revisados:
// - en_seccion_modulos: todos sus ítems van a la sección MÓDULOS, sin importar lo que diga su manifiesto;
// - si no, cada ítem va a su `grupo`: una sección de la plataforma (sin importar mayúsculas ni tildes) o una nueva;
// - `despues_de` es el href de un ítem de esa sección: el del módulo queda justo después; si no está, va al final;
// - una etiqueta que ya existe en la sección lleva el nombre del módulo, para no confundirla con la de la plataforma.
// Las secciones que quedan vacías no se muestran. Es una función pura: no cambia `menu`.
export function sumarModulos(menu, aportes = []) {
  const secciones = menu.map((g) => ({ grupo: g.grupo, items: [...g.items] }));
  const seccion = (nombre) => {
    let s = secciones.find((g) => g.grupo && clave(g.grupo) === clave(nombre));
    if (!s) {
      s = { grupo: String(nombre).trim().toUpperCase(), items: [] };
      const i = secciones.findIndex((g) => g.grupo === ANTES_DE);
      secciones.splice(i === -1 ? secciones.length : i, 0, s);
    }
    return s;
  };
  for (const aporte of aportes) {
    for (const item of aporte.items) {
      const s = seccion(aporte.en_seccion_modulos ? SECCION_MODULOS : item.grupo || SECCION_MODULOS);
      const repetida = s.items.some((i) => i.etiqueta === item.etiqueta);
      const nuevo = { etiqueta: repetida ? `${item.etiqueta} (${aporte.nombre})` : item.etiqueta, href: item.href };
      const despues = aporte.en_seccion_modulos || !item.despues_de ? -1 : s.items.findIndex((i) => i.href === item.despues_de);
      s.items.splice(despues === -1 ? s.items.length : despues + 1, 0, nuevo);
    }
  }
  return secciones.filter((g) => g.items.length > 0);
}

// Devuelve datos planos (sin funciones) para pasarlos al menú, que es un componente de cliente. Cada ítem lleva también lo que usa
// el buscador del menú: `palabras` y `subpaginas` (las pestañas de Datos maestros).
// Con `aportes` (los ítems de los módulos externos, ver sumarModulos), los suma en su lugar: una sección que el perfil no
// ve conserva su posición si un módulo le suma un ítem visible.
// `opciones.ciencias_basicas`: false si el departamento apagó Ciencias básicas (Ajustes avanzados); su ítem no se muestra.
export function menuPara(perfil, aportes = [], opciones = {}) {
  const propio = MENU.map(({ grupo, items }) => ({
    grupo: grupo ?? null,
    items: items
      .filter((item) => item.visible(perfil))
      .filter((item) => item.href !== "/ciencias-basicas" || opciones.ciencias_basicas !== false)
      .map(({ etiqueta, href }) => ({ etiqueta, href, palabras: PALABRAS[href] ?? "", subpaginas: SUBPAGINAS[href] ?? [] })),
  }));
  return sumarModulos(propio, aportes);
}

// La entrada del menú que corresponde a una ruta, si el perfil la ve: { grupo, etiqueta }. Sirve para distinguir una sección que
// existe en el menú pero aún no se implementó (se muestra «aún no disponible») de una dirección que no existe.
export function itemDelMenu(perfil, ruta) {
  for (const { grupo, items } of menuPara(perfil)) {
    const item = items.find((i) => i.href === ruta);
    if (item) return { grupo: grupo ? grupo.charAt(0) + grupo.slice(1).toLowerCase() : null, etiqueta: item.etiqueta };
  }
  return null;
}
