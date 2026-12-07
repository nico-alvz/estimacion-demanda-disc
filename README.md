# Estimación de demanda: demostración

**Sitio:** https://nico-alvz.github.io/estimacion-demanda-disc/

Demostración pública del módulo de estimación de demanda de **DISC Scheduling**, la plataforma de horarios y costo docente
del Departamento de Ingeniería de Sistemas y Computación (proyecto Capstone 2026, Universidad Católica del Norte). El
módulo estima los inscritos de cada asignatura de un periodo con una **distribución triangular** y sugiere un cupo: el
percentil 90 del modelo, que según el modelo cubre la demanda en 9 de cada 10 casos.

La página es la misma pantalla de la plataforma con el módulo abierto: el menú lateral, el encabezado y el marco del módulo
son copias de los del panel de DISC Scheduling. Las demás secciones del menú no están: al abrirlas aparece un aviso.
Respecto de la plataforma cambian tres cosas:
- la píldora **Datos ficticios** del encabezado, siempre visible;
- el periodo del encabezado sigue al que se elige en el módulo;
- cada asignatura muestra la Proyección del Encargado Docente junto al promedio histórico, para leerlas juntas.

**Los datos de esta demostración son ficticios:** asignaturas, inscritos, cupos y proyecciones los genera
`scripts/generar_datos.mjs` con una semilla fija. En la plataforma, el módulo lee los inscritos de periodos anteriores
que trae la planilla de oferta del departamento, con la sesión de quien mira; esos datos no se publican.

## Cómo se estima

El cálculo está en `src/lib/triangular.js` y es el mismo del módulo. Sus pruebas están en `test/`.

1. **Lo más probable** (c) es el promedio de los inscritos de los periodos anteriores.
2. **El mínimo y el máximo** son c menos y más 24 inscritos. El mínimo no baja de 0.
3. Con a, c y b se calculan **P10, P50 y P90**. El cupo sugerido es el P90 redondeado hacia arriba.
4. **Las proyecciones externas solo se comparan; no entran al cálculo.**
   - ARGOS se deja fuera.
   - La proyección del Encargado Docente se compara con la historia: si se aleja más de un 50 %, la asignatura se marca
     para revisarla.
5. Una asignatura sin inscritos anteriores no se estima: basta un periodo anterior con inscritos.

La especificación de requisitos propone pedir tres semestres de historia y usar el menor y el mayor como mínimo y máximo.
La planilla trae a lo más dos semestres por asignatura: con ese criterio no se estimaría ninguna, y con dos datos el rango
sería solo la distancia entre ellos. Por eso el margen es fijo, mientras ese criterio siga propuesto.

En la plataforma, el margen de 24 se calibró con la planilla real del departamento:
- el inscrito real quedó entre P10 y P90 en 12 de 15 asignaturas;
- en ninguna superó el cupo sugerido;
- pero el promedio histórico se alejó más del real que la proyección del Encargado Docente.

Son pocas asignaturas: el resultado ayuda a fijar el cupo junto con esa proyección, no la reemplaza.

## Desarrollo

```bash
npm ci
npm test                    # el modelo
npm run datos               # vuelve a generar los datos ficticios
RUTA_BASE= npm run dev      # http://127.0.0.1:3100
npm run build               # el sitio estático queda en out/
```

Cada push a `main` prueba el modelo, construye el sitio y lo publica en GitHub Pages
(`.github/workflows/pages.yml`).

La fuente Inter va incluida con su licencia (`src/fonts/inter/OFL.txt`).
