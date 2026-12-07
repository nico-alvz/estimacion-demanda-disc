import datos from "../../datos/periodos.json";
import AvisoDemo from "../../components/panel/aviso_demo";
import MenuLateral from "../../components/panel/menu_lateral";
import PantallaModulo from "../../components/panel/pantalla_modulo";
import { MANIFIESTO } from "../../lib/manifiesto";
import { menuPara } from "../../lib/menu";
import { mas_nuevo, nombre_periodo } from "../../lib/periodos";
import { iosevka_charon, inter } from "../../lib/fuentes_panel";
import styles from "../../styles/panel.module.css";

const BASE = process.env.RUTA_BASE ?? "";

// La cuenta de la demostración: el Encargado Docente, administrador (ve todo el menú) y con Ciencias básicas encendida.
const PERMISOS = [
  "catalogo.editar", "catalogo.importar", "catalogo.ver", "departamentos.gestionar", "finanzas.ver", "horarios.aprobar",
  "horarios.editar", "horarios.enviar", "horarios.exportar", "horarios.generar", "horarios.ver", "proyeccion.ver",
  "restricciones.gestionar", "restricciones.gestionar_defecto", "restricciones.ver", "usuarios.gestionar",
];
const PERFIL = { rol: "administrador", permisos: Object.fromEntries(PERMISOS.map((p) => [p, []])) };
const [ITEM] = MANIFIESTO.items;
// El aporte del módulo al menú, como lo arma la plataforma con su manifiesto (lib/modulos.js: aportes_de_modulos)
const APORTE = {
  codigo: MANIFIESTO.codigo,
  nombre: MANIFIESTO.nombre,
  en_seccion_modulos: false,
  items: [{ etiqueta: ITEM.etiqueta, href: `/modulos/${MANIFIESTO.codigo}`, grupo: MANIFIESTO.grupo }],
};

// La pantalla del módulo dentro del panel, como en app/(panel)/modulos/[codigo]/[[...ruta]]/page.js de la plataforma: el
// menú y el encabezado son de la plataforma y el contenido es el del módulo, en un marco.
export default function PaginaDelModulo() {
  return (
    <div className={`${inter.className} ${iosevka_charon.variable} ${styles.panel}`}>
      <MenuLateral menu={menuPara(PERFIL, [APORTE], { ciencias_basicas: true })} inicio_href="/inicio" />
      <main className={styles.contenido}>
        <PantallaModulo
          ruta={`${MANIFIESTO.grupo} › ${MANIFIESTO.nombre}`}
          titulo={ITEM.etiqueta}
          subtitulo={ITEM.descripcion}
          periodo_inicial={datos.periodos.length ? nombre_periodo(mas_nuevo(datos.periodos).codigo) : "Sin periodo"}
          src={`${BASE}/modulo/`}
        />
      </main>
      <AvisoDemo />
    </div>
  );
}
