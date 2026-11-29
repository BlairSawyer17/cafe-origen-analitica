const generar = require("./generador.js");
const operaciones = require("./analitica.js");
const catalogo = require("./catalogo.js");

// ---------- CONTEO DE OPERACIONES ----------

const tamanos = [100, 1000, 10000, 100000];

const funciones = [
    ["totalVentas", generar.totalVentasI],
    ["ventaMayor", generar.ventaMayorI],
    ["totalPorCiudad", generar.totalPorCiudadI],
    ["primeraVenta", generar.primeraVentaI]
];

const resultados = [];

for (const n of tamanos) {
    const datos = generar.generarVentas(n);

    for (const [nombre, fn] of funciones) {
        const contador = { visitas: 0, comparador: 0 };   // contador nuevo en cada medición
        fn(datos, contador);
        resultados.push({ n, funcion: nombre, visitas: contador.visitas, comparaciones: contador.comparador });
    }
}

console.table(resultados);

// ---------- TIEMPO DE clientesRecurrentes ORIGINAL (O(n²)) ----------

for (const n of [1000, 2000, 4000, 8000, 16000]) {   // 100000 solo si la estimación es menor a 2 minutos
    const datos = generar.generarVentas(n);
    const etiqueta = `clientesRecurrentes-${n}`;

    console.time(etiqueta);
    operaciones.clientesRecurrentes(datos);
    console.timeEnd(etiqueta);
}

// ---------- totalCiudadCadena VS totalCiudadUnaPasada (10.000 ventas) ----------

const datos10k = generar.generarVentas(10000);

console.time("totalCiudadCadena-10000");
operaciones.totalCiudadCadena(datos10k, "Medellín");
console.timeEnd("totalCiudadCadena-10000");

console.time("totalCiudadUnaPasada-10000");
operaciones.totalCiudadUnaPasada(datos10k, "Medellín");
console.timeEnd("totalCiudadUnaPasada-10000");

// ---------- CLIENTES RECURRENTES: ORIGINAL VS SET VS MAP ----------

function medirTiempo(fn, datos) {
    const inicio = process.hrtime.bigint();
    fn(datos);
    return Number(process.hrtime.bigint() - inicio) / 1e6;   // milisegundos
}

const tablaRecurrentes = [];

for (const n of [1000, 10000, 100000]) {
    const datos = generar.generarVentas(n);

    // La original solo hasta 10.000: con 100.000 tarda ~38 s
    const original = n <= 10000
        ? medirTiempo(operaciones.clientesRecurrentes, datos).toFixed(2) + " ms"
        : "no se ejecuta";

    tablaRecurrentes.push({
        n,
        original,
        conSet: medirTiempo(operaciones.clientesRecurrentesSet, datos).toFixed(2) + " ms",
        conMap: medirTiempo(operaciones.clientesRecurrentesMap, datos).toFixed(2) + " ms"
    });
}

console.table(tablaRecurrentes);

// ---------- MEJOR SEMANA: TIEMPOS (100.000 días) ----------

const dias100k = generar.generarVentasDiarias(100000);
const tablaSemana = [];

for (const k of [7, 1000]) {
    let inicio = performance.now();
    operaciones.mejorSemanaBruta(dias100k, k);
    const bruta = performance.now() - inicio;

    inicio = performance.now();
    operaciones.mejorSemana(dias100k, k);
    const deslizante = performance.now() - inicio;

    tablaSemana.push({
        k,
        bruta: bruta.toFixed(2) + " ms",
        deslizante: deslizante.toFixed(2) + " ms"
    });
}

console.table(tablaSemana);

// ---------- REPORTE COMPLETO: v0.1 VS v1.0 ----------
// Cada función llama a lo que calcula el reporte (sin imprimir), para medir solo el cálculo.

// v0.1: indicadores básicos + clientes recurrentes con ciclos anidados (O(n²))
function calcularReporteV01(ventas) {
    operaciones.totalVendidoM(ventas);
    operaciones.unidadesVendidasM(ventas);
    operaciones.ventaMayor(ventas);
    operaciones.ticketPromedio(ventas);
    operaciones.totalPorCiudad(ventas);
    operaciones.unidadesPorProducto(ventas);
    operaciones.productoMasVendido(ventas);
    operaciones.topProductosPorValor(ventas, 3);
    operaciones.ventasDelDia(ventas, "2026-09-02");
    operaciones.clientesRecurrentes(ventas);
}

// v1.0: lo mismo, con clientes recurrentes con Map, más las secciones nuevas (todo O(n))
function calcularReporteV10(ventas) {
    operaciones.totalVendidoM(ventas);
    operaciones.unidadesVendidasM(ventas);
    operaciones.ventaMayor(ventas);
    operaciones.ticketPromedio(ventas);
    operaciones.totalPorCiudad(ventas);
    operaciones.unidadesPorProducto(ventas);
    operaciones.productoMasVendido(ventas);
    operaciones.topProductosPorValor(ventas, 3);
    operaciones.ventasDelDia(ventas, "2026-09-02");
    operaciones.clientesRecurrentesMap(ventas);
    operaciones.comprasPorCliente(ventas);
    operaciones.productoEstrellaPorCiudad(ventas);
    operaciones.comboRegalo(catalogo, 87000);
    operaciones.parMasCercano(catalogo, 100000);
    operaciones.primerClienteUnico(ventas);
    operaciones.mejorSemana(operaciones.totalesDeSeptiembre(ventas), 7);
}

const tablaReporte = [];

// Aviso: con 100.000 ventas la v0.1 tarda cerca de un minuto
for (const n of [10000, 100000]) {
    const datos = generar.generarVentas(n);

    const msV01 = medirTiempo(calcularReporteV01, datos);
    const msV10 = medirTiempo(calcularReporteV10, datos);

    tablaReporte.push({
        n,
        "v0.1 (ms)": msV01.toFixed(1),
        "v1.0 (ms)": msV10.toFixed(1),
        "mejora (veces)": Math.round(msV01 / msV10)
    });
}

console.table(tablaReporte);