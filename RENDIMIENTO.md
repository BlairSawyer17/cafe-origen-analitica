# Rendimiento del motor — Café Origen Analítica v0.2

Documento técnico de rendimiento del motor de analítica de ventas. `n` es el número de ventas; `c`, `p` y `r` son el número de ciudades, productos y clientes recurrentes distintos.

## Metodología

- **Operaciones:** conteos de visitas y comparaciones con las versiones instrumentadas (`generador.js`, `medir.js`) usando `n = 10.000`. Donde no existe versión instrumentada, el conteo es analítico (derivado del código) y está marcado con (a).
- **Tiempo:** `console.time` / `console.timeEnd` con etiqueta fija, sobre datos de `generarVentas(n)`.
- **Datos de referencia (medidos):** `clientesRecurrentes` con n = 1.000 … 16.000 y 100.000 (ver `bitacora.md`, Día 6).

## Tabla de rendimiento (n = 10.000)

| Función | Qué hace | Tiempo | Espacio | Justificación | Medido con 10.000 ventas |
|---|---|---|---|---|---|
| `valorVenta` | Devuelve precio × cantidad | O(1) | O(1) | Una multiplicación y validaciones sin ciclos. | 1 operación (a) |
| `totalVendido` | Suma el valor de las ventas con cantidad > 0 | O(n) | O(1) | Un `for...of` con un acumulador. | n = 10.000 visitas (a) |
| `totalVentasI` (versión con `filter/map/reduce`) | Igual, instrumentada | O(n) | O(n) | Tres pasadas; `filter` y `map` crean arreglos. | 30.000 visitas, 10.000 comparaciones |
| `unidadesVendidas` | Suma unidades | O(n) | O(1) | Un ciclo y un acumulador. | 10.000 visitas (a) |
| `ventaMayor` | Devuelve el registro de mayor valor | O(n) | O(1) | Un ciclo; guarda una referencia. | 10.000 visitas, 29.999 comparaciones |
| `ticketPromedio` | Total ÷ ventas válidas | O(n) | O(1) | Un ciclo para contar + `totalVendido` (2n en total, la constante se elimina). | ≈ 20.000 visitas (a) |
| `ventasPorCiudad` | Total vendido en una ciudad | O(n) | O(1) | Un ciclo con comparación de cadenas normalizadas. | 10.000 visitas (a) |
| `ventasDelDia` | Total de una fecha | O(n) | O(1) | Un `reduce` sin arreglos intermedios. | 10.000 visitas (a) |
| `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM` | Versiones con métodos de arreglo | O(n) | O(n) | `filter` + `map` crean arreglos de hasta n elementos. | ≈ 30.000 visitas (a) |
| `totalPorCiudad` | Total por ciudad (objeto) | O(n) | O(c) | Un ciclo; una clave por ciudad distinta. | 10.000 visitas, 10.000 comparaciones |
| `unidadesPorProducto` | Unidades por producto | O(n) | O(p) | Un ciclo; una clave por producto. | 10.000 visitas (a) |
| `productoMasVendido` | Producto con más unidades | O(n + p log p) | O(p) | Agrupa en un ciclo y ordena los p productos. | ≈ 10.000 visitas + ordenar p (a) |
| `topProductosPorValor` | Top k por dinero generado | O(n + p log p) | O(p) | Agrupa, `Object.entries`, copia con `...`, `sort`, `slice`. | ≈ 10.000 visitas + ordenar p (a) |
| `primeraVenta` | Devuelve la primera venta | O(1) | O(1) | Acceso por índice. | 1 visita, 2 comparaciones |
| `clientesRecurrentes` | Clientes que compraron más de una vez | O(n²) (peor caso O(n³)) | O(r) | Dos ciclos anidados: n(n − 1)/2 comparaciones; `includes` recorre `recurrentes` cuando hay coincidencia. | 49.995.000 comparaciones (a); ≈ 377 ms según el modelo `k·n²` con k ≈ 3,77·10⁻⁶ |
| `totalCiudadCadena` | Total de una ciudad con `map/filter/map/reduce` | O(n) | O(n) | 4 recorridos, 3 arreglos nuevos (+ n copias de objetos). | ≈ 40.000 visitas (a); 3.079 ms |
| `totalCiudadUnaPasada` | Total de una ciudad en un ciclo | O(n) | O(1) | 1 recorrido, sin arreglos. | 10.000 visitas (a); 1.346ms |

## Proyección: 1.000.000 de ventas

Las funciones lineales se proyectan por proporcionalidad (n × 100 respecto a 10.000, operaciones × 100). Para `clientesRecurrentes` se usa la medición real de 100.000 ventas (38.483 ms) multiplicada por (10)² = 100, porque n crece ×10 y el tiempo ×100.

| Reporte / función | Crecimiento | Estimación con 1.000.000 | Base del cálculo |
|---|---|---|---|
| `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `ventasDelDia`, `totalPorCiudad`, `unidadesPorProducto` | O(n) | ≈ 1.000.000 – 2.000.000 visitas; fracción de segundo | Visitas × 100 desde n = 10.000 (tiempo no medido; confirmar con `console.time`). |
| `totalVentasI` (cadena) | O(n) | 3.000.000 visitas | Medido: 300.000 con n = 100.000, × 10. |
| `totalCiudadCadena` | O(n) tiempo, O(n) espacio | ≈ 4.000.000 visitas y 3 arreglos de hasta 1.000.000 de elementos | Analítico. |
| `totalCiudadUnaPasada` | O(n) tiempo, O(1) espacio | ≈ 1.000.000 visitas, memoria constante | Analítico. |
| `primeraVenta` | O(1) | 1 visita | No depende de n. |
| **`clientesRecurrentes`** | **O(n²)** | **≈ 3.848.300 ms ≈ 64 minutos (≈ 5·10¹¹ comparaciones)** | 38.483 ms × 100 (medición con n = 100.000). |

## Riesgos (de mayor a menor)

**Criterio:** primero la rapidez con que crece el tiempo al aumentar los datos (O(n²) pesa más que O(n)), y a igualdad de tiempo, la memoria adicional (O(n) pesa más que O(1)).

1. **`clientesRecurrentes`** — O(n²) en tiempo, con peor caso O(n³). Duplicar las ventas multiplica el tiempo por 4; con un millón tarda cerca de una hora.
2. **`totalCiudadCadena`** — O(n) en tiempo pero 4 recorridos y memoria O(n) con arreglos y objetos copiados; riesgo en un servidor con memoria limitada.
3. **Versiones con métodos (`totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM`, `totalVentasI`)** — O(n) con memoria O(n) por arreglos intermedios.
4. **`topProductosPorValor` y `productoMasVendido`** — O(n + p log p); el ordenamiento solo preocupa si el catálogo de productos crece mucho.
5. **`totalPorCiudad` y `unidadesPorProducto`** — O(n) con memoria O(c) / O(p); casi constantes con catálogos pequeños.
6. **Funciones O(n) con memoria O(1)** (`totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `ventasDelDia`, `totalCiudadUnaPasada`) — riesgo bajo.
7. **`valorVenta` y `primeraVenta`** — O(1), sin riesgo.

## Plan de optimización (sin implementar)

**Función de mayor riesgo:** `clientesRecurrentes`.

- **¿Qué trabajo se repite?** Cada vez que una venta se compara con otra, se vuelve a comparar el mismo cliente contra todas las demás ventas posteriores. Además, cuando hay coincidencia, `includes` vuelve a recorrer los clientes ya encontrados para verificar si ya estaban.
- **¿Qué información se podría guardar para no buscarla de nuevo?** Un registro de **cuántas veces ha aparecido cada cliente** (por ejemplo, un `Map` de cliente → contador). Al recorrer las ventas una sola vez, se consulta y actualiza el contador de ese cliente en tiempo constante; al terminar, los clientes con contador ≥ 2 son los recurrentes.
- **Resultado esperado:** pasar de O(n²) a **O(n)** en tiempo, con memoria adicional O(k), donde k es el número de clientes distintos. Con un millón de ventas el reporte pasaría de cerca de una hora a una fracción de segundo.
- **Paso intermedio ya documentado:** reemplazar el arreglo `recurrentes` por un `Set` reduce el peor caso de O(n³) a O(n²), pero mantiene los ciclos anidados.
