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