# Monitor Energetico: Fusion con Merge Sort

Una pagina web sencilla hecha con HTML, CSS y JavaScript que muestra paso a paso como funciona el algoritmo **Merge Sort** ordenando lecturas de energia (Eolica y Solar).

**Pagina en vivo:** https://proyectofinalprogramacion.vercel.app/

## Como funciona

El programa toma varias lecturas que estan desordenadas y las acomoda por hora (de mas temprano a mas tarde). Si dos lecturas tienen la misma hora, pone primero la que tiene menos potencia (MW).

En pantalla se ve como primero parte los grupos a la mitad hasta dejar cada tarjeta sola, y despues las va juntando en orden hasta tener el resultado final.

## Que puedes hacer

* **Agregar tus datos:** Eliges si la fuente es Eolica o Solar, pones la hora, los minutos y la potencia (de 1 a 100 MW).
* **Usar datos de prueba:** Con el boton *Cargar Datos del Problema* se llenan 6 lecturas listas para probar.
* **Controlar la animacion:** Puedes ejecutar, pausar, limpiar la pantalla o mover la barra de velocidad para verlo mas rapido o mas lento.
* **Ver contadores:** Arriba te va mostrando cuantas comparaciones hace, cuantos movimientos realiza y el tiempo que tarda.

## Archivos del proyecto

* `index.html` - La estructura de la pagina.
* `styles.css` - Los colores, tarjetas y animaciones.
* `script.js` - La logica del Merge Sort y los botones.
* `recursos/` - Carpeta donde esta el icono de la pestana.

## Como abrirlo

Puedes entrar directamente desde aqui: https://proyectofinalprogramacion.vercel.app/

O si lo quieres abrir en tu computadora, solo descarga la carpeta y dale doble clic al archivo `index.html`.
