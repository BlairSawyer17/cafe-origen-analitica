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

# Optimización de clientes recurrentes (Set y Map)

**Meta del marketplace:** cualquier reporte debe responder en menos de 1 segundo con 100.000 ventas. La versión original tarda ≈ 38 s con 100.000 (medido) y cerca de una hora con 1.000.000.

## Fase 1. Entender el problema

- **Entrada:** un arreglo de ventas; cada venta tiene la propiedad `cliente` (texto, por ejemplo "C01").
- **Salida:** la lista de clientes que aparecen en **más de una** venta, sin repetir ninguno.
- **Restricciones:**
  - Hasta 100.000 ventas (y más a futuro) en menos de 1 segundo.
  - No se modifica el arreglo de entrada.
  - El orden de salida no es importante (se compara ordenando).
  - Un cliente recurrente aparece una sola vez en la salida, sin importar cuántas compras haya hecho.

## Fase 2. Ejemplos y casos borde

| Entrada (clientes por venta) | Salida esperada | Qué prueba |
|---|---|---|
| `[]` | `[]` | Arreglo vacío. |
| `[C01]` | `[]` | Una sola venta, nadie repite. |
| `[C01, C02, C03]` | `[]` | Todos distintos. |
| `[C01, C01]` | `[C01]` | Repetición mínima. |
| `[C01, C01, C01, C01]` | `[C01]` | Mismo cliente muchas veces: no debe salir duplicado. |
| `[C01, C02, C01, C02, C03]` | `[C01, C02]` | Varios recurrentes. |
| Datos del Día 1 (12 ventas) | `[C01, C02, C03]` | Caso real. |

## Fase 3. Fuerza bruta y su complejidad

`clientesRecurrentes` compara cada venta con todas las siguientes (dos ciclos anidados) y usa `includes` para no repetir clientes.

- **Tiempo:** n(n − 1)/2 comparaciones → **O(n²)**; en el peor caso, con `includes`, **O(n³)**.
- **Espacio:** O(r), por el arreglo de recurrentes.
- **Evidencia:** al duplicar n el tiempo se multiplica por ≈ 4; con 100.000 ventas tarda ≈ 38,5 s.

## Fase 4. Idea de optimización

El trabajo repetido es volver a buscar a un cliente comparándolo con todas las demás ventas. La información que conviene guardar es **qué clientes ya vimos** (o cuántas veces apareció cada uno), en una estructura donde buscar cueste tiempo constante:

- **Con Set:** `vistos` y `recurrentes`. Si el cliente ya está en `vistos`, es recurrente; si no, se agrega a `vistos`. Como `recurrentes` es un Set, no hay duplicados.
- **Con Map:** `cliente → número de compras`. Después de contar, son recurrentes los que tienen más de 1 compra.

Con un solo recorrido de las ventas se pasa de O(n²) a **O(n)**.

## Fase 5. Implementación

En `src/analitica.js`:

- `clientesRecurrentesSet(ventas)`: usa dos `Set` (`vistos` y `recurrentes`) con `has` y `add`, y devuelve `[...recurrentes]`.
- `comprasPorCliente(ventas)`: devuelve un `Map` cliente → número de compras, usando `get` y `set`.
- `clientesRecurrentesMap(ventas)`: recorre ese `Map` y devuelve los clientes con más de 1 compra.

## Fase 6. Pruebas

### 6.1 Verificación de las tres versiones (`node src/verificar.js`)

Se comparan los resultados **ordenados**, porque el orden de salida puede cambiar.

| Conjunto de prueba | Original vs Set | Original vs Map |
|---|:---:|:---:|
| Datos del Día 1 (resultado `C01, C02, C03`) | OK | OK |
| 5.000 ventas generadas | OK | OK |
| Arreglo vacío | OK | OK |

`comprasPorCliente` con los datos del Día 1 devuelve: C01 → 3, C02 → 2, C03 → 2 y C04 … C08 → 1 (total 12 ventas).

### 6.2 Mediciones de tiempo (`node src/medir.js`)

> Los tiempos dependen del computador. Los de abajo son los de una ejecución de prueba; **reemplázalos por los de tu máquina** después de correr el script.

| Ventas (n) | Original | Con Set | Con Map |
|---:|---:|---:|---:|
| 1.000 | 7,66 ms | 0,29 ms | 0,39 ms |
| 10.000 | 800,33 ms | 8,42 ms | 6,09 ms |
| 100.000 | no se ejecuta; medición del Día 6: 38.483 ms | 39,95 ms | 39,83 ms |

Medición adicional con 1.000.000 de ventas (Set ≈ 0,67 s; Map ≈ 0,45 s); la original tardaría ≈ 1 hora.

**Lectura de la tabla:**
- Original: de 1.000 a 10.000 (×10) el tiempo se multiplica ≈ ×100 (crecimiento cuadrático), y a 100.000 llega a decenas de segundos.
- Set y Map: de 10.000 a 100.000 (×10) el tiempo se multiplica ≈ ×5 a ×7. A tamaños pequeños el ruido del calentamiento de JavaScript distorsiona la medida, pero la tendencia es lineal (≈ ×10 como máximo por cada ×10 de datos).
- Con 100.000 ventas Set y Map responden en ≈ 40 ms: **cumplen la meta de menos de 1 segundo**, con un margen de unas 25 veces. La original queda unas 1.000 veces por encima.

## Intercambio entre tiempo y memoria

La optimización **gasta memoria para ahorrar tiempo**:

| | Original | Con Set / Map |
|---|---|---|
| Tiempo | O(n²) (peor caso O(n³)) | **O(n)** |
| Memoria adicional | O(r) | **O(k)**, con k = clientes distintos (k ≤ n) |

- Los Set y el Map guardan **un elemento por cliente distinto**. En los datos generados k ≈ n/3, así que la memoria extra crece de forma proporcional a los datos: en el peor caso, cuando todos los clientes son distintos, es **O(n)**.
- La versión original casi no usa memoria extra (solo la lista de recurrentes), pero paga con comparaciones repetidas.
- Aquí el intercambio conviene: guardar unos pocos miles de códigos de cliente cuesta poca memoria, mientras que el tiempo baja de ≈ 38 s a ≈ 40 ms con 100.000 ventas. Si el servidor tuviera muy poca memoria y millones de clientes distintos, habría que vigilar ese costo.
- Diferencia entre las dos nuevas versiones: el Map guarda además el **número de compras** de cada cliente, lo que permite reportes extra (por ejemplo, el cliente con más compras) a un costo similar en memoria; el Set solo responde si un cliente repitió.

---

# Campaña de fin de año: complementos y frecuencias

## Decisiones de diseño

- **Catálogo:** `src/catalogo.js` exporta un arreglo de 8 objetos `{ producto, precio }`, tal como lo entrega el equipo comercial.
- **Valor de la tarjeta:** $87.000. Se buscan dos productos **distintos** (dos posiciones diferentes del catálogo) cuyo precio sume exactamente ese valor.
- **Ventas con cantidad 0:** se ignoran en `productoEstrellaPorCiudad` y `primerClienteUnico`, igual que en el resto de indicadores (la venta 8 no es una venta efectiva).
- **Ciudades:** se normalizan con `trim().toLowerCase()` antes de agrupar, igual que en `totalPorCiudad`.

## 1. `comboRegalo(catalogo, valor)`

### Fuerza bruta (`comboRegaloFuerzaBruta`)

Dos ciclos anidados que prueban todos los pares (i, j) con j > i y retornan el primero cuya suma de precios sea igual a `valor`; si ninguno cumple, retorna `null`.

- **Pares probados:** n(n − 1)/2 (con 8 productos, 28).
- **Tiempo:** O(n²). **Espacio:** O(1).

### Versión optimizada (`comboRegalo`)

Idea: para cada producto, su **complemento** es `valor − precio`. Se guarda en un `Map` (precio → producto) cada precio ya visto; antes de guardar el producto actual se pregunta si su complemento ya apareció. Un solo recorrido del catálogo.

- **Tiempo:** O(n) (`has`, `get` y `set` del Map cuestan O(1) en promedio).
- **Espacio:** O(n) (el Map puede guardar todos los precios).
- Se consulta el complemento **antes** de guardar el producto actual, para no emparejar un producto consigo mismo (con `valor = 2 × precio` solo se empareja si hay otro producto con ese mismo precio).

### Pruebas

| Valor | Fuerza bruta | Optimizada | Esperado |
|---:|---|---|---|
| 87.000 | Origen Huila 500 g + Origen Sierra 500 g | Origen Huila 500 g + Origen Sierra 500 g | Combinación válida |
| 61.000 | Origen Nariño 250 g + Taza de cerámica | Origen Nariño 250 g + Taza de cerámica | Combinación válida |
| 10.000 (sin solución) | `null` | `null` | `null` |
| Catálogo vacío `[]` | `null` | `null` | `null` |

Además, se comparó la versión optimizada con la de fuerza bruta en 2.000 catálogos aleatorios: siempre coinciden en si existe o no una combinación, y la suma devuelta es exacta.

### Traza de la versión optimizada para `valor = 87.000`

| Paso | Producto | Precio | Complemento (87.000 − precio) | ¿Está en el Map? | Map después del paso |
|---:|---|---:|---:|:---:|---|
| 1 | Origen Nariño 250 g | 26.000 | 61.000 | No | {26.000} |
| 2 | Origen Huila 500 g | 42.000 | 45.000 | No | {26.000, 42.000} |
| 3 | Origen Sierra 500 g | 45.000 | 42.000 | **Sí** | — |

En el paso 3 el complemento (42.000) ya estaba en el Map: se devuelve **[Origen Huila 500 g, Origen Sierra 500 g]** tras visitar solo 3 de los 8 productos.

### Traza para `valor = 61.000`

| Paso | Producto | Precio | Complemento | ¿Está en el Map? |
|---:|---|---:|---:|:---:|
| 1 | Origen Nariño 250 g | 26.000 | 35.000 | No |
| 2 | Origen Huila 500 g | 42.000 | 19.000 | No |
| 3 | Origen Sierra 500 g | 45.000 | 16.000 | No |
| 4 | Filtros de papel x100 | 18.000 | 43.000 | No |
| 5 | Taza de cerámica | 35.000 | 26.000 | **Sí** |

Resultado: **[Origen Nariño 250 g, Taza de cerámica]**.

## 2. `productoEstrellaPorCiudad(ventas)`

- **Qué mide:** cuántas **ventas** (apariciones) tiene cada producto dentro de cada ciudad; no suma unidades.
- **Estructura:** un `Map` de ciudad → `Map` de producto → número de veces. Después, por cada ciudad se recorre su Map de productos y se conserva el más frecuente.
- **Regla de desempate:** si dos o más productos tienen el mismo número de apariciones en una ciudad, **gana el que apareció primero en las ventas de esa ciudad** (se compara con `>` estricto, y el Map conserva el orden de inserción). Así el resultado es siempre el mismo con los mismos datos.
- **Arreglo vacío:** devuelve `{}` (ninguna ciudad).
- **Salida:** objeto `{ ciudad: { producto, veces } }` con la ciudad normalizada (minúscula).

### Resultado con los datos del Día 1

| Ciudad | Producto estrella | Veces | Observación |
|---|---|---:|---|
| Medellín | Origen Huila 500 g | 2 | Ventas 1 y 4. |
| Bogotá | Origen Nariño 250 g | 3 | Ventas 2, 6 y 12. |
| Cali | Prensa francesa | 1 | **Empate**: Prensa francesa y Origen Sierra 500 g tienen 1 aparición; gana la primera en aparecer (venta 3). La venta 8 (Huila, cantidad 0) no cuenta. |
| Pereira | Origen Huila 500 g | 1 | Única venta. |

## 3. `primerClienteUnico(ventas)`

Dos recorridos y un `Map`:

1. **Primer recorrido:** cuenta las compras de cada cliente (cliente → número de ventas).
2. **Segundo recorrido:** en el orden original de las ventas, devuelve el primer cliente cuyo contador sea exactamente 1.

Si no hay ninguno, o el arreglo está vacío, devuelve `null`.

### Traza con los datos del Día 1

Contadores tras el primer recorrido: C01 = 3, C02 = 2, C03 = 2, C04 = 1, C05 = 1, C06 = 0 (su única venta tiene cantidad 0 y no cuenta), C07 = 1, C08 = 1.

| Venta | Cliente | Compras totales | ¿Es 1? |
|---:|---|---:|:---:|
| 1 | C01 | 3 | No |
| 2 | C02 | 2 | No |
| 3 | C03 | 2 | No |
| 4 | C01 | 3 | No |
| 5 | C04 | 1 | **Sí → resultado** |

Resultado: **C04**. Como respuesta a "primero de la temporada", se usa el orden del arreglo, no el orden alfabético de los códigos.

Casos borde probados: `[]` → `null`; dos ventas del mismo cliente → `null`.

## 4. Clasificación de complejidad

| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `comboRegaloFuerzaBruta` | O(n²) | O(1) | Dos ciclos anidados: n(n − 1)/2 pares. |
| `comboRegalo` | **O(n)** | O(n) | Un solo ciclo; cada `has`/`get`/`set` del Map es O(1) en promedio. El Map guarda hasta n precios. |
| `productoEstrellaPorCiudad` | **O(n)** | O(n) | Un recorrido de las ventas con actualizaciones O(1) en Maps. Luego se recorre cada Map interno una vez; como la suma de los tamaños de esos Maps es a lo sumo n (un producto por ciudad por venta), el total sigue siendo O(n). Espacio: una entrada por pareja (ciudad, producto) distinta, ≤ n. En la práctica son pocas ciudades y pocos productos. |
| `primerClienteUnico` | **O(n)** | O(k) | Dos recorridos (2n → O(n)) y un Map con un elemento por cliente distinto (k ≤ n). |

Con 100.000 ventas generadas, `productoEstrellaPorCiudad` tardó ≈ 17 ms y `primerClienteUnico` ≈ 23 ms en la máquina de prueba (valores de referencia; los tuyos pueden variar).

---

# Campaña de diciembre: ventana deslizante y dos punteros

## Decisiones de diseño

- **Datos:** `const ventasDiarias` con los 30 totales diarios de septiembre (miles de pesos), declarada en `verificar.js` y en `reporte.js`. El día 1 está en la posición 0 del arreglo.
- **Resultado de `mejorSemana`:** `{ total, inicio }`, donde `inicio` es el **índice** de la primera posición de la semana; el día del mes es `inicio + 1`.
- **Casos borde de la ventana:** si `k` no es un entero positivo, si `k` es mayor que el número de días o si el arreglo está vacío, la función devuelve `null` (no existe ninguna ventana de ese tamaño).
- **Empates:** si dos semanas suman lo mismo, gana la primera en el tiempo (comparación con `>` estricto), en ambas versiones, para que sus resultados sean comparables.
- **`parMasCercano`:** recibe el catálogo (arreglo de `{ producto, precio }`), lo copia con `...` y lo ordena de menor a mayor con `sort((a, b) => a.precio - b.precio)` (orden numérico; el `sort` sin función ordenaría como texto). El catálogo original no se modifica.

## 1. Mejor semana por fuerza bruta (`mejorSemanaBruta`)

Para cada posición de inicio `i` (de 0 a n − k) suma desde cero los k días del bloque.

- **Bloques:** n − k + 1. **Sumas por bloque:** k.
- **Tiempo:** **O(n·k)**. Con k = 7 es casi lineal, pero si k crece con n (por ejemplo, k = n/2) se vuelve O(n²).
- **Espacio:** O(1).

## 2. Mejor semana con ventana deslizante (`mejorSemana`)

Se calcula la primera ventana (k sumas) y luego, en cada desplazamiento, se suma el día que entra y se resta el que sale: `suma += dias[i] − dias[i − k]`. Cada día entra una vez y sale una vez.

- **Tiempo:** k + (n − k) = n operaciones → **O(n)**, sin importar k.
- **Espacio:** O(1).

## 3. Primeras tres posiciones de la ventana (k = 7)

```
Días:   1    2    3    4    5    6    7    8    9   10 ...
Valor: 320  410  280  390  510  620  700  300  290  450 ...

Posición 1:  [320  410  280  390  510  620  700]  300  290      → 3.230
Posición 2:   320 [410  280  390  510  620  700  300]  290      → 3.210
Posición 3:   320  410 [280  390  510  620  700  300  290] 450  → 3.090
```

| Posición | Días | Cálculo | Total (miles) |
|---:|---|---|---:|
| 1 | 1 a 7 | 320 + 410 + 280 + 390 + 510 + 620 + 700 | 3.230 |
| 2 | 2 a 8 | 3.230 + **300** (entra día 8) − **320** (sale día 1) | 3.210 |
| 3 | 3 a 9 | 3.210 + **290** (entra día 9) − **410** (sale día 2) | 3.090 |

## 4. Resultados y verificación

### Septiembre (30 días, k = 7)

Hay 24 semanas posibles. Totales de las 24 posiciones: 3.230, 3.210, 3.090, 3.260, 3.350, 3.370, 3.360, 3.340, 3.390, 3.430, 3.400, 3.390, 3.420, 3.450, 3.480, 3.510, 3.540, 3.560, 3.590, 3.620, 3.630, 3.640, 3.660, **3.670**.

**Mejor semana de septiembre: del día 24 al día 30** (440, 500, 590, 650, 720, 400, 370), con un total de **3.670 miles de pesos ($3.670.000)**. `mejorSemana` devuelve `{ total: 3670, inicio: 23 }` (día 24), igual que la fuerza bruta.

### Pruebas

| Prueba | Fuerza bruta | Ventana deslizante | ¿Coinciden? |
|---|---|---|:---:|
| Septiembre, k = 7 | { 3670, inicio 23 } | { 3670, inicio 23 } | Sí |
| 100.000 días al azar, k = 7 | { 5219, inicio 24012 } | { 5219, inicio 24012 } | Sí |
| 2.000 arreglos aleatorios con k variable | — | — | Sí, todos |
| k = 31 (mayor que los días) | `null` | `null` | Sí |
| Arreglo vacío / k = 0 | `null` | `null` | Sí |
| k = 30 (todo el mes) | { 14460, 0 } | { 14460, 0 } | Sí |
| k = 1 (mejor día) | { 720, 27 } | { 720, 27 } | Sí (día 28 con 720) |

### Comparación de tiempos (100.000 días, ejecución de prueba)

> Los tiempos dependen del computador; reemplázalos por los de tu máquina con `node src/medir.js`.

| k | Fuerza bruta | Ventana deslizante |
|---:|---:|---:|
| 7 | 4,23 ms | 4,01 ms |
| 1.000 | 145,29 ms | 0,38 ms |

Con k = 7 los tiempos son casi iguales (la fuerza bruta solo hace 7 veces más sumas, que apenas se nota). Al subir k a 1.000 la fuerza bruta se vuelve unas 380 veces más lenta, mientras que la ventana deslizante no cambia: **su costo no depende de k**.

## 5. Par más cercano al presupuesto (`parMasCercano`)

**Idea:** ordenar los precios de menor a mayor: 18.000, 26.000, 35.000, 42.000, 45.000, 79.000, 95.000, 120.000. Un puntero `izq` en el menor y otro `der` en el mayor:

- Si la suma **supera** el presupuesto, el precio mayor (`der`) ya no puede acompañar a **ningún** precio mayor o igual al actual de `izq` (todos sumarían más), así que se descarta: `der--`.
- Si la suma **cabe** en el presupuesto, se compara con la mejor suma encontrada; luego el precio menor (`izq`) ya no puede dar una suma mejor con ese `der` (cualquier compañero más caro ya fue probado o supera el presupuesto), así que se sube: `izq++`.
- Si la suma es **exactamente** el presupuesto, no se puede mejorar y se termina.
- El ciclo termina cuando los punteros se cruzan (`izq >= der`).

Cada paso descarta al menos un precio, por lo que los punteros recorren el arreglo una sola vez.

### Pruebas

| Presupuesto | Resultado | Suma | Observación |
|---:|---|---:|---|
| 100.000 | Filtros de papel x100 + Origen Huila 1 kg | 97.000 | La mayor suma posible sin pasarse. |
| 140.000 | Origen Sierra 500 g + Prensa francesa | 140.000 | Suma exacta. |
| 40.000 | `null` | — | Sin solución: el par más barato (18.000 + 26.000 = 44.000) ya supera el presupuesto. |

Verificación adicional: en 3.000 catálogos y presupuestos aleatorios, la función coincide con una búsqueda exhaustiva de todos los pares (siempre la mayor suma ≤ presupuesto, o `null` cuando no existe).

Casos borde: catálogo vacío o con un solo producto → `null`.

### Traza de los punteros para presupuesto 100.000

Precios ordenados, por posición: `0:18.000  1:26.000  2:35.000  3:42.000  4:45.000  5:79.000  6:95.000  7:120.000`.

| Paso | izq | der | Precios | Suma | ¿Supera 100.000? | Mejor suma | Movimiento y por qué |
|---:|---:|---:|---|---:|:---:|---:|---|
| 1 | 0 | 7 | 18.000 + 120.000 | 138.000 | Sí | — | `der--`: 120.000 no cabe ni con el precio más barato. |
| 2 | 0 | 6 | 18.000 + 95.000 | 113.000 | Sí | — | `der--`: 95.000 tampoco cabe con el más barato. |
| 3 | 0 | 5 | 18.000 + 79.000 | 97.000 | No | **97.000** | `izq++`: con 79.000 ya no se puede mejorar usando 18.000; probar uno mayor. |
| 4 | 1 | 5 | 26.000 + 79.000 | 105.000 | Sí | 97.000 | `der--`: 79.000 no cabe con 26.000 ni con nadie mayor. |
| 5 | 1 | 4 | 26.000 + 45.000 | 71.000 | No | 97.000 | `izq++`: cabe pero no mejora la mejor suma; sube `izq` buscando más. |
| 6 | 2 | 4 | 35.000 + 45.000 | 80.000 | No | 97.000 | `izq++`: igual. |
| 7 | 3 | 4 | 42.000 + 45.000 | 87.000 | No | 97.000 | `izq++`: ahora `izq = der = 4`, los punteros se cruzan y termina. |

Resultado: **Filtros de papel x100 + Origen Huila 1 kg = 97.000**, nunca superando el presupuesto.

### Traza resumida para 140.000

(18 + 120 = 138 ≤ 140 → mejor 138, `izq++`) → (26 + 120 = 146 > 140 → `der--`) → (26 + 95 = 121 → `izq++`) → (35 + 95 = 130 → `izq++`) → (42 + 95 = 137 → `izq++`) → (45 + 95 = **140** = presupuesto → termina). Resultado: Sierra 500 g + Prensa francesa.

## 6. Clasificación de complejidad

| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `mejorSemanaBruta` | O(n·k) | O(1) | Dos ciclos: (n − k + 1) bloques × k sumas. |
| `mejorSemana` | **O(n)** | O(1) | k sumas iniciales + (n − k) desplazamientos de coste constante: cada día entra y sale una sola vez. La constante se elimina; no depende de k. |
| `parMasCercano` | **O(m log m)** | O(m) | `sort` cuesta O(m log m) (m = productos del catálogo). El recorrido de dos punteros cuesta O(m), porque cada paso descarta un precio. Domina el ordenamiento: O(m log m) + O(m) = O(m log m). El espacio O(m) viene de la copia ordenada. |

Si el catálogo ya viniera ordenado, la parte de punteros sería O(m) y se podría omitir el ordenamiento; como el catálogo se ordena una vez y se puede reutilizar para muchas consultas de presupuesto, el costo de ordenar se paga una sola vez.

---

# Cierre de la semana: Analítica v1.0

## Resumen de los 12 MiniRetos

| # | MiniReto | Qué construí | Archivos principales |
|---:|---|---|---|
| 1 | Datos y exploración | Repositorio, `datos.js` con las 12 ventas tal como vienen, exploración con `console.table`, diccionario de datos y tres casos borde con su decisión. | `datos.js`, `explorar.js`, `bitacora.md` |
| 2 | Indicadores con ciclos | `valorVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad` con `for...of` (patrones acumulador, contador y máximo), pseudocódigo, pruebas con tres entradas y trazas manuales. | `analitica.js` |
| 3 | Del ciclo al método | Versiones con `map`/`filter`/`reduce`, `verificar.js`, `totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor` y las cinco preguntas sobre colecciones. | `analitica.js`, `verificar.js` |
| 4 | Analítica v0.1 | Reporte por consola con formato en pesos, `ventasDelDia`, depuración de los dos errores reportados (ciudades duplicadas y `NaN`), README. | `reporte.js`, `README.md` |
| 5 | ¿Cuánto cuesta cada reporte? | Generador de ventas, funciones instrumentadas con contador y tabla de operaciones; clasificación O(1) y O(n). | `generador.js`, `medir.js` |
| 6 | El reporte que se volvió lento | Diagnóstico de `clientesRecurrentes`: traza, n(n − 1)/2 comparaciones, tiempos reales (×4 al duplicar n), estimación para 1.000.000 y conclusión para la gerente. | `bitacora.md` |
| 7 | Tiempo, memoria y cadenas | `totalCiudadCadena` vs `totalCiudadUnaPasada`, complejidad espacial de todo el motor y decisión de diseño. | `analitica.js` |
| 8 | Analítica v0.2 | Informe de rendimiento con tabla, proyección, riesgos y plan de optimización. | `RENDIMIENTO.md` |
| 9 | Clientes recurrentes en tiempo lineal | `clientesRecurrentesSet`, `comprasPorCliente` y `clientesRecurrentesMap`; verificación con tres conjuntos de prueba; 100.000 ventas en ≈ 40 ms. | `analitica.js` |
| 10 | Combos de regalo y frecuencias | `comboRegalo` (fuerza bruta y Map), `productoEstrellaPorCiudad` con regla de desempate documentada, `primerClienteUnico`. | `catalogo.js`, `analitica.js` |
| 11 | La mejor racha y el presupuesto | `mejorSemana` con ventana deslizante, `parMasCercano` con dos punteros, traza de punteros y comparación con la fuerza bruta. | `analitica.js`, `verificar.js` |
| 12 | Analítica v1.0 | Reporte final con todas las secciones, opción `node src/reporte.js n`, comparación v0.1 vs v1.0, `RENDIMIENTO.md` y README como documentación del producto. | `reporte.js`, `medir.js`, `RENDIMIENTO.md`, `README.md` |

## Estrategia de resolución aplicada en cada optimización

En todas las optimizaciones se siguió el mismo método: **entender** (entradas, salidas y restricciones), **ejemplos con casos borde**, **fuerza bruta y su complejidad**, **idea de optimización**, **implementar** y **probar** contra la fuerza bruta. La pregunta guía siempre fue: *¿qué trabajo se repite y qué información puedo guardar para no repetirlo?*

| Optimización | Trabajo que se repetía | Estrategia | Antes → después |
|---|---|---|---|
| Clientes recurrentes | Comparar cada venta con todas las demás y volver a recorrer `recurrentes` con `includes` | **Estructura de búsqueda en tiempo constante**: recordar lo ya visto con `Set` o contar compras con `Map` | O(n²) → O(n) |
| Total por ciudad | Cuatro recorridos que crean tres arreglos intermedios | **Fusión de recorridos**: un ciclo y un acumulador, sin estructuras intermedias | Memoria O(n) → O(1) |
| Combo de regalo | Probar todos los pares de productos | **Búsqueda del complemento**: guardar los precios vistos en un `Map` y preguntar si ya apareció `valor − precio` | O(m²) → O(m) |
| Producto estrella y cliente único | (Se diseñaron directamente en una pasada) | **Conteo de frecuencias** con `Map`; para el cliente único, dos recorridos: contar y luego buscar el primero con contador 1 | O(n) |
| Mejor semana | Volver a sumar los k días de cada bloque | **Ventana deslizante**: reutilizar la suma anterior, sumando el día que entra y restando el que sale | O(n·k) → O(n) |
| Par más cercano al presupuesto | Probar todos los pares | **Dos punteros** sobre los precios ordenados: cada paso descarta un precio | O(m²) → O(m log m) por el ordenamiento |

## Evidencia de la mejora v0.1 → v1.0

Con 100.000 ventas, el cálculo del reporte pasó de ≈ 49 s (v0.1) a ≈ 0,12 s (v1.0): **unas 400 veces más rápido**, con cinco secciones nuevas. El comando completo `node src/reporte.js 100000` tarda ≈ 0,23 s de punta a punta. El detalle está en `RENDIMIENTO.md`.

## Verificación final del producto

- `node src/verificar.js`: todas las comprobaciones salen `OK`; el arreglo `ventas` conserva su orden original.
- `node src/reporte.js` (datos reales): total $985.000, 21 unidades, ticket promedio $89.545, tres clientes recurrentes (C01, C02, C03), cliente para cupón C04, mejor semana del 24 al 30 de septiembre con $3.670.000.
- `node src/reporte.js 100000`: todas las secciones, sin `NaN` ni `undefined`, en menos de un segundo.
- `node src/reporte.js 0` o con un valor inválido: muestra el mensaje de uso y termina con código de error.

## Verificación con un clon limpio

Para comprobar que el repositorio se ejecuta desde cero:

```
git clone https://github.com/BlairSawyer17/cafe-origen-analitica.git cafe-origen-prueba
cd cafe-origen-prueba
node src/verificar.js
node src/reporte.js
node src/reporte.js 100000
```

## Decisiones y límites conocidos

- **Datos generados:** los clientes, productos y ciudades se eligen al azar con `Math.random`, así que los resultados de `node src/reporte.js n` cambian en cada ejecución.
- **Ventas con cantidad 0:** no cuentan en los indicadores. `comprasPorCliente` y `clientesRecurrentes` no las filtran; con los datos de muestra esto no cambia el resultado, pero un cliente cuya única venta tuviera cantidad 0 aparecería como cliente distinto en el conteo.
- **Mejora pendiente:** el reporte usa `totalVendidoM` y `unidadesVendidasM`, que crean arreglos intermedios (memoria O(n)); sustituirlas por `totalVendido` y `unidadesVendidas` dejaría la memoria constante.