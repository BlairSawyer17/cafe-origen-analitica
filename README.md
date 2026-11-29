# Café Origen Analítica

**Versión 1.0** — Motor de análisis de ventas para Café Origen, escrito en JavaScript con Node.js. Sin dependencias externas.

## Descripción

Café Origen Analítica procesa un historial de ventas (un arreglo de objetos) y genera, con un solo comando, un reporte de negocio por consola: cuánto se vendió, qué productos y ciudades generan más ingresos, qué clientes repiten, qué combos sugerir y cuál fue la mejor semana de ventas.

Funciona con los **datos reales** de muestra (12 ventas) o con **n ventas generadas al azar** para probar el rendimiento. Con 100.000 ventas el reporte completo se ejecuta en menos de un segundo.

## Requisitos

- [Node.js](https://nodejs.org) en una versión LTS (se recomienda 18 o superior).
- Git (solo para clonar el repositorio).
- Una terminal (por ejemplo, la integrada de VS Code).

No hay que instalar dependencias: no se usa `npm install`.

## Cómo ejecutarlo

1. Clonar el repositorio:

       git clone https://github.com/BlairSawyer17/cafe-origen-analitica.git

2. Entrar a la carpeta:

       cd cafe-origen-analitica

3. Ejecutar el reporte con los datos reales del negocio:

       node src/reporte.js

4. Ejecutar el reporte con ventas generadas al azar (por ejemplo, 100.000):

       node src/reporte.js 100000

   El argumento debe ser un número entero positivo. Si no lo es, el programa muestra cómo usarlo.

### Otros comandos

| Comando | Para qué sirve |
|---|---|
| `node src/explorar.js` | Muestra la cantidad de registros, el primero, el último y la tabla de datos. |
| `node src/verificar.js` | Comprueba que las versiones optimizadas dan los mismos resultados que las originales (debe decir `OK` en todo). |
| `node src/medir.js` | Mide operaciones y tiempos de cada función y compara el reporte v0.1 con el v1.0 (tarda cerca de un minuto porque mide la v0.1 con 100.000 ventas). |

## Preguntas que responde

### Resumen general
- ¿Cuánto dinero se vendió en total?
- ¿Cuántas unidades se vendieron?
- ¿Cuál fue la venta de mayor valor?
- ¿Cuál es el ticket promedio por compra?

### Ventas por ciudad y por producto
- ¿Cuánto dinero generó cada ciudad?
- ¿Cuántas unidades se vendieron de cada producto y cuál fue el más vendido?
- ¿Cuáles son los tres productos que más dinero generaron?
- ¿Cuál es el producto estrella de cada ciudad (el que más veces aparece en sus ventas)?

### Análisis por fecha
- ¿Cuánto se vendió en un día y cuál fue su ticket promedio?
- ¿Cuál fue la mejor semana de ventas (siete días consecutivos con mayor total)?

### Clientes
- ¿Qué clientes compraron más de una vez y qué porcentaje representan?
- ¿Cuál es el primer cliente de la temporada que compró una sola vez (para enviarle un cupón de regreso)?

### Campañas comerciales
- ¿Qué dos productos distintos suman exactamente el valor de una tarjeta regalo de $87.000?
- ¿Qué dos productos se acercan más a un presupuesto corporativo sin superarlo?

## Estructura del proyecto

    cafe-origen-analitica/
    │
    ├── src/
    │   ├── datos.js           Las 12 ventas reales de muestra
    │   ├── catalogo.js        Catálogo de productos con sus precios
    │   ├── analitica.js       Funciones del motor (indicadores, agrupaciones, rankings, optimizaciones)
    │   ├── generador.js       Generador de ventas al azar y versiones instrumentadas
    │   ├── reporte.js         Reporte final v1.0 (el que se ejecuta)
    │   ├── explorar.js        Exploración de los datos
    │   ├── verificar.js       Verificación de resultados
    │   └── medir.js           Mediciones de operaciones y tiempos (incluye v0.1 vs v1.0)
    │
    ├── bitacora.md            Diario de desarrollo y decisiones
    ├── RENDIMIENTO.md         Informe de rendimiento y complejidad
    └── README.md              Este archivo

## Tratamiento de datos

El proyecto contempla problemas de calidad de los datos:

- Diferencias de mayúsculas y espacios en las ciudades ("medellín", "Bogotá "): se normalizan con `trim()` y `toLowerCase()` al procesar. Los datos originales no se modifican.
- Registros con cantidad igual a cero (la venta 8): se conservan en los datos pero no cuentan como ventas efectivas en los indicadores.
- Ausencia de un catálogo de clientes: los códigos se usan tal como vienen.

## Rendimiento

El reporte v1.0 usa solo funciones de tiempo lineal. Con 100.000 ventas el cálculo tarda unos 0,12 segundos, frente a unos 49 segundos de la v0.1. El detalle, con la complejidad de cada función y las mediciones, está en [`RENDIMIENTO.md`](RENDIMIENTO.md).

## Documentación

- [`bitacora.md`](bitacora.md): diccionario de datos, casos borde, pseudocódigo, trazas, errores depurados, optimizaciones y resumen de cada MiniReto.
- [`RENDIMIENTO.md`](RENDIMIENTO.md): complejidad de tiempo y memoria, comparación v0.1 vs v1.0, proyección y riesgos.

## Versión

**Café Origen Analítica v1.0** — Producto final: indicadores, agrupaciones y rankings, clientes recurrentes con `Set` y `Map`, combos de regalo, producto estrella por ciudad, cliente para cupón, mejor semana con ventana deslizante, y reporte por consola con datos reales o generados.