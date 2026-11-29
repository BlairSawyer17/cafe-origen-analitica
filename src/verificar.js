const operaciones = require("./analitica");
const generar = require("./generador");
const ventas = require("./datos");
const catalogo = require("./catalogo");

// Totales diarios de septiembre 2026, en miles de pesos (día 1 = posición 0)
const ventasDiarias = [320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
                       480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
                       710, 380, 360, 440, 500, 590, 650, 720, 400, 370];

const ok = condicion => condicion ? "OK" : "DIFERENTE";

// ---------- CICLOS VS MÉTODOS ----------

console.log("totalVendido vs totalVendidoM:", ok(operaciones.totalVendido(ventas) === operaciones.totalVendidoM(ventas)));
console.log("unidadesVendidas vs unidadesVendidasM:", ok(operaciones.unidadesVendidas(ventas) === operaciones.unidadesVendidasM(ventas)));
console.log("ventasPorCiudad vs ventasPorCiudadM:", ok(operaciones.ventasPorCiudad(ventas, "Medellín") === operaciones.ventasPorCiudadM(ventas, "Medellín")));

// ---------- ORDEN ORIGINAL CONSERVADO ----------

const idsAntes = ventas.map(v => v.id).join(",");
operaciones.totalPorCiudad(ventas);
operaciones.unidadesPorProducto(ventas);
operaciones.topProductosPorValor(ventas, 3);
console.log("Orden original de ventas tras agrupar y ordenar:", ok(idsAntes === ventas.map(v => v.id).join(",")));

// ---------- CADENA VS UNA PASADA (10.000 ventas) ----------

const datos10k = generar.generarVentas(10000);
console.log("totalCiudadCadena vs totalCiudadUnaPasada (10.000 ventas):",
    ok(operaciones.totalCiudadCadena(datos10k, "Medellín") === operaciones.totalCiudadUnaPasada(datos10k, "Medellín")));

// ---------- CLIENTES RECURRENTES: ORIGINAL VS SET VS MAP ----------

const ordenarClientes = arr => [...arr].sort().join(",");

function compararRecurrentes(nombre, datos) {
    const original = ordenarClientes(operaciones.clientesRecurrentes(datos));
    console.log(`clientesRecurrentes (${nombre}):`);
    console.log("   original vs Set:", ok(original === ordenarClientes(operaciones.clientesRecurrentesSet(datos))));
    console.log("   original vs Map:", ok(original === ordenarClientes(operaciones.clientesRecurrentesMap(datos))));
}

compararRecurrentes("datos del Día 1", ventas);
compararRecurrentes("5.000 ventas generadas", generar.generarVentas(5000));
compararRecurrentes("arreglo vacío", []);

// ---------- COMBO DE REGALO ----------

const nombresCombo = combo => combo ? combo.map(p => p.producto).sort().join(" + ") : null;

for (const valor of [87000, 61000, 10000]) {
    const bruta = nombresCombo(operaciones.comboRegaloFuerzaBruta(catalogo, valor));
    const optimizada = nombresCombo(operaciones.comboRegalo(catalogo, valor));

    console.log(`comboRegalo(${valor}):`, optimizada || "sin combinación");
    console.log("   fuerza bruta vs optimizada:", ok(bruta === optimizada));
}

console.log("comboRegalo con catálogo vacío:", ok(operaciones.comboRegalo([], 87000) === null));

// ---------- PRODUCTO ESTRELLA Y CLIENTE ÚNICO ----------

console.log("productoEstrellaPorCiudad:");
console.table(operaciones.productoEstrellaPorCiudad(ventas));
console.log("   arreglo vacío:", ok(Object.keys(operaciones.productoEstrellaPorCiudad([])).length === 0));
console.log("primerClienteUnico (esperado C04):", operaciones.primerClienteUnico(ventas));
console.log("   arreglo vacío:", ok(operaciones.primerClienteUnico([]) === null));

// ---------- MEJOR SEMANA ----------

const mismoResultado = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("mejorSemana (septiembre, k = 7):", operaciones.mejorSemana(ventasDiarias, 7));
console.log("   bruta vs deslizante (septiembre):",
    ok(mismoResultado(operaciones.mejorSemanaBruta(ventasDiarias, 7), operaciones.mejorSemana(ventasDiarias, 7))));

const diasAzar = generar.generarVentasDiarias(100000);
console.log("   bruta vs deslizante (100.000 días):",
    ok(mismoResultado(operaciones.mejorSemanaBruta(diasAzar, 7), operaciones.mejorSemana(diasAzar, 7))));

console.log("   k mayor que los días:", ok(operaciones.mejorSemana(ventasDiarias, 31) === null));
console.log("   arreglo vacío:", ok(operaciones.mejorSemana([], 7) === null));

// ---------- PAR MÁS CERCANO AL PRESUPUESTO ----------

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