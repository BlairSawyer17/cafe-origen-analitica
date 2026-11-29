const ventas = require("./datos");
const operaciones = require("./analitica.js");

const formatoCOP = valor => valor.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const capitalizar = texto => texto.charAt(0).toUpperCase() + texto.slice(1);
// RESUMEN GENERAL

const mayor = operaciones.ventaMayor(ventas);

console.log(`\nEl total vendido en el mes fue de: ${formatoCOP(operaciones.totalVendidoM(ventas))}`);
console.log(`El total de unidades vendidas fue de: ${operaciones.unidadesVendidasM(ventas)}`);
console.log("La venta más grande del mes fue:");
console.log(`   ${mayor.cantidad} unidades de ${mayor.producto}, cliente ${mayor.cliente}, el ${mayor.fecha}, por ${formatoCOP(operaciones.valorVenta(mayor))}`);
console.log(`El ticket promedio fue de ${formatoCOP(operaciones.ticketPromedio(ventas))} por compra.`);

// VENTAS POR CIUDAD

const porCiudad = operaciones.totalPorCiudad(ventas);

for (const [ciudad, total] of Object.entries(porCiudad)) {
    console.log(`${capitalizar(ciudad).padEnd(12)} ${formatoCOP(total).padStart(15)}`);
}
// UNIDADES POR PRODUCTO

console.log("\nUNIDADES VENDIDAS POR PRODUCTO\n");
console.log("Tabla de unidades vendidas por producto: ")
console.table(operaciones.unidadesPorProducto(ventas));

console.log("El producto más vendido fue:", operaciones.productoMasVendido(ventas).producto, "con un total de:", operaciones.productoMasVendido(ventas).cantidad, "unidades vendidas.\n");

// TOP PRODUCTOS POR VALOR

console.log("\nTOP 3 PRODUCTOS POR VALOR\n");

console.log("Tabla de los 3 productos que más dinero generaron: ")
console.table(operaciones.topProductosPorValor(ventas, 3));

//RESUMEN DE UN DÍA

function resumenDia(fecha) {
    const delDia = ventas.filter(v => v.fecha === fecha);

    console.log(`\nResumen del ${fecha}`);

    if (delDia.length === 0) {
        console.log("   Sin ventas registradas ese día.");
        return;
    }

    console.log(`   Total vendido:   ${formatoCOP(operaciones.ventasDelDia(ventas, fecha))}`);
    console.log(`   Ticket promedio: ${formatoCOP(operaciones.ticketPromedio(delDia))}`);
}

resumenDia("2026-09-02");   // día con ventas
resumenDia("2026-09-08");   // día sin ventas

