# Bitácora — Café Origen Analítica

# Día 1 — Datos y exploración

## Diccionario de datos

| Campo | Tipo de dato | Descripción |
| :--- | :--- | :--- |
| id | Entero | Identificador único de la venta |
| fecha | Texto (AAAA-MM-DD) | Fecha de realización del pedido. En JavaScript se guarda como cadena, no como `Date`. |
| cliente | Texto | Código del cliente (por ejemplo "C01") |
| producto | Texto | Nombre del producto comprado |
| ciudad | Texto | Ciudad desde la que se realiza el pedido |
| cantidad | Entero | Número de unidades solicitadas |
| precio | Numérico | Valor monetario por unidad del producto (COP) |

## Casos borde detectados

### 1. Nombres de las ciudades
- **Problema:** En la venta con `id: 5` la ciudad está escrita como "medellín" en lugar de "Medellín". Además, los datos reales pueden traer espacios sobrantes ("Bogotá ").
- **Riesgo:** JavaScript distingue mayúsculas, tildes y espacios, por lo que "Medellín", "medellín" y "Medellín " se tratarían como ciudades distintas al agrupar o comparar.
- **Decisión:** No modificar `datos.js`. Normalizar al procesar con `trim().toLowerCase()`, tanto en la comparación como al usar la ciudad como clave de un objeto.

### 2. Cantidad igual a cero
- **Problema:** En la venta con `id: 8` la cantidad es 0.
- **Riesgo:** No es una venta efectiva y no existe un campo de estado (cancelada, pendiente, completada). Puede ser un error de digitación, una cancelación o un pedido erróneo, y distorsionaría el ticket promedio si se contara como venta.
- **Decisión:** Dejar el registro en los datos, excluirlo de los indicadores (solo cuentan registros con `cantidad > 0`) y marcarlo como pendiente de revisión con el área comercial.

### 3. Sin catálogo de clientes
- **Problema:** Los clientes son códigos ("C01" … "C08") y no existe un catálogo que permita verificar que todos son válidos.
- **Riesgo:** No se puede confirmar que un código no haya sido digitado mal, ni que cada código corresponda a un único cliente.
- **Decisión:** Mantener los códigos tal como vienen y solicitar (o construir) un catálogo de clientes para validar existencia y unicidad.

---

# Día 2 — Indicadores con ciclos

## Plan de indicadores en pseudocódigo

Todos los indicadores usan `valorVenta(venta) = precio × cantidad` y solo consideran ventas con `cantidad > 0`.

### ¿Cuánto se vendió? (patrón acumulador)

- **Recorro:** cada venta del arreglo.
- **Condición:** `cantidad > 0`.
- **Acumulo:** el valor de la venta (`precio × cantidad`).
- **Inicio:** `total = 0`.

```
Definir total Como Real
total <- 0

Para Cada venta De ventas
    Si venta.cantidad > 0 Entonces
        total <- total + valorVenta(venta)
    FinSi
FinPara

Retornar total
```

### ¿Cuántas unidades salieron? (patrón acumulador)

- **Recorro:** cada venta.
- **Condición:** `cantidad > 0`.
- **Acumulo:** la cantidad de unidades.
- **Inicio:** `totalUni = 0`.

```
Definir totalUni Como Entero
totalUni <- 0

Para Cada venta De ventas
    Si venta.cantidad > 0 Entonces
        totalUni <- totalUni + venta.cantidad
    FinSi
FinPara

Retornar totalUni
```

### ¿Cuál fue la venta más grande? (patrón máximo)

- **Recorro:** cada venta.
- **Condición:** `cantidad > 0` y que su valor supere al del máximo actual (o que aún no haya máximo).
- **Guardo:** el registro completo, no solo el valor.
- **Inicio:** `ventaMax = nulo` (así un arreglo vacío devuelve `nulo` y no un registro inventado).

```
Definir ventaMax Como Registro
ventaMax <- nulo

Para Cada venta De ventas
    Si venta.cantidad > 0 Entonces
        Si ventaMax = nulo O valorVenta(venta) > valorVenta(ventaMax) Entonces
            ventaMax <- venta
        FinSi
    FinSi
FinPara

Retornar ventaMax
```

### ¿Cuánto gasta en promedio un cliente por compra? (contador + acumulador)

- **Recorro:** cada venta para contar las válidas; el total se obtiene con `totalVendido`.
- **Condición:** `cantidad > 0`.
- **Cuento:** `ventasValidas`.
- **Inicio:** `ventasValidas = 0`.
- **Caso borde:** si `ventasValidas = 0` se retorna 0 para evitar `0 / 0 = NaN`.

```
Definir ventasValidas Como Entero
ventasValidas <- 0

Para Cada venta De ventas
    Si venta.cantidad > 0 Entonces
        ventasValidas <- ventasValidas + 1
    FinSi
FinPara

Si ventasValidas = 0 Entonces
    Retornar 0
FinSi

Retornar totalVendido(ventas) / ventasValidas
```

### ¿Cuánto se vendió en una ciudad? (acumulador con filtro de texto)

- **Recorro:** cada venta.
- **Condición:** la ciudad normalizada (`trim` + `toLowerCase`) coincide con la ciudad buscada normalizada **y** `cantidad > 0`.
- **Acumulo:** el valor de la venta.
- **Inicio:** `totalCiudad = 0`.

```
Definir totalCiudad Como Real
totalCiudad <- 0
ciudadBuscada <- minusculas(recortar(ciudad))

Para Cada venta De ventas
    Si minusculas(recortar(venta.ciudad)) = ciudadBuscada Y venta.cantidad > 0 Entonces
        totalCiudad <- totalCiudad + valorVenta(venta)
    FinSi
FinPara

Retornar totalCiudad
```

## Pruebas con diferentes entradas

Se probó cada función con tres escenarios:

1. El arreglo completo con los 12 registros.
2. Un arreglo con un único registro (la primera venta).
3. Un arreglo vacío.

Resultados esperados (verificados ejecutando el código; todos coinciden):

| Función | Arreglo completo | Un registro | Arreglo vacío |
| :--- | ---: | ---: | ---: |
| totalVendido() | 985000 | 84000 | 0 |
| unidadesVendidas() | 21 | 2 | 0 |
| ventaMayor() | Registro ID 10 | Registro ID 1 | null |
| ticketPromedio() | 89545.45 | 84000 | 0 |
| ventasPorCiudad("Medellín") | 356000 | 84000 | 0 |

## Casos especiales

- `valorVenta(ventas[0])` devuelve 84000.
- `valorVenta(null)` devuelve 0 gracias a la protección implementada.
- `ventaMayor([ventas[7]])` devuelve `null` porque la cantidad es cero.

## Comportamiento con arreglos vacíos

| Función | Resultado | Justificación |
| :--- | :--- | :--- |
| totalVendido() | 0 | No hay valores que acumular. |
| unidadesVendidas() | 0 | No existen unidades vendidas. |
| ventaMayor() | null | No existe un registro que pueda seleccionarse. |
| ticketPromedio() | 0 | No hay ventas válidas; se evita la división por cero. |
| ventasPorCiudad() | 0 | No existen ventas para la ciudad indicada. |

## Tabla de trazas

### 1. Traza del total vendido

Se recorre el arreglo completo y se calcula el valor de cada venta (precio × cantidad). Solo se acumulan los registros con cantidad mayor que cero.

| ID | Precio | Cantidad | Valor de venta | Total acumulado |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 42000 | 2 | 84000 | 84000 |
| 2 | 26000 | 1 | 26000 | 110000 |
| 3 | 95000 | 1 | 95000 | 205000 |
| 4 | 42000 | 1 | 42000 | 247000 |
| 5 | 45000 | 3 | 135000 | 382000 |
| 6 | 26000 | 2 | 52000 | 434000 |
| 7 | 120000 | 1 | 120000 | 554000 |
| 8 | 42000 | 0 | 0 (se omite) | 554000 |
| 9 | 45000 | 2 | 90000 | 644000 |
| 10 | 42000 | 4 | 168000 | 812000 |
| 11 | 95000 | 1 | 95000 | 907000 |
| 12 | 26000 | 3 | 78000 | 985000 |

**Resultado:** el total vendido es $985000.

### 2. Traza de ventas por ciudad

Se consulta "Medellín". Para comparar se normalizan las cadenas con `trim()` y `toLowerCase()`. Se acumula el valor de las ventas que coinciden y tienen cantidad mayor que cero.

| ID | Ciudad original | ¿Coincide? | Valor agregado | Total acumulado |
| ---: | :--- | :---: | ---: | ---: |
| 1 | Medellín | Sí | 84000 | 84000 |
| 2 | Bogotá | No | 0 | 84000 |
| 3 | Cali | No | 0 | 84000 |
| 4 | Medellín | Sí | 42000 | 126000 |
| 5 | medellín | Sí | 135000 | 261000 |
| 6 | Bogotá | No | 0 | 261000 |
| 7 | Bogotá | No | 0 | 261000 |
| 8 | Cali | No | 0 | 261000 |
| 9 | Cali | No | 0 | 261000 |
| 10 | Pereira | No | 0 | 261000 |
| 11 | Medellín | Sí | 95000 | 356000 |
| 12 | Bogotá | No | 0 | 356000 |

**Resultado:** el total vendido en Medellín es $356000.

## Comparación de resultados

Las trazas manuales coinciden con los resultados del programa.

| Indicador | Resultado manual | Resultado del programa |
| :--- | ---: | ---: |
| Total vendido | 985000 | 985000 |
| Ventas en Medellín | 356000 | 356000 |

---

# Día 3 — Del ciclo al método

## 1. Versiones con métodos de arreglos

### totalVendidoM(ventas)

- **¿Qué recorro?** El arreglo completo de ventas.
- **¿Qué filtro?** Las ventas con cantidad mayor que cero, con `filter()`.
- **¿Qué transformo?** Cada registro en su valor monetario, con `map()` y `valorVenta()`.
- **¿Qué acumulo?** El dinero de cada venta, con `reduce()` y valor inicial 0.
- **¿Cómo agrupo?** No se agrupa; se obtiene un único número.

### unidadesVendidasM(ventas)

- **¿Qué recorro?** El arreglo de ventas.
- **¿Qué filtro?** Las ventas con cantidad mayor que cero.
- **¿Qué transformo?** Cada objeto en su cantidad de unidades.
- **¿Qué acumulo?** La suma de unidades con `reduce()` (valor inicial 0).
- **¿Cómo agrupo?** No se agrupa; se obtiene un único total.

### ventasPorCiudadM(ventas, ciudad)

- **¿Qué recorro?** El arreglo completo de ventas.
- **¿Qué filtro?** Las ventas cuya ciudad coincide con la buscada y cuya cantidad es mayor que cero.
- **¿Qué transformo?** Los registros seleccionados en su valor monetario.
- **¿Qué acumulo?** El dinero de las ventas que coinciden.
- **¿Cómo agrupo?** No se crean grupos; se obtiene el total de una ciudad.

La comparación de ciudades normaliza con `trim()` y `toLowerCase()`.

## 2. Funciones de agrupación

### totalPorCiudad(ventas)

- **¿Qué recorro?** Todos los registros.
- **¿Qué filtro?** Las ventas con cantidad mayor que cero.
- **¿Qué transformo?** El nombre de la ciudad se normaliza para evitar duplicados.
- **¿Qué acumulo?** El valor monetario de cada venta.
- **¿Cómo agrupo?** Con un objeto que usa la ciudad normalizada como clave y el total como valor.

> Nota: por la normalización las claves quedan en minúscula (`medellín`, `bogotá`, `cali`, `pereira`). Es un diccionario interno; al mostrarlas en un reporte se capitalizan para presentación.

### unidadesPorProducto(ventas)

- **¿Qué recorro?** Todos los registros.
- **¿Qué filtro?** Las ventas con cantidad mayor que cero.
- **¿Qué transformo?** Cada registro en el par producto–cantidad.
- **¿Qué acumulo?** Las unidades de cada producto.
- **¿Cómo agrupo?** Con un objeto con el producto como clave y la cantidad acumulada como valor.

## 3. Funciones de ranking

### topProductosPorValor(ventas, k)

- **¿Qué recorro?** Todos los registros.
- **¿Qué filtro?** Las ventas con cantidad mayor que cero.
- **¿Qué transformo?** Cada registro en su valor monetario con `valorVenta()`.
- **¿Qué acumulo?** El dinero generado por cada producto.
- **¿Cómo agrupo?** Con un objeto con el producto como clave y el dinero acumulado como valor.

Luego `Object.entries()` convierte el objeto en un arreglo de pares `[producto, valor]`, se copia con el operador de propagación (`...`), se ordena con `sort((a, b) => b[1] - a[1])` de mayor a menor y `slice(0, k)` devuelve los primeros k. Si `k` no es un entero positivo, la función devuelve `[]`.

## 4. Resultados obtenidos

### Total vendido por ciudad

| Ciudad | Total vendido |
| :--- | ---: |
| Medellín | $356000 |
| Bogotá | $276000 |
| Cali | $185000 |
| Pereira | $168000 |

Se obtienen cuatro ciudades gracias a la normalización, sin grupos duplicados ("medellín" quedó con "Medellín").

### Unidades vendidas por producto

| Producto | Unidades |
| :--- | ---: |
| Origen Huila 500 g | 7 |
| Origen Nariño 250 g | 6 |
| Origen Sierra 500 g | 5 |
| Prensa francesa | 2 |
| Molino manual | 1 |

(Total: 21 unidades, igual a `unidadesVendidas`.)

### Top 3 productos por valor generado

| Posición | Producto | Valor generado |
| ---: | :--- | ---: |
| 1 | Origen Huila 500 g | $294000 |
| 2 | Origen Sierra 500 g | $225000 |
| 3 | Prensa francesa | $190000 |

## 5. Verificación de resultados

`verificar.js` compara cada versión con ciclo contra su versión con métodos usando los mismos datos:

| Par | Resultado |
| :--- | :---: |
| totalVendido vs totalVendidoM | OK |
| unidadesVendidas vs unidadesVendidasM | OK |
| ventasPorCiudad vs ventasPorCiudadM | OK |
| Orden original del arreglo `ventas` conservado | OK |

Las funciones de agrupación y ordenamiento trabajan sobre objetos y copias nuevas; nunca ordenan `ventas` directamente.

---

# Día 4 — El primer reporte (v0.1)

## 1. Error: ciudades duplicadas

### Síntoma
Al generar el reporte de ventas por ciudad, Bogotá aparece en dos grupos aunque es la misma ciudad.

### Entrada que produce el error

```javascript
[
    { ciudad: "Bogotá",  cantidad: 1, precio: 26000 },
    { ciudad: "Bogotá ", cantidad: 2, precio: 26000 }
]
```

### Hipótesis
JavaScript distingue cadenas con espacios adicionales o con diferencias de mayúsculas. Al usar `venta.ciudad` directamente como clave de un objeto, cada variante genera un grupo distinto.

### Prueba realizada
Se implementó una versión de prueba que usa `venta.ciudad` como clave sin normalizar. Resultado obtenido:

```javascript
{ "Bogotá": 26000, "Bogotá ": 52000 }
```

Luego se ejecutó `totalPorCiudad()` con normalización (`trim()` y `toLowerCase()`). Resultado obtenido:

```javascript
{ "bogotá": 78000 }
```

### Causa
Se usaban los nombres originales como claves, sin considerar espacios ni mayúsculas.

### Corrección

```javascript
const ciudad = venta.ciudad.trim().toLowerCase();
```

Todas las variantes de una ciudad caen en un único grupo.

---

## 2. Error: ticket promedio igual a NaN

### Síntoma
Al consultar el ticket promedio de una fecha sin ventas, el programa devuelve `NaN` en lugar de un número o un mensaje claro.

### Entrada que produce el error
La fecha `"2026-09-08"`, que al filtrar produce un arreglo vacío `[]`.

### Hipótesis
Hay una división entre cero porque no existen ventas válidas para promediar.

### Prueba realizada
Versión preliminar:

```javascript
return total / ventas.length;   // con [] es 0 / 0
```

En JavaScript `0 / 0` es `NaN`. Después se probó la función del proyecto:

```javascript
const ventasFecha = ventas.filter(venta => venta.fecha === "2026-09-08");
console.log(ticketPromedio(ventasFecha));   // 0
```

También se probó el 2 de septiembre de 2026 (ventas 3 y 4: $95000 y $42000): total $137000 / 2 ventas = **$68500**, que coincide con el programa.

### Causa
La versión preliminar no comprobaba si existían ventas válidas antes de dividir; el denominador era cero.

### Corrección
Se agregó el contador `ventasValidas` (solo cantidad > 0) y la verificación:

```
Si ventasValidas = 0 Entonces
    Retornar 0
FinSi
```

---

## 3. Verificación final del motor

Se ejecutó `node src/reporte.js` y se revisó que:

- El resumen general muestra total vendido, unidades, venta más grande y ticket promedio.
- Las ciudades están agrupadas sin duplicados.
- Los productos muestran sus unidades acumuladas.
- El ranking muestra los tres productos con más valor, en orden descendente.
- El día con ventas (2026-09-02) y el día sin ventas (2026-09-08, valor $0) se muestran sin errores.
- No aparecen `NaN` ni `undefined`.

---

# Día 5 — Predicción y medición del crecimiento

> Nota de honestidad académica: esta predicción debe reflejar lo que tú pensabas **antes** de ejecutar `medir.js`. Si tu predicción original fue distinta, reemplaza el texto de esta sección por la tuya y deja que la comparación del apartado 5 muestre la diferencia; equivocarse en una predicción también es un resultado válido.

## Predicción de crecimiento de operaciones

**Objetivo:** predecir cuánto cambia el número de operaciones de cada función cuando `n` se multiplica por 10.

### 1. Predicción inicial

- **Tamaño inicial del array (n):** 100
- **Tamaño después del incremento (10n):** 1.000

### 2. Predicción por función

| Función | Predicción de visitas | Predicción de comparaciones | Justificación |
|---|---|---|---|
| `totalVendido` | ×10 | ×10 | Cada venta se procesa un número fijo de veces. |
| `ventaMayor` | ×10 | ×10 | Un ciclo; las comparaciones por iteración son constantes (1 a 3). |
| `totalPorCiudad` | ×10 | ×10 | Un ciclo; consultar la clave en un objeto cuesta lo mismo sin importar el tamaño. |
| `primeraVenta` | ×1 | ×1 | Solo mira la posición 0. |

### 3. Análisis individual

**A. `totalVendido`** — Espero ×10. Recorre las ventas con `filter`, `map` y `reduce`; son varias pasadas, pero cada una proporcional a `n`, así que el total crece en la misma proporción que los datos.

**B. `ventaMayor`** — Espero ×10. Dentro del ciclo hay condiciones y comparaciones, pero son una cantidad constante por venta; cambian el número exacto de operaciones (la constante) y no la forma del crecimiento.

**C. `totalPorCiudad`** — Espero ×10. La búsqueda de la ciudad en el objeto es directa (clave → valor) y las ciudades distintas son pocas, por lo que acumular no cambia el crecimiento.

### 4. Conclusión de mi predicción

Creí que las tres funciones tendrían el mismo comportamiento (lineal) y que la que más operaciones haría en total sería `ventaMayor` por sus comparaciones, aunque sin crecer más rápido. La función constante `primeraVenta` no debería crecer.

### 5. Comparación posterior con los resultados

Resultados de `medir.js` (conteos reales, ejecutando el código):

| n | totalVentas (visitas / comp.) | ventaMayor (visitas / comp.) | totalPorCiudad (visitas / comp.) | primeraVenta (visitas / comp.) |
|---:|---:|---:|---:|---:|
| 100 | 300 / 100 | 100 / 299 | 100 / 100 | 1 / 2 |
| 1.000 | 3.000 / 1.000 | 1.000 / 2.999 | 1.000 / 1.000 | 1 / 2 |
| 10.000 | 30.000 / 10.000 | 10.000 / 29.999 | 10.000 / 10.000 | 1 / 2 |
| 100.000 | 300.000 / 100.000 | 100.000 / 299.999 | 100.000 / 100.000 | 1 / 2 |

| Función | Predicción | Resultado obtenido | ¿Predicción acertada? |
|---|---|---|---|
| `totalVendido` | ×10 | ×10 exacto (3n visitas, n comparaciones) | Sí |
| `ventaMayor` | ×10 | ×10 (n visitas, 3n − 1 comparaciones) | Sí |
| `totalPorCiudad` | ×10 | ×10 exacto (n y n) | Sí |
| `primeraVenta` | ×1 | Constante (1 visita, 2 comparaciones) | Sí |

### Clasificación Big O

| Función | Big O | Justificación (código y números) |
|---|---|---|
| `totalVendido` | O(n) | `filter`, `map` y `reduce` recorren n elementos cada uno: 3n visitas. Al pasar de 100 a 100.000 (×1.000) las visitas pasan de 300 a 300.000 (×1.000). La constante 3 se elimina. |
| `ventaMayor` | O(n) | Un solo `for...of`; hasta 3 comparaciones por venta (≈ 3n − 1). Crece ×10 cuando n crece ×10. |
| `totalPorCiudad` | O(n) | Un ciclo con una consulta de clave en objeto (tiempo constante en promedio). Operaciones = n visitas y n comparaciones. |
| `primeraVenta` | O(1) | Sin ciclo: siempre 1 visita y 2 comparaciones, sin importar n. |

---

# Día 6 — Ciclos anidados y costo oculto

## 1. Verificación de la función `clientesRecurrentes`

Con los 12 datos del Día 1 devuelve `["C01", "C02", "C03"]` (C01 aparece en las ventas 1, 4 y 11; C02 en la 2 y la 7; C03 en la 3 y la 9; los demás clientes compran una sola vez). Es correcta.

## 2. Traza con 5 ventas y número de comparaciones

Clientes de las 5 primeras ventas: `[C01, C02, C03, C01, C04]` (índices 0 a 4).

| Comparación | i | j | cliente[i] vs cliente[j] | ¿Iguales? | ¿Se ejecuta `includes`? | `recurrentes` |
|---:|---:|---:|:---|:---:|:---:|:---|
| 1 | 0 | 1 | C01 vs C02 | No | No | [] |
| 2 | 0 | 2 | C01 vs C03 | No | No | [] |
| 3 | 0 | 3 | C01 vs C01 | Sí | Sí (no está) → push | [C01] |
| 4 | 0 | 4 | C01 vs C04 | No | No | [C01] |
| 5 | 1 | 2 | C02 vs C03 | No | No | [C01] |
| 6 | 1 | 3 | C02 vs C01 | No | No | [C01] |
| 7 | 1 | 4 | C02 vs C04 | No | No | [C01] |
| 8 | 2 | 3 | C03 vs C01 | No | No | [C01] |
| 9 | 2 | 4 | C03 vs C04 | No | No | [C01] |
| 10 | 3 | 4 | C01 vs C04 | No | No | [C01] |

Con 5 ventas se hacen **10 comparaciones** de clientes.

**Generalización:** cada venta se compara con las que vienen después: (n − 1) + (n − 2) + … + 1 = **n(n − 1)/2** comparaciones, es decir, O(n²). Con 5 ventas: 5·4/2 = 10 ✓. Con 12: 66. Con 100.000: casi 5.000 millones.

## 3. Tabla de tiempos

Cada tiempo se midió con `console.time("etiqueta")` / `console.timeEnd("etiqueta")` alrededor de la llamada (ver "Nota técnica" más abajo).

| Ventas (n) | Tiempo | T/n² (ms) | Predicción k·n² (k ≈ 0,00000377) |
|---|---|---|---|
| 1.000 | 4,487 ms | 0,000004487 | ≈ 3,8 ms |
| 2.000 | 13,41 ms | 0,000003352 | ≈ 15,1 ms |
| 4.000 | 50,507 ms | 0,000003156 | ≈ 60,3 ms |
| 8.000 | 254,638 ms | 0,000003978 | ≈ 241,3 ms |
| 16.000 | 992,905 ms | 0,000003878 | ≈ 965,1 ms |
| 100.000 | 38483,24 ms (≈ 38,5 s) | 0,000003848 | ≈ 37700 ms |
| 1.000.000 | no ejecutado | ≈ 0,00000377 | ≈ 3.770.000 ms ≈ 63 min |

`k ≈ 0,00000377` es el promedio de T/n² de los cinco primeros tamaños. La estimación para 100.000 (≈ 37,7 s) era menor a dos minutos, por lo que era seguro ejecutarla; el tiempo real (38,5 s) quedó a solo 2 % de la estimación.

## 4. Análisis: ¿qué pasa cuando n se duplica?

| Salto | Factor de tiempo |
|---|---:|
| 1.000 → 2.000 | ×2,99 |
| 2.000 → 4.000 | ×3,77 |
| 4.000 → 8.000 | ×5,04 |
| 8.000 → 16.000 | ×3,90 |

Al duplicar n el tiempo se multiplica aproximadamente por 4 (los valores oscilan por ruido de medición, el calentamiento del motor de JavaScript y la caché; el promedio de los saltos es ≈ 3,9). Es lo que predice O(n²): (2n)² = 4n². Además, de 16.000 a 100.000 (n × 6,25) el tiempo creció ×38,8, muy cerca de 6,25² = 39,1.

## 5. Estimación para 1.000.000 de ventas

Se calcula con las mediciones: de 100.000 a 1.000.000, n × 10 implica tiempo × 10² = × 100.

38.483 ms × 100 = 3.848.300 ms ≈ 3.848 s ≈ **64 minutos** (con k promedio: ≈ 63 min). Es decir, **cerca de una hora**.

## 6. Costo oculto: `recurrentes.includes()`

`includes()` recorre internamente el arreglo `recurrentes`: si encuentra el elemento se detiene y devuelve `true`; si no, recorre todo y devuelve `false`.

Hay que matizar cuándo se ejecuta: por el operador `&&`, `includes` **solo se evalúa cuando los dos clientes son iguales**. Por eso en los datos del generador (muchos clientes distintos, pocas coincidencias por venta) el costo extra de `includes` es pequeño y el tiempo medido sigue una curva cuadrática, como muestran las mediciones.

En el **peor caso** el costo sí se dispara. Si una gran parte de las ventas pertenece a un mismo cliente y hay muchos otros clientes recurrentes cuyo registro quedó antes en `recurrentes`, cada coincidencia obliga a `includes` a recorrer un arreglo que puede tener del orden de n elementos. Se hacen del orden de n² coincidencias × un recorrido de hasta n elementos, es decir, **O(n³)** en el peor caso.

**Corrección:** cambiar el arreglo por un `Set`:

- `const recurrentes = new Set();`
- `!recurrentes.has(ventas[i].cliente)` en lugar de `!recurrentes.includes(ventas[i].cliente)`
- `recurrentes.add(ventas[i].cliente)` en lugar de `recurrentes.push(ventas[i].cliente)`

`Set.has` cuesta O(1) en promedio, así que la función baja de O(n³) (peor caso) a O(n²). Los ciclos anidados siguen ahí, por lo que sigue siendo cuadrática; la solución de fondo se plantea en el Plan de optimización de `RENDIMIENTO.md`.

## 7. Conclusión para la gerente

El reporte de clientes que repiten se vuelve lento porque, para saber si un cliente compró más de una vez, el programa compara **cada venta con todas las demás**. Con 12 ventas son 66 comparaciones y es instantáneo; con 100.000 ventas son casi 5.000 millones y tarda unos 40 segundos; con un millón de ventas tardaría más o menos una hora.

Lo importante es la tendencia: **si las ventas se duplican, el reporte tarda cuatro veces más**. No es un problema del computador, sino de la forma de buscar. La solución es cambiar el método: en vez de comparar cada venta con todas las demás, revisar la lista una sola vez y anotar cuántas veces aparece cada cliente, como una libreta de visitas. Con ese cambio el reporte pasaría de minutos a segundos.

### Nota técnica sobre la medición

En `medir.js` aparecía `console.time(generar.clientesRecurrentes(venta100000))`. Eso pasa como etiqueta el **resultado** de la función: la función se ejecutaba antes de arrancar el cronómetro y otra vez al llamar `timeEnd`. Funcionaba por casualidad (ambas llamadas daban la misma etiqueta), pero el patrón correcto es:

```javascript
console.time("clientesRecurrentes-16000");
generar.clientesRecurrentes(venta16000);
console.timeEnd("clientesRecurrentes-16000");
```

---

# Día 7 — Complejidad espacial: cadena vs. recorrido único

## Comparación: `totalCiudadCadena()` vs. `totalCiudadUnaPasada()`

Ambas devuelven el mismo valor con 10.000 ventas generadas (comprobado con `generarVentas(10000)` y una ciudad cualquiera de la lista).

### 1. `totalCiudadCadena()`

Usa `map()` (normaliza ciudades), `filter()`, `map()` (valor) y `reduce()`.

- **Recorridos completos:** 4 (en el peor caso, todas las ventas pasan por cada etapa).
- **Arreglos nuevos:** 3 (el primer `map`, el `filter` y el segundo `map`; `reduce` devuelve un número). El primer `map` además crea n objetos nuevos con `{...venta}`.
- **Tiempo:** O(4n) → **O(n)**.
- **Espacio adicional:** **O(n)**.

### 2. `totalCiudadUnaPasada()`

Un solo `for...of` con una variable acumuladora.

- **Recorridos completos:** 1.
- **Arreglos nuevos:** 0.
- **Tiempo:** **O(n)**.
- **Espacio adicional:** **O(1)** (solo `totalCiudad` y cadenas temporales pequeñas).

### 3. ¿Por qué ambas son O(n) en tiempo si una recorre cuatro veces?

En Big O se eliminan las constantes multiplicativas porque no cambian la forma de crecimiento: O(4n) = O(n). Si los datos se multiplican por 10, ambas versiones hacen unas 10 veces más trabajo. La cadena hace más trabajo absoluto (4n frente a n), pero crece al mismo ritmo.

### 4. Tabla resumen

| Característica | `totalCiudadCadena()` | `totalCiudadUnaPasada()` |
|---|---|---|
| Complejidad temporal | O(n) | O(n) |
| Recorridos | 4 | 1 |
| Arreglos intermedios | 3 | 0 |
| Memoria adicional | O(n) | O(1) |

### 5. Complejidad espacial de todas las funciones del motor

| Función | Tiempo | Espacio adicional | Justificación |
|---|---|---|---|
| `valorVenta` | O(1) | O(1) | Una multiplicación. |
| `totalVendido` | O(n) | O(1) | Un ciclo y un acumulador. |
| `unidadesVendidas` | O(n) | O(1) | Un ciclo y un acumulador. |
| `ventaMayor` | O(n) | O(1) | Guarda solo una referencia al máximo. |
| `ticketPromedio` | O(n) | O(1) | Un ciclo contador más `totalVendido`; sin estructuras. |
| `ventasPorCiudad` | O(n) | O(1) | Un acumulador; la cadena normalizada es temporal y pequeña. |
| `ventasDelDia` | O(n) | O(1) | Un `reduce` sin arreglos intermedios. |
| `totalVendidoM` | O(n) | O(n) | `filter` y `map` crean arreglos de hasta n elementos. |
| `unidadesVendidasM` | O(n) | O(n) | Igual: `filter` + `map`. |
| `ventasPorCiudadM` | O(n) | O(n) | Los arreglos de `filter` y `map` pueden llegar a n. |
| `totalPorCiudad` | O(n) | O(c) | El objeto tiene una clave por ciudad distinta (c). Con pocas ciudades es casi constante; en el peor caso, c = n. |
| `unidadesPorProducto` | O(n) | O(p) | Una clave por producto distinto (p). |
| `productoMasVendido` | O(n + p log p) | O(p) | Objeto + arreglo de pares que se ordena. |
| `topProductosPorValor` | O(n + p log p) | O(p) | Objeto, `Object.entries`, copia con `...` y `slice(0, k)`. |
| `clientesRecurrentes` | O(n²) (peor caso O(n³)) | O(r) | El arreglo `recurrentes` guarda los clientes repetidos (r ≤ n/2). |
| `totalCiudadCadena` | O(n) | O(n) | Tres arreglos intermedios. |
| `totalCiudadUnaPasada` | O(n) | O(1) | Un ciclo y un acumulador. |
| `primeraVenta` | O(1) | O(1) | Acceso por índice. |

Las dos que piden atención: `totalPorCiudad` usa memoria proporcional al número de ciudades distintas (no a n), y `topProductosPorValor` usa memoria proporcional al número de productos distintos más una copia, aunque el resultado tenga solo k elementos.

### 6. Decisión: versión que se queda en el motor

Se deja **`totalCiudadUnaPasada()`**.

- **Recursos:** una sola pasada y memoria adicional constante; en un servidor con memoria limitada y un historial grande, evita crear tres arreglos (y n objetos copiados) por cada consulta.
- **Legibilidad:** la cadena se lee muy bien, pero el ciclo es corto, directo y fácil de seguir; la diferencia de claridad es pequeña frente al ahorro de memoria.
- **Mejora pendiente:** calcular `ciudad.trim().toLowerCase()` una sola vez fuera del ciclo y usar `valorVenta()` para mantener una única definición del valor de una venta.
