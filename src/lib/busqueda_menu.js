// Búsqueda del menú lateral. Funciones puras, sin React: reciben el menú de menuPara (lib/menu.js) y lo que se escribió.

// Sin tildes ni mayúsculas: «calculo» encuentra «Cálculo».
export const normalizar = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const palabras_de = (consulta) => normalizar(consulta).split(/\s+/).filter(Boolean);

const contiene_todas = (pajar, palabras) => palabras.every((p) => pajar.includes(p));

// El menú filtrado por la consulta. Un ítem queda si cada palabra aparece en su nombre, en el de su grupo o en sus palabras clave.
// Una subpágina (las pestañas de Datos maestros) queda si cada palabra aparece en su nombre o en sus palabras clave, y se
// muestra como resultado propio, con el nombre del ítem al que pertenece en `padre`. Sin consulta devuelve el menú tal cual; los
// grupos sin resultados no se muestran.
export function filtrar_menu(menu, consulta) {
  const palabras = palabras_de(consulta);
  if (!palabras.length) return menu;
  return menu
    .map(({ grupo, items }) => {
      const resultados = [];
      for (const item of items) {
        if (contiene_todas(normalizar(`${grupo ?? ""} ${item.etiqueta} ${item.palabras ?? ""}`), palabras)) resultados.push(item);
        for (const sub of item.subpaginas ?? []) {
          if (contiene_todas(normalizar(`${sub.etiqueta} ${sub.palabras ?? ""}`), palabras)) {
            resultados.push({ etiqueta: sub.etiqueta, href: sub.href, padre: item.etiqueta });
          }
        }
      }
      return { grupo, items: resultados };
    })
    .filter((g) => g.items.length > 0);
}

// Los tramos de `texto` que coinciden con alguna palabra de la consulta, para resaltarlos: [{ texto, marca }]. Compara sin
// tildes ni mayúsculas, pero devuelve el texto original.
export function resaltar(texto, consulta) {
  const palabras = palabras_de(consulta);
  const letras = [...String(texto ?? "")];
  if (!palabras.length) return [{ texto: letras.join(""), marca: false }];

  // el texto normalizado, letra por letra, con la posición de cada una en el original
  let plano = "";
  const origen = [];
  letras.forEach((letra, i) => {
    for (const c of normalizar(letra)) {
      plano += c;
      origen.push(i);
    }
  });
  const marcada = letras.map(() => false);
  for (const p of palabras) {
    for (let desde = plano.indexOf(p); desde !== -1; desde = plano.indexOf(p, desde + p.length)) {
      for (let k = desde; k < desde + p.length; k++) marcada[origen[k]] = true;
    }
  }

  const tramos = [];
  letras.forEach((letra, i) => {
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && ultimo.marca === marcada[i]) ultimo.texto += letra;
    else tramos.push({ texto: letra, marca: marcada[i] });
  });
  return tramos;
}
