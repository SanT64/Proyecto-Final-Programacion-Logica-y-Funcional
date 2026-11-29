let datos = [];
let filasDiv = [];
let filasFus = [];
let maxNivel = 0;

let comparaciones = 0;
let movimientos = 0;
let tiempoReal = 0;
let pausado = false;
let ejecutando = false;
let idEjecucion = 0;

// Ajusta el valor al rango permitido y avisa si se pasa
function limitar(input, campo) {
  if (input.value === "") return;
  const val = Number(input.value);
  const min = Number(input.min);
  const max = Number(input.max);

  if (isNaN(val) || val < min) {
    alert(`Ojo, en ${campo} el valor minimo es ${min}. Se ajustara automaticamente`);
    input.value = min;
  } else if (val > max) {
    alert(`Ojo, en ${campo} el valor maximo es ${max}. Se ajustara automaticamente`);
    input.value = max;
  }
}

function fijarMinimo(input) {
  if (input.value === "") input.value = input.min;
}

function cancelarEjecucion() {
  idEjecucion++;
  ejecutando = false;
  pausado = false;
}

// Botones de datos
function agregarDato() {
  if (ejecutando) return;
  if (datos.length >= 10) return alert("Solo puedes poner hasta 10 lecturas para que no se amontonen en pantalla.");

  const fuente = document.getElementById("fuente").value;
  const h = parseInt(document.getElementById("hora").value) || 0;
  const m = parseInt(document.getElementById("minuto").value) || 0;
  const mw = Number(document.getElementById("mw").value);

  if (!Number.isInteger(mw) || mw < 1) {
    return alert("La potencia debe ser un numero entero entre 1 y 500 MW.");
  }

  const hora = String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  datos.push({ fuente, hora, mw });
  reiniciarVista("Listo, ya se agrego la lectura.");
}

function cargarEjemplo() {
  cancelarEjecucion();

  datos = [
    { fuente: "Eolico", hora: "09:15", mw: 320 },
    { fuente: "Solar", hora: "08:10", mw: 410 },
    { fuente: "Eolico", hora: "08:45", mw: 260 },
    { fuente: "Solar", hora: "08:10", mw: 190 },
    { fuente: "Eolico", hora: "09:40", mw: 475 },
    { fuente: "Solar", hora: "08:30", mw: 295 }
  ];

  reiniciarVista("Datos listos. Dale a 'Ejecutar Ordenamiento' para empezar.");
}

function limpiarTodo() {
  cancelarEjecucion();
  datos = [];
  reiniciarVista("Ya quedo limpio. Agrega tus datos arriba.");
}

function reiniciarVista(mensaje) {
  comparaciones = movimientos = tiempoReal = 0;

  document.getElementById("comparaciones").innerText = "0";
  document.getElementById("movimientos").innerText = "0";
  document.getElementById("tiempo").innerText = "0.000 ms";
  document.getElementById("estado").innerText = mensaje;

  filasDiv = datos.length ? [[datos.map(d => ({ ...d }))]] : [];
  filasFus = [];
  dibujar();
}

// Dibujo en pantalla
function dibujar() {
  let html = "";

  filasDiv.forEach((grupos, i) => {
    html += dibujarNivel(i === 0 ? "Datos Originales" : `Division Nivel ${i}`, grupos);
  });

  filasFus.forEach((grupos, i) => {
    if (grupos) {
      const titulo = i === filasFus.length - 1 ? "Resultado Final Ordenado" : `Fusion Nivel ${i + 1}`;
      html += dibujarNivel(titulo, grupos);
    }
  });

  document.getElementById("arbol").innerHTML = html;
}

function dibujarNivel(titulo, grupos) {
  let html = `<div class="nivel"><div class="nivel-titulo">${titulo}</div><div class="fila-grupos">`;

  grupos.forEach(grupo => {
    const anim = grupo.nuevo ? "entrada" : "";
    grupo.nuevo = false;
    html += `<div class="grupo ${grupo.tipo || ""} ${anim}">`;

    grupo.forEach(item => {
      const icono = item.fuente === "Eolico" ? "🌬️" : "☀️";
      const animItem = item.nueva ? "entrada" : "";
      item.nueva = false;

      html += `
        <div class="tarjeta ${item.estado || ""} ${animItem}">
          <div>${icono} ${item.fuente}</div>
          <div class="hora">${item.hora}</div>
          <div class="barra"><div class="relleno" style="width:${(item.mw / 500) * 100}%"></div></div>
          <div>${item.mw} MW</div>
        </div>`;
    });

    html += `</div>`;
  });

  return html + `</div></div>`;
}

// Suma solo el tiempo real del algoritmo sin contar pausas ni velocidad
function sumarTiempo(inicio) {
  tiempoReal += performance.now() - inicio;
  document.getElementById("tiempo").innerText = `${tiempoReal.toFixed(3)} ms`;
}

// Control de animacion y pausa
async function paso(mensaje, id) {
  if (id !== idEjecucion) throw "cancelado";
  document.getElementById("estado").innerText = mensaje;
  dibujar();

  const retraso = 1100 - document.getElementById("velocidad").value;
  await new Promise(r => setTimeout(r, retraso));

  while (pausado && id === idEjecucion) {
    await new Promise(r => setTimeout(r, 100));
  }
  if (id !== idEjecucion) throw "cancelado";
}

function pausarOrdenamiento() {
  if (ejecutando) {
    pausado = true;
    document.getElementById("estado").innerText = "En pausa. Dale a 'Ejecutar Ordenamiento' para seguir.";
  }
}

async function iniciarOrdenamiento() {
  if (ejecutando && pausado) {
    pausado = false;
    return;
  }
  if (ejecutando) return;
  if (datos.length < 2) {
    document.getElementById("estado").innerText = "Agrega al menos 2 lecturas para poder ordenar.";
    return;
  }

  ejecutando = true;
  pausado = false;
  reiniciarVista("Iniciando ordenamiento...");

  const idActual = ++idEjecucion;
  maxNivel = Math.ceil(Math.log2(datos.length));

  try {
    await mergeSort(filasDiv[0][0], 0, idActual);
    document.getElementById("estado").innerText = "¡Listo! Ya quedaron todos ordenados por hora y potencia.";
  } catch (e) {
  } finally {
    if (idActual === idEjecucion) ejecutando = false;
  }
}

// --- ALGORITMO MERGE SORT ---
async function mergeSort(grupo, nivel, id) {
  if (grupo.length <= 1) return grupo;

  const t0 = performance.now();
  const medio = Math.floor(grupo.length / 2);
  const izq = grupo.slice(0, medio).map(d => ({ ...d, estado: "" }));
  const der = grupo.slice(medio).map(d => ({ ...d, estado: "" }));
  izq.nuevo = der.nuevo = true;

  grupo.forEach(d => d.estado = "usado");
  if (!filasDiv[nivel + 1]) filasDiv[nivel + 1] = [];
  filasDiv[nivel + 1].push(izq, der);
  sumarTiempo(t0);

  await paso("Partiendo este grupo a la mitad...", id);

  const izqOrd = await mergeSort(izq, nivel + 1, id);
  const derOrd = await mergeSort(der, nivel + 1, id);

  return await merge(izqOrd, derOrd, nivel, id);
}

async function merge(izq, der, nivel, id) {
  const fila = maxNivel - 1 - nivel;
  if (!filasFus[fila]) filasFus[fila] = [];

  izq.tipo = "grupo-izq";
  der.tipo = "grupo-der";

  const fusionado = [];
  fusionado.nuevo = true;
  fusionado.tipo = "grupo-ord";
  filasFus[fila].push(fusionado);

  async function bajarTarjeta(lista, idx, mensaje, t0) {
    lista[idx].estado = "usado";
    fusionado.push({ ...lista[idx], estado: "ordenado", nueva: true });
    sumarTiempo(t0);

    document.getElementById("movimientos").innerText = ++movimientos;
    await paso(mensaje, id);
  }

  await paso("Juntando el grupo izquierdo y el derecho...", id);

  let i = 0, j = 0;

  while (i < izq.length && j < der.length) {
    document.getElementById("comparaciones").innerText = ++comparaciones;
    izq[i].estado = der[j].estado = "comparando";

    const mensaje = izq[i].hora === der[j].hora
      ? `Empate en ${izq[i].hora}, desempatando por potencia: ${izq[i].mw} MW vs ${der[j].mw} MW...`
      : `Viendo cual paso primero: ${izq[i].hora} o ${der[j].hora}...`;
    await paso(mensaje, id);

    const t0 = performance.now();
    // Ordena por hora; si es la misma hora, pone primero el de menor MW para que el mayor quede a la derecha
    const vaPrimeroIzq = izq[i].hora < der[j].hora || (izq[i].hora === der[j].hora && izq[i].mw <= der[j].mw);

    if (vaPrimeroIzq) {
      der[j].estado = "";
      await bajarTarjeta(izq, i++, "Bajando la lectura al bloque ordenado...", t0);
    } else {
      izq[i].estado = "";
      await bajarTarjeta(der, j++, "Bajando la lectura al bloque ordenado...", t0);
    }
  }

  while (i < izq.length) {
    await bajarTarjeta(izq, i++, "Bajando el que sobro de la izquierda...", performance.now());
  }

  while (j < der.length) {
    await bajarTarjeta(der, j++, "Bajando el que sobro de la derecha...", performance.now());
  }

  izq.tipo = der.tipo = "";
  if (fila < maxNivel - 1) fusionado.tipo = "";
  dibujar();

  return fusionado;
}

// Inicio
cargarEjemplo();