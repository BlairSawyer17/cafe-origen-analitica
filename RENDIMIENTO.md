# Rendimiento del motor — Café Origen Analítica v1.0

Documento técnico de rendimiento del motor de analítica de ventas. En todo el documento:

- `n` = número de ventas (o de días, en las funciones de series diarias).
- `c`, `p`, `k`, `r`, `m` = ciudades, productos, clientes distintos, clientes recurrentes y productos del catálogo.
- Los tiempos son de una máquina de prueba con Node.js; en otro computador variarán, pero **las proporciones y el crecimiento se mantienen**. Los comandos para reproducirlos están al final.

## 1. Comparación v0.1 vs. v1.0

**v0.1** es el reporte original más el reporte de clientes recurrentes de ciclos anidados. **v1.0** es el reporte final (`src/reporte.js`): usa las versiones optimizadas y agrega cinco secciones nuevas (clientes recurrentes con Map, producto estrella por ciudad, combo de regalo, cliente para cupón y mejor semana). Ambas versiones se miden en `src/medir.js` con las funciones `calcularReporteV01` y `calcularReporteV10`, que ejecutan todos los cálculos del reporte sin imprimir.

### Tiempo del cálculo del reporte (`node src/medir.js`)

| Ventas (n) | v0.1 | v1.0 | Mejora |
|---:|---:|---:|---:|
| 10.000 | 447,0 ms | 23,9 ms | ×19 |
| 100.000 | 49.116 ms | 121,2 ms | **×405** |

### Tiempo del comando completo (`node src/reporte.js n`)

El reporte imprime al final su propio "Tiempo total del reporte" (con `console.time`, incluye la impresión en pantalla). La segunda columna es el tiempo de punta a punta del comando, medido con `time` (incluye el arranque de Node y la generación de datos).

| Comando | Tiempo del reporte | Tiempo total del comando |
|---|---:|---:|
| `node src/reporte.js` (12 ventas reales) | ≈ 26 ms | 46.636ms |
| `node src/reporte.js 10000` | ≈ 39 ms | 106.166ms |
| `node src/reporte.js 100000` | ≈ 142 ms | 460.795ms |
| `node src/reporte.js 1000000` | ≈ 1,5 s | 2.908s |

**Lectura:**

- La v0.1 crece de forma cuadrática: al multiplicar n por 10 (10.000 → 100.000) su tiempo se multiplica por ≈ 110, cercano a ×100. La v1.0 crece de forma lineal: ×5 (de 24 ms a 121 ms) por 10 veces más datos; el calentamiento de JavaScript explica que no sea exactamente ×10.
- Con 100.000 ventas la v1.0 calcula todo en ≈ 0,1 s, frente al límite del marketplace de **1 s** y al criterio de entrega de **5 s**.
- La v1.0 hace **más trabajo** que la v0.1 (cinco secciones nuevas) y aun así es unas 400 veces más rápida con 100.000 ventas.

## 2. Tabla de complejidad de todas las funciones

Conteos marcados con (a) son analíticos (derivados del código); los demás se midieron con `medir.js` con n = 10.000 (o el tamaño indicado).

### Indicadores básicos (Día 1 a 4)

| Función | Qué hace | Tiempo | Espacio | Justificación | n = 10.000 |
|---|---|---|---|---|---|
| `valorVenta` | precio × cantidad, con validación | O(1) | O(1) | Una multiplicación. | 1 operación (a) |
| `totalVendido` | Suma de ventas con cantidad > 0 | O(n) | O(1) | Un `for...of` con acumulador. | 10.000 visitas (a) |
| `unidadesVendidas` | Suma de unidades | O(n) | O(1) | Un ciclo y un acumulador. | 10.000 visitas (a) |
| `ventaMayor` | Registro de mayor valor | O(n) | O(1) | Un ciclo; guarda una referencia. | 10.000 visitas, 29.999 comparaciones |
| `ticketPromedio` | Total ÷ ventas válidas | O(n) | O(1) | Un ciclo contador + `totalVendido` (2n → O(n)). | ≈ 20.000 visitas (a) |
| `ventasPorCiudad` | Total de una ciudad | O(n) | O(1) | Un ciclo con comparación normalizada. | 10.000 visitas (a) |
| `ventasDelDia` | Total de una fecha | O(n) | O(1) | Un `reduce` sin arreglos intermedios. | 10.000 visitas (a) |

### Versiones con métodos de arreglo y agrupaciones (Día 3)

| Función | Qué hace | Tiempo | Espacio | Justificación | n = 10.000 |
|---|---|---|---|---|---|
| `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM` | Versiones con `filter`/`map`/`reduce` | O(n) | O(n) | `filter` y `map` crean arreglos de hasta n elementos. | ≈ 30.000 visitas (a) |
| `totalPorCiudad` | Total por ciudad | O(n) | O(c) | Un ciclo; una clave por ciudad distinta. | 10.000 visitas, 10.000 comparaciones |
| `unidadesPorProducto` | Unidades por producto | O(n) | O(p) | Un ciclo; una clave por producto. | 10.000 visitas (a) |
| `productoMasVendido` | Producto con más unidades | O(n + p log p) | O(p) | Agrupa en un ciclo y ordena los p productos. | ≈ 10.000 visitas + ordenar p (a) |
| `topProductosPorValor` | Top k por dinero | O(n + p log p) | O(p) | Agrupa, `Object.entries`, copia con `...`, `sort`, `slice`. | ≈ 10.000 visitas + ordenar p (a) |

### Cadena vs. una pasada (Día 7)

| Función | Qué hace | Tiempo | Espacio | Justificación | n = 10.000 |
|---|---|---|---|---|---|
| `totalCiudadCadena` | Total de ciudad con `map/filter/map/reduce` | O(n) | O(n) | 4 recorridos, 3 arreglos nuevos (+ n copias de objetos). | ≈ 40.000 visitas (a); 15,5 ms |
| `totalCiudadUnaPasada` | Total de ciudad en un ciclo | O(n) | O(1) | 1 recorrido, sin arreglos. | 10.000 visitas (a); 4,3 ms |

### Clientes recurrentes (Día 6 y 9)

| Función | Qué hace | Tiempo | Espacio | Justificación | n = 10.000 |
|---|---|---|---|---|---|
| `clientesRecurrentes` (v0.1, solo referencia) | Recurrentes con ciclos anidados | **O(n²)** (peor caso O(n³)) | O(r) | n(n − 1)/2 comparaciones; `includes` recorre `recurrentes` en cada coincidencia. | 49.995.000 comparaciones (a); ≈ 644 ms |
| `clientesRecurrentesSet` | Recurrentes con dos `Set` | O(n) | O(k) | Un recorrido; `has`/`add` son O(1). | ≈ 4,1 ms |
| `comprasPorCliente` | Map cliente → compras | O(n) | O(k) | Un recorrido; `get`/`set` O(1). | — |
| `clientesRecurrentesMap` | Recurrentes desde el Map | O(n) | O(k) | Un recorrido para contar + uno sobre k clientes. | ≈ 3,5 ms |

### Campaña de fin de año (Día 10)

| Función | Qué hace | Tiempo | Espacio | Justificación | Medido |
|---|---|---|---|---|---|
| `comboRegaloFuerzaBruta` | Par que suma el valor, probando todos los pares | O(m²) | O(1) | Dos ciclos anidados: m(m − 1)/2 pares. | 28 pares con m = 8 (a) |
| `comboRegalo` | Par que suma el valor con Map de complementos | O(m) | O(m) | Un recorrido; consulta y guarda en el Map en O(1). | 3 pasos para 87.000 |
| `productoEstrellaPorCiudad` | Producto más frecuente por ciudad | O(n) | O(n) en el peor caso; en la práctica O(c·p) | Un recorrido con Maps; luego se recorren los Maps (suma de tamaños ≤ n). | ≈ 17 ms con n = 100.000 |
| `primerClienteUnico` | Primer cliente con una sola compra | O(n) | O(k) | Dos recorridos (2n) y un Map. | ≈ 23 ms con n = 100.000 |

### Series diarias y presupuesto (Día 11 y 12)

| Función | Qué hace | Tiempo | Espacio | Justificación | Medido |
|---|---|---|---|---|---|
| `mejorSemanaBruta` | Mejor bloque de k días sumando cada bloque | O(n·k) | O(1) | (n − k + 1) bloques × k sumas. | k = 1.000, n = 100.000: 105,9 ms |
| `mejorSemana` | Mejor bloque con ventana deslizante | **O(n)** | O(1) | k sumas iniciales + (n − k) desplazamientos O(1). No depende de k. | k = 1.000, n = 100.000: 0,59 ms |
| `parMasCercano` | Par con mayor suma sin superar el presupuesto | O(m log m) | O(m) | `sort` O(m log m) + dos punteros O(m); domina el ordenamiento. Espacio por la copia ordenada. | m = 8: instantáneo |
| `totalesDeSeptiembre` | Total por cada día de septiembre (días sin ventas = 0) | O(n + d) = O(n) | O(d) | Un recorrido de las ventas + un ciclo de 30 días (d es fijo). | — |

### Generación y medición

| Función | Tiempo | Espacio | Nota |
|---|---|---|---|
| `generarVentas(n)`, `generarVentasDiarias(n)` | O(n) | O(n) | Un ciclo que crea n elementos. |
| `primeraVenta` | O(1) | O(1) | Acceso por índice. |
| Versiones instrumentadas (`totalVentasI`, `ventaMayorI`, `totalPorCiudadI`) | O(n) | O(n) / O(1) / O(c) | Igual que las originales, sumando un contador. |

### ¿Alguna función del reporte final es O(n²)?

**No.** El reporte v1.0 (`ejecutarReporte`) solo usa estas funciones del motor:

| Función usada por el reporte | Tiempo |
|---|---|
| `ventaMayor`, `totalVendidoM`, `unidadesVendidasM`, `ticketPromedio`, `totalPorCiudad`, `unidadesPorProducto`, `productoMasVendido`, `ventasDelDia` | O(n) |
| `topProductosPorValor` | O(n + p log p) |
| `clientesRecurrentesMap`, `comprasPorCliente`, `primerClienteUnico` | O(n) |
| `productoEstrellaPorCiudad` | O(n) |
| `totalesDeSeptiembre`, `mejorSemana` | O(n) y O(d), con d = 30 días |
| `comboRegalo`, `parMasCercano` | O(m), O(m log m) con m = 8 productos |
| `ventas.filter(...)` del resumen por día | O(n) |

Ninguna usa ciclos anidados sobre las ventas ni `includes` dentro de un ciclo. Las versiones lentas (`clientesRecurrentes`, `mejorSemanaBruta`, `comboRegaloFuerzaBruta`) se conservan solo como referencia de verificación y de comparación.

## 3. Proyección: 1.000.000 de ventas

| Reporte | Estimación | Base |
|---|---|---|
| **v1.0 completo** | **≈ 2 s medido de punta a punta** | Medición real con `node src/reporte.js 1000000` (la v1.0 es lineal, así que no hace falta extrapolar). |
| v0.1 completo | ≈ 1,4 horas | Extrapolación cuadrática: 49 s × 100 ≈ 4.900 s (el tiempo de la v0.1 con 100.000 ventas multiplicado por 10² al pasar a 1.000.000). |
| `clientesRecurrentes` original | ≈ 1 hora | 38,5 s × 100 (medición del Día 6). |
| `clientesRecurrentesSet` / `Map` | ≈ 0,5 – 0,7 s | Medición del Día 9 con 1.000.000 de ventas. |

## 4. Riesgos (de mayor a menor)

**Criterio:** primero la rapidez con que crece el tiempo al aumentar los datos (O(n²) pesa más que O(n)); a igualdad de tiempo, la memoria adicional (O(n) pesa más que O(1)). Riesgo = qué pasaría si esa función se usara con datos grandes.

1. **`clientesRecurrentes` (v0.1)** — O(n²), peor caso O(n³). Ya no está en el reporte; reemplazada por `Set`/`Map`.
2. **`mejorSemanaBruta`** — O(n·k); se vuelve cuadrática si k crece con n. No está en el reporte.
3. **`comboRegaloFuerzaBruta`** — O(m²); sin riesgo con 8 productos, pero crecería mal con un catálogo grande.
4. **`totalCiudadCadena`** — O(n) pero con 4 recorridos y memoria O(n). No está en el reporte.
5. **`totalVendidoM`, `unidadesVendidasM`** (sí usadas en el reporte) — O(n) en tiempo y **O(n) en memoria** por los arreglos intermedios. Es el principal punto de mejora de memoria que queda.
6. **`topProductosPorValor`, `productoMasVendido`, `parMasCercano`** — O(n + p log p) / O(m log m); solo importan si el catálogo crece mucho.
7. **`productoEstrellaPorCiudad`, `totalPorCiudad`, `unidadesPorProducto`, `primerClienteUnico`, `clientesRecurrentesSet/Map`** — O(n) con memoria proporcional a las claves distintas.
8. **Funciones O(n) con memoria O(1) y funciones O(1)** — riesgo bajo.

## 5. Optimizaciones aplicadas y pendientes

| Problema | Trabajo repetido | Solución aplicada | Resultado |
|---|---|---|---|
| Clientes recurrentes | Comparar cada venta con todas las demás y recorrer `recurrentes` | Guardar los clientes ya vistos (Set) o sus compras (Map) | O(n²) → O(n); de ≈ 38 s a ≈ 40 ms con 100.000 ventas |
| Total por ciudad | 4 recorridos y 3 arreglos intermedios | Un solo ciclo con acumulador | Memoria O(n) → O(1) |
| Combo de regalo | Probar todos los pares | Map de complementos | O(m²) → O(m) |
| Mejor semana | Re-sumar k días en cada bloque | Ventana deslizante | O(n·k) → O(n) |
| **Pendiente** | `totalVendidoM` y `unidadesVendidasM` crean arreglos intermedios | Sustituir por `totalVendido` y `unidadesVendidas` en el reporte | Reducir memoria de O(n) a O(1) |

## 6. Cómo reproducir las mediciones

```
node src/medir.js                        # operaciones, tiempos de cada función y comparación v0.1 vs v1.0 (tarda ~1 minuto)
node src/verificar.js                    # comprobaciones de correctitud
node src/reporte.js 1000000              # el reporte imprime su propio tiempo al final
```