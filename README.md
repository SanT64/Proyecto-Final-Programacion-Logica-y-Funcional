# Monitor Energetico: Fusion con Merge Sort

Interfaz web interactiva desarrollada con HTML, CSS y JavaScript puro que simula el algoritmo **Merge Sort** aplicado a la sincronizacion cronologica de lecturas energeticas provenientes de dos fuentes distribuidas: un **Parque Eolico** y un **Parque Solar**.

## Caso de Uso

En una red electrica con generacion distribuida, los paquetes de telemetria (fuente, hora de registro y potencia en MW) pueden llegar desordenados. Este simulador aplica el enfoque *Divide y Venceras* de Merge Sort para:

1. **Dividir** el bloque de lecturas recursivamente a la mitad hasta obtener elementos individuales.
2. **Fusionar** los sub-arreglos ordenandolos cronologicamente (`HH:MM`). En caso de empate en la hora, desempata por potencia (`MW`) de menor a mayor, conservando la estabilidad del algoritmo.

## Caracteristicas Principales

* **Datos personalizados:** Permite agregar lecturas manuales eligiendo fuente (Eolico o Solar), hora en formato 24h y potencia (1 a 100 MW), con validacion automatica de rangos.
* **Datos de prueba:** Incluye un boton para cargar un caso predefinido con empates de horario.
* **Visualizacion descendente:** Muestra paso a paso los niveles de division y fusion hacia abajo, resaltando los sub-arreglos izquierdo, derecho, elementos en comparacion y lecturas ordenadas.
* **Controles de simulacion:** Botones para ejecutar, pausar/reanudar, limpiar datos y ajustar la velocidad de animacion.
* **Metricas en tiempo real:** Contador de comparaciones, desplazamientos en fusion y cronometro en vivo (`00:00`).

## Estructura del Proyecto

```text
proyecto-mergesort/
├── index.html
├── styles.css
├── script.js
├── README.md
└── recursos/
    └── Shinjiro_Icon.png
