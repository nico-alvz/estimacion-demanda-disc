// El manifiesto del módulo: lo que la plataforma necesita para mostrarlo en su menú (contrato en docs/modulos.md de la
// plataforma). El ítem abre su propia sección, ESTIMACIÓN, que la plataforma pone antes de AJUSTES; la plataforma lo oculta
// sin `proyeccion.ver`, y la página lo vuelve a comprobar en su servidor.
export const MANIFIESTO = {
  codigo: "prediccion",
  nombre: "Estimación de demanda",
  version: "0.1.0",
  grupo: "ESTIMACIÓN",
  items: [
    {
      etiqueta: "Estimación de demanda",
      ruta: "",
      permiso: "proyeccion.ver",
      descripcion: "Inscritos esperados por asignatura y el cupo que los cubre, con una distribución triangular.",
    },
  ],
};
