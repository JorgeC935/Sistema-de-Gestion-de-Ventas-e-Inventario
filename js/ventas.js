(function () {
  var MAX_CANTIDAD_VENTA = 1000000;

  var ventas = [];
  var siguienteIdVenta = 1;

  var formVenta = document.getElementById("form-venta");
  var campoId = document.getElementById("venta-id");
  var campoProducto = document.getElementById("venta-producto");
  var campoCantidad = document.getElementById("venta-cantidad");
  var campoFecha = document.getElementById("venta-fecha");
  var campoPrecioUnitario = document.getElementById("venta-precio-unitario");
  var campoTotal = document.getElementById("venta-total");
  var mensajeFormulario = document.getElementById("venta-mensaje");
  var botonGuardar = document.getElementById("btn-guardar-venta");
  var botonCancelar = document.getElementById("btn-cancelar-venta");
  var campoBusqueda = document.getElementById("buscar-venta");
  var cuerpoTabla = document.getElementById("cuerpo-tabla-ventas");
  var tablaVentas = document.getElementById("tabla-ventas");
  var mensajeVacio = document.getElementById("mensaje-vacio-ventas");

  if (!formVenta) {
    return;
  }

  function obtenerFechaHoy() {
    var hoy = new Date();
    var anio = hoy.getFullYear();
    var mes = String(hoy.getMonth() + 1).padStart(2, "0");
    var dia = String(hoy.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
  }

  function mostrarMensajeFormulario(texto, tipo) {
    var esExito = tipo === "exito";

    mensajeFormulario.classList.remove("form-mensaje-error", "form-mensaje-exito");
    mensajeFormulario.classList.add(esExito ? "form-mensaje-exito" : "form-mensaje-error");
    mensajeFormulario.setAttribute("role", esExito ? "status" : "alert");
    mensajeFormulario.setAttribute("aria-live", esExito ? "polite" : "assertive");
    mensajeFormulario.setAttribute("aria-atomic", "true");
    mensajeFormulario.hidden = false;
    mensajeFormulario.textContent = texto;
  }

  function ocultarMensajeFormulario() {
    mensajeFormulario.hidden = true;
    mensajeFormulario.textContent = "";
    mensajeFormulario.classList.remove("form-mensaje-error", "form-mensaje-exito");
    mensajeFormulario.setAttribute("role", "status");
    mensajeFormulario.setAttribute("aria-live", "polite");
  }

  function actualizarPreciosYTotal() {
    var idProducto = Number(campoProducto.value);
    if (!idProducto || !window.ModuloProductos) {
      campoPrecioUnitario.value = "";
      campoTotal.value = "";
      return;
    }

    var producto = window.ModuloProductos.buscarProductoPorId(idProducto);
    if (!producto) {
      campoPrecioUnitario.value = "";
      campoTotal.value = "";
      return;
    }

    campoPrecioUnitario.value = "Bs. " + producto.precio.toFixed(2);

    var cantidadTexto = campoCantidad.value.trim();
    var cantidad = Number(cantidadTexto);
    if (
      cantidadTexto === "" ||
      !/^\d+$/.test(cantidadTexto) ||
      !Number.isSafeInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > MAX_CANTIDAD_VENTA
    ) {
      campoTotal.value = "";
      return;
    }

    var total = producto.precio * cantidad;
    if (!Number.isFinite(total)) {
      return "El total de la venta supera el límite permitido.";
    }
    campoTotal.value = "Bs. " + total.toFixed(2);
  }

  function actualizarSelectorProductos(idSeleccionado) {
    var valorActual = idSeleccionado !== undefined ? String(idSeleccionado) : campoProducto.value;
    var productos = window.ModuloProductos ? window.ModuloProductos.obtenerProductos() : [];

    campoProducto.textContent = "";

    var opcionPorDefecto = document.createElement("option");
    opcionPorDefecto.value = "";
    opcionPorDefecto.textContent = productos.length === 0
      ? "No hay productos registrados"
      : "Seleccione un producto";
    campoProducto.appendChild(opcionPorDefecto);

    productos.forEach(function (prod) {
      var opcion = document.createElement("option");
      opcion.value = String(prod.id);
      opcion.textContent = prod.nombre + " (Stock: " + prod.stock + " | Bs. " + prod.precio.toFixed(2) + ")";
      if (valorActual && String(prod.id) === valorActual) {
        opcion.selected = true;
      }
      campoProducto.appendChild(opcion);
    });

    actualizarPreciosYTotal();
  }

  function limpiarFormulario() {
    campoId.value = "";
    formVenta.reset();
    campoFecha.value = obtenerFechaHoy();
    campoPrecioUnitario.value = "";
    campoTotal.value = "";
    botonGuardar.textContent = "Registrar venta";
    botonCancelar.hidden = true;
    actualizarSelectorProductos();
  }

  function validarVenta(idProductoTexto, cantidadTexto, fechaTexto, idEdicion) {
    var productos = window.ModuloProductos ? window.ModuloProductos.obtenerProductos() : [];

    if (productos.length === 0) {
      return "No existen productos registrados para realizar ventas.";
    }

    if (!idProductoTexto) {
      return "Debe seleccionar un producto.";
    }

    var idProducto = Number(idProductoTexto);
    var producto = window.ModuloProductos.buscarProductoPorId(idProducto);

    if (!producto) {
      return "El producto seleccionado no es válido.";
    }

    if (!cantidadTexto) {
      return "La cantidad no puede estar vacía.";
    }

    var cantidad = Number(cantidadTexto);
    if (
      !/^\d+$/.test(cantidadTexto) ||
      !Number.isSafeInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > MAX_CANTIDAD_VENTA
    ) {
      return "La cantidad debe ser un número entero entre 1 y " + MAX_CANTIDAD_VENTA + ".";
    }

    if (!fechaTexto) {
      return "Debe seleccionar una fecha válida.";
    }

    if (idEdicion === "") {
      if (cantidad > producto.stock) {
        return "La cantidad supera el stock disponible (" + producto.stock + ").";
      }
    } else {
      var ventaOriginal = buscarVentaPorId(Number(idEdicion));
      if (!ventaOriginal) {
        return "No se encontró la venta a editar.";
      }

      if (producto.id === ventaOriginal.productoId) {
        var stockDisponible = producto.stock + ventaOriginal.cantidad;
        if (cantidad > stockDisponible) {
          return "La cantidad supera el stock disponible (" + stockDisponible + ").";
        }
      } else {
        if (cantidad > producto.stock) {
          return "El nuevo producto no tiene stock suficiente (disponible: " + producto.stock + ").";
        }
      }
    }

    return "";
  }

  function buscarVentaPorId(idVenta) {
    var indice = 0;
    for (indice = 0; indice < ventas.length; indice += 1) {
      if (ventas[indice].id === idVenta) {
        return ventas[indice];
      }
    }
    return null;
  }

  function obtenerVentasFiltradas() {
    var textoBusqueda = campoBusqueda.value.trim().toLowerCase();

    return ventas.filter(function (venta) {
      return venta.productoNombre.toLowerCase().indexOf(textoBusqueda) !== -1;
    });
  }

  function crearCeldaTexto(texto) {
    var celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
  }

  function crearBotonAccion(texto, clases, idVenta) {
    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = clases;
    boton.textContent = texto;
    boton.setAttribute("data-id", String(idVenta));
    return boton;
  }

  var suscriptoresVentas = [];

  function notificarCambioVentas() {
    suscriptoresVentas.forEach(function (callback) {
      if (typeof callback === "function") {
        callback();
      }
    });
  }

  function renderizarListadoVentas() {
    var ventasFiltradas = obtenerVentasFiltradas();

    cuerpoTabla.textContent = "";

    if (ventas.length === 0) {
      tablaVentas.hidden = true;
      mensajeVacio.hidden = false;
      mensajeVacio.textContent = "Todavía no hay ventas registradas.";
      notificarCambioVentas();
      return;
    }

    tablaVentas.hidden = false;

    if (ventasFiltradas.length === 0) {
      mensajeVacio.hidden = false;
      mensajeVacio.textContent = "No se encontraron ventas con los criterios indicados.";
      notificarCambioVentas();
      return;
    }

    mensajeVacio.hidden = true;

    ventasFiltradas.forEach(function (venta) {
      var fila = document.createElement("tr");

      fila.appendChild(crearCeldaTexto(String(venta.id)));
      fila.appendChild(crearCeldaTexto(venta.fecha));
      fila.appendChild(crearCeldaTexto(venta.productoNombre));
      fila.appendChild(crearCeldaTexto(String(venta.cantidad)));
      fila.appendChild(crearCeldaTexto("Bs. " + venta.precioUnitario.toFixed(2)));
      fila.appendChild(crearCeldaTexto("Bs. " + venta.total.toFixed(2)));

      var celdaAcciones = document.createElement("td");
      celdaAcciones.className = "acciones";
      celdaAcciones.appendChild(
        crearBotonAccion("Editar", "btn btn-pequeno btn-editar", venta.id)
      );
      celdaAcciones.appendChild(
        crearBotonAccion("Eliminar", "btn btn-pequeno btn-peligro btn-eliminar", venta.id)
      );
      fila.appendChild(celdaAcciones);

      cuerpoTabla.appendChild(fila);
    });

    notificarCambioVentas();
  }

  function cargarVentaEnFormulario(venta) {
    campoId.value = String(venta.id);
    actualizarSelectorProductos(venta.productoId);
    campoProducto.value = String(venta.productoId);
    campoCantidad.value = String(venta.cantidad);
    campoFecha.value = venta.fecha;
    actualizarPreciosYTotal();
    botonGuardar.textContent = "Guardar cambios";
    botonCancelar.hidden = false;
    ocultarMensajeFormulario();
    campoCantidad.focus();
  }

  campoProducto.addEventListener("change", function () {
    actualizarPreciosYTotal();
  });

  campoCantidad.addEventListener("input", function () {
    actualizarPreciosYTotal();
  });

  campoBusqueda.addEventListener("input", function () {
    renderizarListadoVentas();
  });

  botonCancelar.addEventListener("click", function () {
    limpiarFormulario();
    ocultarMensajeFormulario();
  });

  formVenta.addEventListener("submit", function (evento) {
    evento.preventDefault();
    ocultarMensajeFormulario();

    var idProductoTexto = campoProducto.value;
    var cantidadTexto = campoCantidad.value.trim();
    var fechaTexto = campoFecha.value.trim();
    var idEdicion = campoId.value;

    var errorValidacion = validarVenta(idProductoTexto, cantidadTexto, fechaTexto, idEdicion);

    if (errorValidacion) {
      mostrarMensajeFormulario(errorValidacion, "error");
      return;
    }

    var idProducto = Number(idProductoTexto);
    var producto = window.ModuloProductos.buscarProductoPorId(idProducto);
    var cantidad = Number(cantidadTexto);

    if (idEdicion === "") {
      producto.stock -= cantidad;
      ventas.push({
        id: siguienteIdVenta,
        fecha: fechaTexto,
        productoId: producto.id,
        productoNombre: producto.nombre,
        cantidad: cantidad,
        precioUnitario: producto.precio,
        total: producto.precio * cantidad
      });
      siguienteIdVenta += 1;

      window.ModuloProductos.renderizarListado();
      mostrarMensajeFormulario("Venta registrada correctamente.", "exito");
    } else {
      var ventaExistente = buscarVentaPorId(Number(idEdicion));
      if (!ventaExistente) {
        mostrarMensajeFormulario("No se encontró la venta a editar.", "error");
        return;
      }

      if (producto.id === ventaExistente.productoId) {
        producto.stock = producto.stock + ventaExistente.cantidad - cantidad;
        ventaExistente.productoNombre = producto.nombre;
        ventaExistente.fecha = fechaTexto;
        ventaExistente.cantidad = cantidad;
        ventaExistente.precioUnitario = producto.precio;
        ventaExistente.total = producto.precio * cantidad;
      } else {
        var productoAnterior = window.ModuloProductos.buscarProductoPorId(ventaExistente.productoId);
        if (productoAnterior) {
          productoAnterior.stock += ventaExistente.cantidad;
        }
        producto.stock -= cantidad;
        ventaExistente.productoId = producto.id;
        ventaExistente.productoNombre = producto.nombre;
        ventaExistente.fecha = fechaTexto;
        ventaExistente.cantidad = cantidad;
        ventaExistente.precioUnitario = producto.precio;
        ventaExistente.total = producto.precio * cantidad;
      }

      window.ModuloProductos.renderizarListado();
      mostrarMensajeFormulario("Venta actualizada correctamente.", "exito");
    }

    limpiarFormulario();
    renderizarListadoVentas();
  });

  cuerpoTabla.addEventListener("click", function (evento) {
    var elemento = evento.target;
    var boton = null;
    var idVenta;
    var venta;
    var confirmo;

    while (elemento && elemento !== cuerpoTabla) {
      if (elemento.tagName === "BUTTON") {
        boton = elemento;
        break;
      }
      elemento = elemento.parentElement;
    }

    if (!boton) {
      return;
    }

    idVenta = Number(boton.getAttribute("data-id"));
    venta = buscarVentaPorId(idVenta);

    if (!venta) {
      return;
    }

    if (boton.classList.contains("btn-editar")) {
      cargarVentaEnFormulario(venta);
      return;
    }

    if (boton.classList.contains("btn-eliminar")) {
      confirmo = window.confirm(
        "¿Desea eliminar la venta #" + venta.id + " (" + venta.productoNombre + ")?"
      );
      if (!confirmo) {
        return;
      }

      var productoAsociado = window.ModuloProductos
        ? window.ModuloProductos.buscarProductoPorId(venta.productoId)
        : null;

      if (productoAsociado) {
        productoAsociado.stock += venta.cantidad;
      }

      ventas = ventas.filter(function (item) {
        return item.id !== idVenta;
      });

      if (campoId.value === String(idVenta)) {
        limpiarFormulario();
      }

      if (window.ModuloProductos) {
        window.ModuloProductos.renderizarListado();
      }

      mostrarMensajeFormulario("Venta eliminada correctamente.", "exito");
      renderizarListadoVentas();
    }
  });

  function tieneVentasAsociadas(idProducto) {
    var id = Number(idProducto);
    return ventas.some(function (venta) {
      return venta.productoId === id;
    });
  }

  function actualizarNombreProducto(idProducto, nuevoNombre) {
    var id = Number(idProducto);
    var huboCambios = false;

    ventas.forEach(function (venta) {
      if (venta.productoId === id) {
        venta.productoNombre = nuevoNombre;
        huboCambios = true;
      }
    });

    if (huboCambios) {
      renderizarListadoVentas();
    }
  }

  if (window.ModuloProductos && typeof window.ModuloProductos.suscribirCambio === "function") {
    window.ModuloProductos.suscribirCambio(function () {
      actualizarSelectorProductos();
    });
  }

  window.ModuloVentas = {
    obtenerVentas: function () {
      return ventas;
    },
    buscarVentaPorId: buscarVentaPorId,
    tieneVentasAsociadas: tieneVentasAsociadas,
    actualizarNombreProducto: actualizarNombreProducto,
    actualizarSelectorProductos: actualizarSelectorProductos,
    renderizarListado: renderizarListadoVentas,
    suscribirCambio: function (callback) {
      suscriptoresVentas.push(callback);
    }
  };

  campoFecha.value = obtenerFechaHoy();
  actualizarSelectorProductos();
  renderizarListadoVentas();
})();

