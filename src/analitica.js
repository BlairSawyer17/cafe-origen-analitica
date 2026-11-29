function valorVenta(venta){
    if(
        !venta ||
        !Number.isFinite(venta.precio) ||
        !Number.isFinite(venta.cantidad)
    ){
        return 0;
    }

    return venta.precio * venta.cantidad;
}

function totalVendido(ventas){
    let totalVentas = 0;

    for(const venta of ventas){
        if (venta.cantidad > 0){
            totalVentas += valorVenta(venta);
        }
    }

    return totalVentas;
}

function unidadesVendidas(ventas){
    let totalUni = 0;

    for(const venta of ventas){
        if(venta.cantidad > 0){
            totalUni += venta.cantidad;
        }
    }

    return totalUni;
}

function ventaMayor(ventas){
    let ventaMax = null;

    for(const venta of ventas){

        if(venta.cantidad > 0){

            if(
                ventaMax === null ||
                valorVenta(venta) > valorVenta(ventaMax)
            ){
                ventaMax = venta;
            }
        }
    }

    return ventaMax;
}

function ticketPromedio(ventas){
    let ventasValidas = 0;

    for(const venta of ventas){
        if(venta.cantidad > 0){
            ventasValidas++;
        }
    }

    if (ventasValidas === 0) {
        return 0;
    }

    return totalVendido(ventas) / ventasValidas;
}

function ventasPorCiudad(ventas, ciudad){
    let totalCiudad = 0;

    for(const venta of ventas){
        if(venta.ciudad.trim().toLowerCase() === ciudad.trim().toLowerCase()){
            if(venta.cantidad > 0){
                totalCiudad += valorVenta(venta);
            }
        }
    }

    return totalCiudad;
}

/* VERSIONES CON MÉTODOS DE ARRAY */

function totalVendidoM(ventas){

    const suma = ventas
        .filter(venta => venta.cantidad > 0)
        .map(venta => valorVenta(venta))
        .reduce((acc, valor) => acc + valor, 0);

    return suma;
}

function unidadesVendidasM(ventas){

    const sumaUni = ventas
        .filter(venta => venta.cantidad > 0)
        .map(venta => venta.cantidad)
        .reduce((acc, cantidad) => acc + cantidad, 0);

    return sumaUni;
}

function ventasPorCiudadM(ventas, ciudad){

    const ciudadBuscada = ciudad.trim().toLowerCase();

    const sumaCiu = ventas
        .filter(venta =>
            venta.cantidad > 0 &&
            venta.ciudad.trim().toLowerCase() === ciudadBuscada
        )
        .map(venta => valorVenta(venta))
        .reduce((acc, valor) => acc + valor, 0);

    return sumaCiu;
}

/* devuelve un objeto con el total vendido por cada ciudad */
function totalPorCiudad(ventas){
    const ventaCiudad = {};

    for(const venta of ventas){
        if(venta.cantidad > 0){
            const ciudad = venta.ciudad.trim().toLowerCase();

            if(ventaCiudad[ciudad] === undefined){
                ventaCiudad[ciudad] = 0;
            }

            ventaCiudad[ciudad] += valorVenta(venta);
        }
    }

    return ventaCiudad;
}

/* Agrupe los productos y sume las unidades. */
function unidadesPorProducto(ventas){
    const uniProduc = {};

    for(const venta of ventas){
        if(venta.cantidad > 0){
            if(uniProduc[venta.producto] === undefined){
                uniProduc[venta.producto] = 0;
            }

            uniProduc[venta.producto] += venta.cantidad;
        }
    }

    return uniProduc;
}

/* Devuelve k productos que más dinero generaron de mayor a menor */
function topProductosPorValor(ventas, k){

    if(!Number.isInteger(k) || k <= 0){
        return [];
    }

    const ventaProduct = {};

    for(const venta of ventas){

        if(venta.cantidad > 0){

            if(ventaProduct[venta.producto] === undefined){
                ventaProduct[venta.producto] = 0;
            }

            ventaProduct[venta.producto] += valorVenta(venta);
        }
    }

    const ventasPorProducto = [...Object.entries(ventaProduct)];

    ventasPorProducto.sort((a, b) => b[1] - a[1]);

    return ventasPorProducto.slice(0, k);
}

function productoMasVendido(ventas){
    const productoUnidades = {};

    for(const venta of ventas){
        if(venta.cantidad > 0){
            if(productoUnidades[venta.producto] === undefined){
                productoUnidades[venta.producto] = 0;
            }

            productoUnidades[venta.producto] += venta.cantidad;
        }
    }

    const productosPorUnidades = Object.entries(productoUnidades);

    if(productosPorUnidades.length === 0){
        return null;
    }

    productosPorUnidades.sort((a, b) => b[1] - a[1]);

    return {
        producto: productosPorUnidades[0][0],
        cantidad: productosPorUnidades[0][1]
    };
}

function ventasDelDia(ventas, fecha){
    const ventasDia = ventas.reduce((acc, venta) => {
        if(venta.fecha === fecha){
            return acc + valorVenta(venta);
        }

        return acc;
    }, 0);

    return ventasDia
}

function clientesRecurrentes(ventas) {
    const recurrentes = [];

    for (let i = 0; i < ventas.length; i++) {
        for (let j = i + 1; j < ventas.length; j++) {
            if (
                ventas[i].cliente === ventas[j].cliente &&
                !recurrentes.includes(ventas[i].cliente)
            ) {
                recurrentes.push(ventas[i].cliente);
            }
        }
    }

    return recurrentes;
}

/* Versión con dos Set: clientes ya vistos y clientes recurrentes. O(n) tiempo, O(k) espacio */
function clientesRecurrentesSet(ventas) {
    const vistos = new Set();
    const recurrentes = new Set();

    for (const venta of ventas) {
        if (vistos.has(venta.cliente)) {
            recurrentes.add(venta.cliente);
        } else {
            vistos.add(venta.cliente);
        }
    }

    return [...recurrentes];
}

/* Map cliente -> número de compras. */
function comprasPorCliente(ventas) {
    const compras = new Map();

    for (const venta of ventas) {
        compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
    }

    return compras;
}

/* Recurrentes a partir del Map de compras */
function clientesRecurrentesMap(ventas) {
    const recurrentes = [];

    for (const [cliente, cantidad] of comprasPorCliente(ventas)) {
        if (cantidad > 1) {
            recurrentes.push(cliente);
        }
    }

    return recurrentes;
}

/* FUERZA BRUTA: prueba todos los pares. O(n²) tiempo, O(1) espacio */
function comboRegaloFuerzaBruta(catalogo, valor){
    for(let i = 0; i < catalogo.length; i++){
        for(let j = i + 1; j < catalogo.length; j++){
            if(catalogo[i].precio + catalogo[j].precio === valor){
                return [catalogo[i], catalogo[j]];
            }
        }
    }

    return null;
}

/* OPTIMIZADA: Map precio -> producto ya visto. O(n) tiempo, O(n) espacio */
function comboRegalo(catalogo, valor){
    const vistos = new Map();

    for(const item of catalogo){
        const complemento = valor - item.precio;

        if(vistos.has(complemento)){
            return [vistos.get(complemento), item];
        }

        vistos.set(item.precio, item);
    }

    return null;
}

/* Producto que más veces aparece en las ventas de cada ciudad.
   Desempate: gana el producto que apareció primero en las ventas de esa ciudad. */
function productoEstrellaPorCiudad(ventas){
    const frecuencias = new Map();   // ciudad -> Map(producto -> veces)

    for(const venta of ventas){
        if(venta.cantidad > 0){
            const ciudad = venta.ciudad.trim().toLowerCase();

            if(!frecuencias.has(ciudad)){
                frecuencias.set(ciudad, new Map());
            }

            const productos = frecuencias.get(ciudad);
            productos.set(venta.producto, (productos.get(venta.producto) || 0) + 1);
        }
    }

    const estrellas = {};

    for(const [ciudad, productos] of frecuencias){
        let mejor = null;

        for(const [producto, veces] of productos){
            if(mejor === null || veces > mejor.veces){   // ">" estricto: en empate se queda el primero
                mejor = { producto, veces };
            }
        }

        estrellas[ciudad] = mejor;
    }

    return estrellas;
}

/* Primer cliente (en orden de ventas) que aparece una sola vez en el historial. */
function primerClienteUnico(ventas){
    const compras = new Map();

    for(const venta of ventas){
        if(venta.cantidad > 0){
            compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
        }
    }

    for(const venta of ventas){
        if(venta.cantidad > 0 && compras.get(venta.cliente) === 1){
            return venta.cliente;
        }
    }

    return null;
}

/* Valida días y tamaño de ventana. Devuelve true si se puede calcular. */
function ventanaValida(dias, k){
    return Array.isArray(dias) && Number.isInteger(k) && k > 0 && k <= dias.length;
}

/* FUERZA BRUTA: suma cada bloque de k días desde cero. O(n·k) tiempo, O(1) espacio.
   Devuelve { total, inicio } (inicio = índice; día = inicio + 1) o null si no hay ventana posible. */
function mejorSemanaBruta(dias, k){
    if(!ventanaValida(dias, k)){
        return null;
    }

    let mejor = null;

    for(let i = 0; i <= dias.length - k; i++){
        let suma = 0;

        for(let j = i; j < i + k; j++){
            suma += dias[j];
        }

        if(mejor === null || suma > mejor.total){   // ">" estricto: en empate gana la primera semana
            mejor = { total: suma, inicio: i };
        }
    }

    return mejor;
}

/* VENTANA DESLIZANTE: primera ventana y luego suma el que entra y resta el que sale. O(n) tiempo, O(1) espacio */
function mejorSemana(dias, k){
    if(!ventanaValida(dias, k)){
        return null;
    }

    let suma = 0;

    for(let i = 0; i < k; i++){
        suma += dias[i];
    }

    let mejor = { total: suma, inicio: 0 };

    for(let i = k; i < dias.length; i++){
        suma += dias[i] - dias[i - k];   // entra dias[i], sale dias[i - k]

        if(suma > mejor.total){
            mejor = { total: suma, inicio: i - k + 1 };
        }
    }

    return mejor;
}

/* DOS PUNTEROS sobre el catálogo ordenado por precio.
   Devuelve los dos productos cuya suma es la mayor posible sin superar el presupuesto, o null.
   Ordenar cuesta O(n log n); el recorrido de punteros O(n). No modifica el catálogo original. */
function parMasCercano(catalogo, presupuesto){
    if(!Array.isArray(catalogo) || catalogo.length < 2){
        return null;
    }

    const ordenado = [...catalogo].sort((a, b) => a.precio - b.precio);

    let izq = 0;
    let der = ordenado.length - 1;
    let mejor = null;
    let mejorSuma = -Infinity;

    while(izq < der){
        const suma = ordenado[izq].precio + ordenado[der].precio;

        if(suma > presupuesto){
            der--;                           // se pasó: hay que bajar al precio mayor
        }else{
            if(suma > mejorSuma){
                mejorSuma = suma;
                mejor = [ordenado[izq], ordenado[der]];
            }

            if(suma === presupuesto){
                break;                       // exacto: no se puede mejorar
            }

            izq++;                           // sobra presupuesto: probar un precio menor más alto
        }
    }

    return mejor;
}

/* Versión encadenada: 4 recorridos y 3 arreglos nuevos. O(n) tiempo, O(n) espacio */
function totalCiudadCadena(ventas, ciudad){
    const ciudadBuscada = ciudad.trim().toLowerCase();

    return ventas
        .map(venta => ({ ...venta, ciudad: venta.ciudad.trim().toLowerCase() }))
        .filter(venta => venta.ciudad === ciudadBuscada && venta.cantidad > 0)
        .map(venta => valorVenta(venta))
        .reduce((acc, valor) => acc + valor, 0);
}

/* Versión de un solo recorrido. O(n) tiempo, O(1) espacio */
function totalCiudadUnaPasada(ventas, ciudad){
    const ciudadBuscada = ciudad.trim().toLowerCase();
    let totalCiudad = 0;

    for(const venta of ventas){
        if(venta.cantidad > 0 && venta.ciudad.trim().toLowerCase() === ciudadBuscada){
            totalCiudad += valorVenta(venta);
        }
    }

    return totalCiudad;
}

/* Total vendido en cada día de septiembre 2026 (días 1 a 30). Los días sin ventas valen 0. */
function totalesDeSeptiembre(ventas){
    const porDia = {};

    for(const venta of ventas){
        if(venta.cantidad > 0){
            if(porDia[venta.fecha] === undefined){
                porDia[venta.fecha] = 0;
            }

            porDia[venta.fecha] += valorVenta(venta);
        }
    }

    const totales = [];

    for(let dia = 1; dia <= 30; dia++){
        const fecha = "2026-09-" + String(dia).padStart(2, "0");

        if(porDia[fecha] === undefined){
            totales.push(0);
        }else{
            totales.push(porDia[fecha]);
        }
    }

    return totales;
}

module.exports = {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasPorCiudad,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    productoMasVendido,
    ventasDelDia,
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano,
    comboRegaloFuerzaBruta,
    comboRegalo,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    totalesDeSeptiembre,
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap
};