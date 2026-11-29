const operaciones = require("./analitica");
const generar = require("./generador");
const ventas = require("./datos");
const catalogo = require("./catalogo");
const ventasDiarias = require("./ventasDiarias");

// TOTAL VENDIDO
console.log("totalVendido vs totalVendidoM: ");
if(operaciones.totalVendido(ventas) === operaciones.totalVendidoM(ventas)){
    console.log("OK");
}else{
    console.log("DIFERENTE");
}

// UNIDADES VENDIDAS
console.log("unidadesVendidas vs unidadesVendidasM:")
if(operaciones.unidadesVendidas(ventas) === operaciones.unidadesVendidasM(ventas)){
    console.log("OK");
}else{
    console.log("DIFERENTE");
}

// VENTAS POR CIUDAD

console.log("ventasPorCiudad vs ventasPorCiudadM: ");
if(operaciones.ventasPorCiudad(ventas, "Medellín") === operaciones.ventasPorCiudadM(ventas, "Medellín")){
    console.log("OK");
}else{
    console.log("DIFERENTE");
}

// ORDEN ORIGINAL CONSERVADO
console.log("Orden original de ventas tras agrupar y ordenar: ");
const idsAntes = ventas.map(v => v.id).join(",");
operaciones.totalPorCiudad(ventas);
operaciones.unidadesPorProducto(ventas);
operaciones.topProductosPorValor(ventas, 3);
const idsDespues = ventas.map(v => v.id).join(",");
console.log(idsAntes === idsDespues ? "OK" : "DIFERENTE");

// CADENA VS UNA PASADA (10.000 ventas)
console.log("totalCiudadCadena vs totalCiudadUnaPasada (10.000 ventas): ");
const datos = generar.generarVentas(10000);
console.log(
    operaciones.totalCiudadCadena(datos, "Medellín") === operaciones.totalCiudadUnaPasada(datos, "Medellín")
        ? "OK" : "DIFERENTE"
);

// CLIENTES RECURRENTES: ORIGINAL VS SET VS MAP

const ordenarClientes = arr => [...arr].sort().join(",");

function compararRecurrentes(nombre, datos) {
    const original = ordenarClientes(operaciones.clientesRecurrentes(datos));
    const conSet = ordenarClientes(operaciones.clientesRecurrentesSet(datos));
    const conMap = ordenarClientes(operaciones.clientesRecurrentesMap(datos));

    console.log(`clientesRecurrentes (${nombre}):`);
    console.log("   original vs Set:", original === conSet ? "OK" : "DIFERENTE");
    console.log("   original vs Map:", original === conMap ? "OK" : "DIFERENTE");
}

compararRecurrentes("datos del Día 1", ventas);
compararRecurrentes("5.000 ventas generadas", generar.generarVentas(5000));
compararRecurrentes("arreglo vacío", []);

// COMBO REGALO: FUERZA BRUTA VS OPTIMIZADA

const nombresCombo = combo => combo ? combo.map(p => p.producto).sort().join(" + ") : null;

for (const valor of [87000, 61000, 10000]) {
    const bruta = nombresCombo(operaciones.comboRegaloFuerzaBruta(catalogo, valor));
    const optimizada = nombresCombo(operaciones.comboRegalo(catalogo, valor));

    console.log(`comboRegalo(${valor}):`, optimizada ?? "sin combinación");
    console.log("   fuerza bruta vs optimizada:", bruta === optimizada ? "OK" : "DIFERENTE");
}

console.log("comboRegalo con catálogo vacío:", operaciones.comboRegalo([], 87000) === null ? "OK" : "DIFERENTE");

// PRODUCTO ESTRELLA POR CIUDAD
console.log("productoEstrellaPorCiudad:");
console.table(operaciones.productoEstrellaPorCiudad(ventas));
console.log("   arreglo vacío:", Object.keys(operaciones.productoEstrellaPorCiudad([])).length === 0 ? "OK" : "DIFERENTE");

// PRIMER CLIENTE ÚNICO
console.log("primerClienteUnico (esperado C04):", operaciones.primerClienteUnico(ventas));
console.log("   arreglo vacío:", operaciones.primerClienteUnico([]) === null ? "OK" : "DIFERENTE");

// MEJOR SEMANA: FUERZA BRUTA VS VENTANA DESLIZANTE

const mismoResultado = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("mejorSemana (septiembre, k = 7):", operaciones.mejorSemana(ventasDiarias, 7));
console.log("   bruta vs deslizante (septiembre):",
    mismoResultado(operaciones.mejorSemanaBruta(ventasDiarias, 7), operaciones.mejorSemana(ventasDiarias, 7)) ? "OK" : "DIFERENTE");

const diasAzar = generar.generarVentasDiarias(100000);
console.log("   bruta vs deslizante (100.000 días):",
    mismoResultado(operaciones.mejorSemanaBruta(diasAzar, 7), operaciones.mejorSemana(diasAzar, 7)) ? "OK" : "DIFERENTE");

console.log("   k mayor que los días:", operaciones.mejorSemana(ventasDiarias, 31) === null ? "OK" : "DIFERENTE");
console.log("   arreglo vacío:", operaciones.mejorSemana([], 7) === null ? "OK" : "DIFERENTE");

// PAR MÁS CERCANO AL PRESUPUESTO

for (const presupuesto of [100000, 140000, 40000]) {
    const par = operaciones.parMasCercano(catalogo, presupuesto);

    if (par === null) {
        console.log(`parMasCercano(${presupuesto}): sin solución`);
    } else {
        const suma = par[0].precio + par[1].precio;
        console.log(`parMasCercano(${presupuesto}): ${par[0].producto} + ${par[1].producto} = ${suma}`,
            suma <= presupuesto ? "OK (no supera)" : "SUPERA EL PRESUPUESTO");
    }
}