// Café Origen Analítica v1.0 - Reporte final
//
// Uso:
//   node src/reporte.js           -> datos reales del Día 1 (12 ventas)
//   node src/reporte.js 100000    -> 100.000 ventas generadas al azar

const operaciones = require("./analitica");
const generador = require("./generador");
const ventasReales = require("./datos");
const catalogo = require("./catalogo");

// Totales diarios oficiales de septiembre 2026, en miles de pesos (día 1 = posición 0)
const ventasDiarias = [320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
                       480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
                       710, 380, 360, 440, 500, 590, 650, 720, 400, 370];

function pesos(valor){
    return valor.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
}

function capitalizar(texto){
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function titulo(texto){
    console.log("\n" + "=".repeat(60));
    console.log(texto);
    console.log("=".repeat(60));
}

// ---------- ELEGIR LOS DATOS SEGÚN EL PARÁMETRO ----------

let ventas;
let usaDatosReales;
const argumento = process.argv[2];

if(argumento === undefined){
    ventas = ventasReales;
    usaDatosReales = true;
    console.log("Datos reales del Día 1 (12 ventas)");
}else{
    const n = Number(argumento);

    if(!Number.isInteger(n) || n <= 0){
        console.log("Uso: node src/reporte.js [n]   (n = cantidad de ventas a generar, entero positivo)");
        process.exit(1);
    }

    ventas = generador.generarVentas(n);
    usaDatosReales = false;
    console.log("Ventas generadas al azar: " + n.toLocaleString("es-CO"));
}

console.time("Tiempo total del reporte");

// ---------- RESUMEN GENERAL ----------

titulo("RESUMEN GENERAL CAFÉ ORIGEN");

if(usaDatosReales){
    console.table(ventas);
}else{
    console.log("Primeras 5 ventas:");
    console.table(ventas.slice(0, 5));
}

const mayor = operaciones.ventaMayor(ventas);

console.log("Total vendido:      ", pesos(operaciones.totalVendidoM(ventas)));
console.log("Unidades vendidas:  ", operaciones.unidadesVendidasM(ventas));
console.log("Ticket promedio:    ", pesos(operaciones.ticketPromedio(ventas)), "por compra");

if(mayor === null){
    console.log("Venta más grande:    no hay ventas");
}else{
    console.log("Venta más grande:   ", mayor.cantidad, "unidades de", mayor.producto,
        "- cliente", mayor.cliente, "- día", mayor.fecha, "- valor", pesos(operaciones.valorVenta(mayor)));
}

// ---------- VENTAS POR CIUDAD ----------

titulo("VENTAS POR CIUDAD");

const porCiudad = operaciones.totalPorCiudad(ventas);

for(const par of Object.entries(porCiudad)){
    console.log(capitalizar(par[0]).padEnd(14), pesos(par[1]).padStart(18));
}

// ---------- UNIDADES POR PRODUCTO ----------

titulo("UNIDADES VENDIDAS POR PRODUCTO");

const porProducto = operaciones.unidadesPorProducto(ventas);

for(const par of Object.entries(porProducto)){
    console.log(par[0].padEnd(24), String(par[1]).padStart(10));
}

const masVendido = operaciones.productoMasVendido(ventas);

if(masVendido !== null){
    console.log("\nProducto más vendido:", masVendido.producto, "con", masVendido.cantidad, "unidades");
}

// ---------- TOP 3 POR VALOR ----------

titulo("TOP 3 PRODUCTOS POR VALOR GENERADO");

const top3 = operaciones.topProductosPorValor(ventas, 3);

for(let i = 0; i < top3.length; i++){
    console.log((i + 1) + ".", top3[i][0].padEnd(24), pesos(top3[i][1]).padStart(18));
}

// ---------- RESUMEN POR DÍA ----------

titulo("RESUMEN POR DÍA");

let diaSinVentas = "2026-10-01";
if(usaDatosReales){
    diaSinVentas = "2026-09-08";
}

const fechas = ["2026-09-02", diaSinVentas];

for(const fecha of fechas){
    const ventasDelDia = ventas.filter(venta => venta.fecha === fecha);

    if(ventasDelDia.length === 0){
        console.log(fecha + ": sin ventas ese día");
    }else{
        console.log(fecha + ":", pesos(operaciones.ventasDelDia(ventas, fecha)),
            "- ticket promedio", pesos(operaciones.ticketPromedio(ventasDelDia)));
    }
}

// ---------- CLIENTES RECURRENTES ----------

titulo("CLIENTES RECURRENTES");

const recurrentes = operaciones.clientesRecurrentesMap(ventas);
const clientesDistintos = operaciones.comprasPorCliente(ventas).size;

console.log("Clientes distintos:  ", clientesDistintos);
console.log("Clientes recurrentes:", recurrentes.length);
console.log("Algunos de ellos:    ", recurrentes.slice(0, 5).join(", "));

// ---------- PRODUCTO ESTRELLA POR CIUDAD ----------

titulo("PRODUCTO ESTRELLA POR CIUDAD");

const estrellas = operaciones.productoEstrellaPorCiudad(ventas);

for(const par of Object.entries(estrellas)){
    console.log(capitalizar(par[0]).padEnd(14), par[1].producto.padEnd(24), "apariciones:", par[1].veces);
}

console.log("(En un empate gana el producto que apareció primero en esa ciudad)");

// ---------- COMBO DE REGALO ----------

titulo("COMBO DE REGALO SUGERIDO");

const combo = operaciones.comboRegalo(catalogo, 87000);

if(combo === null){
    console.log("Tarjeta de $87.000: no hay dos productos que sumen ese valor");
}else{
    console.log("Tarjeta de $87.000:", combo[0].producto, "+", combo[1].producto);
}

const par = operaciones.parMasCercano(catalogo, 100000);

if(par === null){
    console.log("Presupuesto de $100.000: ningún par de productos cabe en el presupuesto");
}else{
    console.log("Presupuesto de $100.000:", par[0].producto, "+", par[1].producto,
        "=", pesos(par[0].precio + par[1].precio));
}

// ---------- CLIENTE PARA CUPÓN ----------

titulo("CLIENTE PARA CUPÓN DE REGRESO");

const cupon = operaciones.primerClienteUnico(ventas);

if(cupon === null){
    console.log("Todos los clientes compraron más de una vez");
}else{
    console.log("Primer cliente que compró una sola vez:", cupon);
}

// ---------- MEJOR SEMANA ----------

titulo("MEJOR SEMANA DE VENTAS");

let dias;
if(usaDatosReales){
    dias = ventasDiarias.map(miles => miles * 1000);   // de miles de pesos a pesos
}else{
    dias = operaciones.totalesDeSeptiembre(ventas);
}

const semana = operaciones.mejorSemana(dias, 7);

if(semana === null){
    console.log("No hay 7 días de datos para calcular la mejor semana");
}else{
    console.log("Del día", semana.inicio + 1, "al día", semana.inicio + 7, "de septiembre:", pesos(semana.total));
}

console.log("");
console.timeEnd("Tiempo total del reporte");