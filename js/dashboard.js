(function () {
  var STOCK_BAJO = 5;
  var LIMITE_VENTAS_RECIENTES = 5;

  var kpiTotalProductos = document.getElementById("kpi-total-productos");
  var kpiStockTotal = document.getElementById("kpi-stock-total");
  var kpiVentasRegistradas = document.getElementById("kpi-ventas-registradas");
  var kpiIngresosTotales = document.getElementById("kpi-ingresos-totales");

  var tablaStockBajo = document.getElementById("tabla-stock-bajo");
  var cuerpoTablaStockBajo = document.getElementById("cuerpo-tabla-stock-bajo");
  var mensajeVacioStockBajo = document.getElementById("mensaje-vacio-stock-bajo");

  var tablaVentasRecientes = document.getElementById("tabla-ventas-recientes");
  var cuerpoTablaVentasRecientes = document.getElementById("cuerpo-tabla-ventas-recientes");
  var mensajeVacioVentasRecientes = document.getElementById("mensaje-vacio-ventas-recientes");

  function crearCeldaTexto(texto) {
    var celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
  }

  function renderizarKPIs(productos, ventas) {
    var totalProductos = productos.length;
    var stockTotal = productos.reduce(function (acum, p) {
      return acum + (Number(p.stock) || 0);
    }, 0);

    var totalVentas = ventas.length;
    var ingresosTotales = ventas.reduce(function (acum, v) {
      return acum + (Number(v.total) || 0);
    }, 0);

    if (kpiTotalProductos) {
      kpiTotalProductos.textContent = String(totalProductos);
    }
    if (kpiStockTotal) {
      kpiStockTotal.textContent = String(stockTotal);
    }
    if (kpiVentasRegistradas) {
      kpiVentasRegistradas.textContent = String(totalVentas);
    }
    if (kpiIngresosTotales) {
      kpiIngresosTotales.textContent = "Bs. " + ingresosTotales.toFixed(2);
    }
  }

  function renderizarStockBajo(productos) {
    if (!cuerpoTablaStockBajo || !tablaStockBajo || !mensajeVacioStockBajo) {
      return;
    }

    var productosStockBajo = productos.filter(function (p) {
      return Number(p.stock) <= STOCK_BAJO;
    });

    cuerpoTablaStockBajo.textContent = "";

    if (productosStockBajo.length === 0) {
      tablaStockBajo.hidden = true;
      mensajeVacioStockBajo.hidden = false;
      return;
    }

    tablaStockBajo.hidden = false;
    mensajeVacioStockBajo.hidden = true;

    productosStockBajo.forEach(function (producto) {
      var fila = document.createElement("tr");
      fila.className = "fila-stock-bajo";

      fila.appendChild(crearCeldaTexto(String(producto.id)));
      fila.appendChild(crearCeldaTexto(producto.nombre));
      fila.appendChild(crearCeldaTexto(producto.categoria));

      var celdaStock = document.createElement("td");
      celdaStock.appendChild(document.createTextNode(String(producto.stock)));
      var etiqueta = document.createElement("span");
      etiqueta.className = "badge-stock-bajo";
      etiqueta.textContent = "Stock bajo";
      celdaStock.appendChild(etiqueta);
      fila.appendChild(celdaStock);

      cuerpoTablaStockBajo.appendChild(fila);
    });
  }

  function renderizarVentasRecientes(ventas) {
    if (!cuerpoTablaVentasRecientes || !tablaVentasRecientes || !mensajeVacioVentasRecientes) {
      return;
    }

    var ventasRecientes = ventas
    .slice()
    .sort(function (a, b) {
      if (a.fecha === b.fecha) {
        return Number(b.id) - Number(a.id);
      }

      return b.fecha.localeCompare(a.fecha);
    })
    .slice(0, LIMITE_VENTAS_RECIENTES);

    cuerpoTablaVentasRecientes.textContent = "";

    if (ventasRecientes.length === 0) {
      tablaVentasRecientes.hidden = true;
      mensajeVacioVentasRecientes.hidden = false;
      return;
    }

    tablaVentasRecientes.hidden = false;
    mensajeVacioVentasRecientes.hidden = true;

    ventasRecientes.forEach(function (venta) {
      var fila = document.createElement("tr");

      fila.appendChild(crearCeldaTexto(venta.fecha));
      fila.appendChild(crearCeldaTexto(venta.productoNombre));
      fila.appendChild(crearCeldaTexto(String(venta.cantidad)));
      fila.appendChild(crearCeldaTexto("Bs. " + venta.total.toFixed(2)));

      cuerpoTablaVentasRecientes.appendChild(fila);
    });
  }

  function renderizarDashboard() {
    var productos = window.ModuloProductos ? window.ModuloProductos.obtenerProductos() : [];
    var ventas = window.ModuloVentas ? window.ModuloVentas.obtenerVentas() : [];

    renderizarKPIs(productos, ventas);
    renderizarStockBajo(productos);
    renderizarVentasRecientes(ventas);
  }

  if (window.ModuloProductos && typeof window.ModuloProductos.suscribirCambio === "function") {
    window.ModuloProductos.suscribirCambio(renderizarDashboard);
  }

  if (window.ModuloVentas && typeof window.ModuloVentas.suscribirCambio === "function") {
    window.ModuloVentas.suscribirCambio(renderizarDashboard);
  }

  window.ModuloDashboard = {
    renderizarDashboard: renderizarDashboard
  };

  renderizarDashboard();
})();

