const operaciones = require("./analitica");

const ciudades = ["Medellín", "Bogotá", "Cartagena", "Cali", "Barranquilla", "Pereira", "Yopal"];

const productos = [
    { producto: "Origen Huila 500 g", precio: 42000 },
    { producto: "Origen Nariño 250 g", precio: 26000 },
    { producto: "Prensa francesa", precio: 95000 },
    { producto: "Molino manual", precio: 120000 },
    { producto: "Origen Sierra 500 g", precio: 45000 },
    { producto: "Cafetera profesional", precio: 250000 }
];

class Venta {
    constructor(id, fecha, cliente, producto, ciudad, cantidad, precio) {
        this.id = id;
        this.fecha = fecha;
        this.cliente = cliente;
        this.producto = producto;
        this.ciudad = ciudad;
        this.cantidad = cantidad;
        this.precio = precio;
    }
}

function getRandomInt(max) {
    return Math.floor(Math.random() * max);
}

function generarVentas(n) {
    const ventas = [];
    const maxClientes = Math.max(1, Math.floor(n / 3));

    for (let i = 0; i < n; i++) {
        const productoComprado = productos[getRandomInt(productos.length)];
        const dia = String(getRandomInt(30) + 1).padStart(2, "0");
        const cliente = "C" + String(getRandomInt(maxClientes) + 1).padStart(2, "0");

        ventas.push(new Venta(
            i + 1,
            "2026-09-" + dia,
            cliente,
            productoComprado.producto,
            ciudades[getRandomInt(ciudades.length)],
            getRandomInt(5) + 1,
            productoComprado.precio
        ));
    }

    return ventas;
}

const contador = {
    visitas: 0,
    comparador: 0
};

function totalVentasI(ventas, contador) {

    const suma = ventas
        .filter(venta => { contador.visitas++; contador.comparador++; return venta.cantidad > 0 })
        .map(venta => { contador.visitas++; return operaciones.valorVenta(venta) })
        .reduce((acc, valor) => { contador.visitas++; return acc + valor }, 0);

    return suma;
}

function ventaMayorI(ventas, contador) {
    let ventaMax = null;

    for (const venta of ventas) {
        contador.visitas++

        contador.comparador++
        if (venta.cantidad > 0) {

            contador.comparador++
            if (ventaMax === null) {
                ventaMax = venta;

            } else {
                contador.comparador++;
                if (operaciones.valorVenta(venta) > operaciones.valorVenta(ventaMax)) {
                    ventaMax = venta;

                }
            }
        }

    }

    return ventaMax;
}

function totalPorCiudadI(ventas, contador) {
    const ventaCiudad = {};
    
        for(const venta of ventas){
            contador.visitas++
            const ciudad = venta.ciudad.trim().toLowerCase();
            
            contador.comparador++
            if(ventaCiudad[ciudad] === undefined){
                ventaCiudad[ciudad] = 0;
            }
    
            ventaCiudad[ciudad] += operaciones.valorVenta(venta);
        }
    
        return ventaCiudad;
}

function primeraVenta(ventas){
    
    if(Array.isArray(ventas) && ventas.length > 0){
        return ventas[0];
    }else{
        return null;
    }
}

function primeraVentaI(ventas, contador){
    contador.comparador++
    if(Array.isArray(ventas)){
        contador.comparador++
        if(ventas.length > 0){
            contador.visitas++
            return ventas[0];
        }else{
            return null;
        }        
    }else{
        return null;
    }
}

function generarVentasDiarias(n) {
    const dias = [];

    for (let i = 0; i < n; i++) {
        dias.push(200 + getRandomInt(601));
    }

    return dias;
}

module.exports = {
    ciudades,
    productos,
    Venta,
    getRandomInt,
    generarVentas,
    contador,
    totalPorCiudadI,
    totalVentasI,
    ventaMayorI,
    primeraVenta,
    primeraVentaI,
    generarVentasDiarias
}