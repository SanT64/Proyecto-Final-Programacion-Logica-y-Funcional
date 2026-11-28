let datos = [];
let filasDiv = [];
let filasFus = [];
let maxNivel = 0;

let comparaciones = 0;
let movimientos = 0;
let pausado = false;
let ejecutando = false;
let idEjecucion = 0;
let reloj = null;
let tiempoMs = 0;

// Ajusta el valor al rango permitido y avisa si se pasa
function limitar(input, min, max, campo) {
  if (input.value === "") return;
  const val = parseInt(input.value);

  if (isNaN(val) || val < min) {
    alert(`Ojo, en ${campo} lo mínimo es ${min}. Ya lo ajuste por ti.`);
    input.value = min;
  } else if (val > max) {
    alert(`Ojo, en ${campo} lo máximo es ${max}. Ya lo ajuste por ti.`);
    input.value = max;
  }
}

function fijarMinimo(input, min) {
  if (input.value === "") input.value = min;
}

// Cronómetro 00:00
function iniciarCronometro() {
  clearInterval(reloj);
  reloj = setInterval(() => {
    if (!pausado) {
      tiempoMs += 10;
      const seg = String(Math.floor(tiempoMs / 1000)).padStart(2, "0");
      const cent = String(Math.floor((tiempoMs % 1000) / 10)).padStart(2, "0");
      document.getElementById("tiempo").innerText = `${seg}:${cent}`;
    }
  }, 10);
}

// Botones de datos
function agregarDato() {
  if (ejecutando) return;
  if (datos.length >= 10) return alert("Solo puedes poner hasta 10 lecturas para que no se amontonen en pantalla.");

  const fuente = document.getElementById("fuente").value;
  const h = parseInt(document.getElementById("hora").value) || 0;
  const m = parseInt(document.getElementById("minuto").value) || 0;
  const mw = parseInt(document.getElementById("mw").value) || 1;

  const hora = String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  datos.push({ fuente, hora, mw });
  reiniciarVista("Listo, ya se agrego la lectura.");
}

function cargarEjemplo() {
  idEjecucion++;
  ejecutando = false;
  pausado = false;
  const horas = ["09:15", "08:10", "08:45", "08:10", "09:40", "08:30"];

  datos = horas.map((hora, i) => ({
    fuente: i % 2 === 0 ? "Eolico" : "Solar",
    hora: hora,
    mw: Math.floor(Math.random() * 60) + 30
  }));

  reiniciarVista("Datos listos. Dale a 'Ejecutar Ordenamiento' para empezar.");
}

function limpiarTodo() {
  idEjecucion++;
  ejecutando = false;
  pausado = false;
  datos = [];
  reiniciarVista("Ya quedo limpio. Agrega tus datos arriba.");
}

function reiniciarVista(mensaje) {
  clearInterval(reloj);
  tiempoMs = comparaciones = movimientos = 0;

  document.getElementById("comparaciones").innerText = "0";
  document.getElementById("movimientos").innerText = "0";
  document.getElementById("tiempo").innerText = "00:00";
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
          <div class="barra"><div class="relleno" style="width:${item.mw}%"></div></div>
          <div>${item.mw} MW</div>
        </div>`;
    });

    html += `</div>`;
  });

  return html + `</div></div>`;
}

// Control de animación y pausa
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
  comparaciones = movimientos = tiempoMs = 0;
  document.getElementById("comparaciones").innerText = "0";
  document.getElementById("movimientos").innerText = "0";
  document.getElementById("tiempo").innerText = "00:00";

  const idActual = ++idEjecucion;
  maxNivel = Math.ceil(Math.log2(datos.length));
  filasDiv = [[datos.map(d => ({ ...d }))]];
  filasFus = [];
  dibujar();
  iniciarCronometro();

  try {
    await mergeSort(filasDiv[0][0], 0, idActual);
    document.getElementById("estado").innerText = "¡Listo! Ya quedaron todos ordenados por hora y potencia.";
  } catch (e) {
  } finally {
    if (idActual === idEjecucion) {
      clearInterval(reloj);
      ejecutando = false;
    }
  }
}

// --- ALGORITMO MERGE SORT ---
async function mergeSort(grupo, nivel, id) {
  if (grupo.length <= 1) return grupo;

  const medio = Math.floor(grupo.length / 2);
  const izq = grupo.slice(0, medio).map(d => ({ ...d, estado: "" }));
  const der = grupo.slice(medio).map(d => ({ ...d, estado: "" }));
  izq.nuevo = der.nuevo = true;

  grupo.forEach(d => d.estado = "usado");
  if (!filasDiv[nivel + 1]) filasDiv[nivel + 1] = [];
  filasDiv[nivel + 1].push(izq, der);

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

  await paso("Juntando el grupo izquierdo y el derecho...", id);

  let i = 0, j = 0;

  while (i < izq.length && j < der.length) {
    document.getElementById("comparaciones").innerText = ++comparaciones;
    izq[i].estado = der[j].estado = "comparando";

    const mensaje = izq[i].hora === der[j].hora
      ? `Empate en ${izq[i].hora}, desempatando por potencia: ${izq[i].mw} MW vs ${der[j].mw} MW...`
      : `Viendo cuál pasó primero: ${izq[i].hora} o ${der[j].hora}...`;
    await paso(mensaje, id);

    // Ordena por hora; si es la misma hora, pone primero el de menor MW para que el mayor quede a la derecha
    const vaPrimeroIzq = izq[i].hora < der[j].hora || (izq[i].hora === der[j].hora && izq[i].mw <= der[j].mw);

    if (vaPrimeroIzq) {
      izq[i].estado = "usado";
      der[j].estado = "";
      fusionado.push({ ...izq[i++], estado: "ordenado", nueva: true });
    } else {
      der[j].estado = "usado";
      izq[i].estado = "";
      fusionado.push({ ...der[j++], estado: "ordenado", nueva: true });
    }

    document.getElementById("movimientos").innerText = ++movimientos;
    await paso("Bajando la lectura al bloque ordenado...", id);
  }

  while (i < izq.length) {
    izq[i].estado = "usado";
    fusionado.push({ ...izq[i++], estado: "ordenado", nueva: true });
    document.getElementById("movimientos").innerText = ++movimientos;
    await paso("Bajando el que sobro de la izquierda...", id);
  }

  while (j < der.length) {
    der[j].estado = "usado";
    fusionado.push({ ...der[j++], estado: "ordenado", nueva: true });
    document.getElementById("movimientos").innerText = ++movimientos;
    await paso("Bajando el que sobro de la derecha...", id);
  }

  izq.tipo = der.tipo = "";
  if (fila < maxNivel - 1) fusionado.tipo = "";
  dibujar();

  return fusionado;
}

// Inicio
cargarEjemplo();
