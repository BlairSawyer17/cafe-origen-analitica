const generar = require("./generador.js");
const operaciones = require("./analitica.js");

// ---- Conteo de operaciones ----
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

// ---- Tiempo de clientesRecurrentes----
const tamanosTiempo = [1000, 2000, 4000, 8000, 16000, 100000]; 

for (const n of tamanosTiempo) {
    const datos = generar.generarVentas(n);
    const etiqueta = `clientesRecurrentes-${n}`;

    console.time(etiqueta);
    operaciones.clientesRecurrentes(datos);
    console.timeEnd(etiqueta);
}

// ---- Tiempo de las dos versiones de totalCiudad con 10.000 ventas ----
const datos10k = generar.generarVentas(10000);

console.time("totalCiudadCadena-10000");
operaciones.totalCiudadCadena(datos10k, "Medellín");
console.timeEnd("totalCiudadCadena-10000");

console.time("totalCiudadUnaPasada-10000");
operaciones.totalCiudadUnaPasada(datos10k, "Medellín");
console.timeEnd("totalCiudadUnaPasada-10000");

// CLIENTES RECURRENTES: ORIGINAL VS SET VS MAP

function medirTiempo(fn, datos) {
    const inicio = process.hrtime.bigint();
    fn(datos);
    const fin = process.hrtime.bigint();
    return Number(fin - inicio) / 1e6; 
}

const tamanosRecurrentes = [1000, 10000, 100000];
const tablaRecurrentes = [];

for (const n of tamanosRecurrentes) {
    const datos = generar.generarVentas(n);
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

// MEJOR SEMANA: TIEMPOS (100.000 días)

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