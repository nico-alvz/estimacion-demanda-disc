import Estimacion from "../../../components/estimacion";
import datos from "../../../datos/periodos.json";
import styles from "../../../styles/modulo.module.css";

// La página del módulo, con los datos ficticios fijos en vez de los que entrega la plataforma (GET /proyeccion/datos).
export default function Pagina() {
  return (
    <div className={styles.pagina}>
      <Estimacion periodos={datos.periodos} />
    </div>
  );
}
