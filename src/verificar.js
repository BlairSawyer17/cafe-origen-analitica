const operaciones = require("./analitica");
const ventas = require("./datos");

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

const generar = require("./generador");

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
