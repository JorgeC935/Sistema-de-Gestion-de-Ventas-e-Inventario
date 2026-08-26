(function () {
  var STOCK_BAJO = 5;
  var MAX_STOCK = 1000000;
  var MAX_PRECIO = 1000000;

  var productos = [];
  var siguienteId = 1;

  var formProducto = document.getElementById("form-producto");
  var campoId = document.getElementById("producto-id");
  var campoNombre = document.getElementById("producto-nombre");
  var campoCategoria = document.getElementById("producto-categoria");
  var campoPrecio = document.getElementById("producto-precio");
  var campoStock = document.getElementById("producto-stock");
  var mensajeFormulario = document.getElementById("producto-mensaje");
  var botonGuardar = document.getElementById("btn-guardar-producto");
  var botonCancelar = document.getElementById("btn-cancelar-edicion");
  var campoBusqueda = document.getElementById("buscar-producto");
  var campoFiltroCategoria = document.getElementById("filtro-categoria");
  var cuerpoTabla = document.getElementById("cuerpo-tabla-productos");
  var tablaProductos = document.getElementById("tabla-productos");
  var mensajeVacio = document.getElementById("mensaje-vacio-productos");

  if (!formProducto) {
    return;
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

  function limpiarFormulario() {
    campoId.value = "";
    formProducto.reset();
    botonGuardar.textContent = "Registrar producto";
    botonCancelar.hidden = true;
  }

  function validarProducto(nombre, categoria, precioTexto, stockTexto) {
    if (!nombre) {
      return "El nombre no puede estar vacío.";
    }

    if (!categoria) {
      return "Debe seleccionar una categoría.";
    }

    var precio = Number(precioTexto);
    if (
      precioTexto === "" ||
      !Number.isFinite(precio) ||
      precio < 0.01 ||
      precio > MAX_PRECIO
    ) {
      return "El precio debe estar entre 0.01 y " + MAX_PRECIO + " Bs.";
    }

    var stock = Number(stockTexto);
    if (
      stockTexto === "" ||
      !/^\d+$/.test(stockTexto) ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      stock > MAX_STOCK
    ) {
      return "El stock debe ser un número entero entre 0 y " + MAX_STOCK + ".";
    }

    return "";
  }

  function obtenerProductosFiltrados() {
    var textoBusqueda = campoBusqueda.value.trim().toLowerCase();
    var categoriaFiltro = campoFiltroCategoria.value;

    return productos.filter(function (producto) {
      var coincideNombre = producto.nombre.toLowerCase().indexOf(textoBusqueda) !== -1;
      var coincideCategoria = categoriaFiltro === "" || producto.categoria === categoriaFiltro;
      return coincideNombre && coincideCategoria;
    });
  }

  function crearCeldaTexto(texto) {
    var celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
  }

  function crearBotonAccion(texto, clases, idProducto) {
    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = clases;
    boton.textContent = texto;
    boton.setAttribute("data-id", String(idProducto));
    return boton;
  }

  var suscriptores = [];

  function notificarCambio() {
    suscriptores.forEach(function (callback) {
      if (typeof callback === "function") {
        callback();
      }
    });
  }

  function renderizarListado() {
    var productosFiltrados = obtenerProductosFiltrados();

    cuerpoTabla.textContent = "";

    if (productos.length === 0) {
      tablaProductos.hidden = true;
      mensajeVacio.hidden = false;
      mensajeVacio.textContent = "Todavía no hay productos registrados.";
      notificarCambio();
      return;
    }

    tablaProductos.hidden = false;

    if (productosFiltrados.length === 0) {
      mensajeVacio.hidden = false;
      mensajeVacio.textContent = "No se encontraron productos con los criterios indicados.";
      notificarCambio();
      return;
    }

    mensajeVacio.hidden = true;

    productosFiltrados.forEach(function (producto) {
      var fila = document.createElement("tr");
      var stockBajo = producto.stock <= STOCK_BAJO;

      if (stockBajo) {
        fila.className = "fila-stock-bajo";
      }

      fila.appendChild(crearCeldaTexto(String(producto.id)));
      fila.appendChild(crearCeldaTexto(producto.nombre));
      fila.appendChild(crearCeldaTexto(producto.categoria));
      fila.appendChild(crearCeldaTexto(producto.precio.toFixed(2)));

      var celdaStock = document.createElement("td");
      celdaStock.appendChild(document.createTextNode(String(producto.stock)));
      if (stockBajo) {
        var etiqueta = document.createElement("span");
        etiqueta.className = "badge-stock-bajo";
        etiqueta.textContent = "Stock bajo";
        celdaStock.appendChild(etiqueta);
      }
      fila.appendChild(celdaStock);

      var celdaAcciones = document.createElement("td");
      celdaAcciones.className = "acciones";
      celdaAcciones.appendChild(
        crearBotonAccion("Editar", "btn btn-pequeno btn-editar", producto.id)
      );
      celdaAcciones.appendChild(
        crearBotonAccion("Eliminar", "btn btn-pequeno btn-peligro btn-eliminar", producto.id)
      );
      fila.appendChild(celdaAcciones);

      cuerpoTabla.appendChild(fila);
    });

    notificarCambio();
  }

  function buscarProductoPorId(idProducto) {
    var indice = 0;
    for (indice = 0; indice < productos.length; indice += 1) {
      if (productos[indice].id === idProducto) {
        return productos[indice];
      }
    }
    return null;
  }

  function cargarProductoEnFormulario(producto) {
    campoId.value = String(producto.id);
    campoNombre.value = producto.nombre;
    campoCategoria.value = producto.categoria;
    campoPrecio.value = String(producto.precio);
    campoStock.value = String(producto.stock);
    botonGuardar.textContent = "Guardar cambios";
    botonCancelar.hidden = false;
    ocultarMensajeFormulario();
    campoNombre.focus();
  }

  formProducto.addEventListener("submit", function (evento) {
    evento.preventDefault();
    ocultarMensajeFormulario();

    var nombre = campoNombre.value.trim();
    var categoria = campoCategoria.value;
    var precioTexto = campoPrecio.value.trim();
    var stockTexto = campoStock.value.trim();
    var errorValidacion = validarProducto(nombre, categoria, precioTexto, stockTexto);

    if (errorValidacion) {
      mostrarMensajeFormulario(errorValidacion, "error");
      return;
    }

    var precio = Number(precioTexto);
    var stock = Number(stockTexto);
    var idEdicion = campoId.value;

    if (idEdicion === "") {
      productos.push({
        id: siguienteId,
        nombre: nombre,
        categoria: categoria,
        precio: precio,
        stock: stock
      });
      siguienteId += 1;
      mostrarMensajeFormulario("Producto registrado correctamente.", "exito");
    } else {
      var productoExistente = buscarProductoPorId(Number(idEdicion));
      if (!productoExistente) {
        mostrarMensajeFormulario("No se encontró el producto a editar.", "error");
        return;
      }
      var nombreAnterior = productoExistente.nombre;
      productoExistente.nombre = nombre;
      productoExistente.categoria = categoria;
      productoExistente.precio = precio;
      productoExistente.stock = stock;

      if (
        nombreAnterior !== nombre &&
        window.ModuloVentas &&
        typeof window.ModuloVentas.actualizarNombreProducto === "function"
      ) {
        window.ModuloVentas.actualizarNombreProducto(productoExistente.id, nombre);
      }

      mostrarMensajeFormulario("Producto actualizado correctamente.", "exito");
    }

    limpiarFormulario();
    renderizarListado();
  });

  botonCancelar.addEventListener("click", function () {
    limpiarFormulario();
    ocultarMensajeFormulario();
  });

  campoBusqueda.addEventListener("input", function () {
    renderizarListado();
  });

  campoFiltroCategoria.addEventListener("change", function () {
    renderizarListado();
  });

  cuerpoTabla.addEventListener("click", function (evento) {
    var elemento = evento.target;
    var boton = null;
    var idProducto;
    var producto;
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

    idProducto = Number(boton.getAttribute("data-id"));
    producto = buscarProductoPorId(idProducto);

    if (!producto) {
      return;
    }

    if (boton.classList.contains("btn-editar")) {
      cargarProductoEnFormulario(producto);
      return;
    }

    if (boton.classList.contains("btn-eliminar")) {
      if (
        window.ModuloVentas &&
        typeof window.ModuloVentas.tieneVentasAsociadas === "function" &&
        window.ModuloVentas.tieneVentasAsociadas(idProducto)
      ) {
        mostrarMensajeFormulario(
          "No se puede eliminar el producto porque tiene ventas registradas.",
          "error"
        );
        return;
      }

      confirmo = window.confirm(
        "¿Desea eliminar el producto \"" + producto.nombre + "\"?"
      );
      if (!confirmo) {
        return;
      }

      productos = productos.filter(function (item) {
        return item.id !== idProducto;
      });

      if (campoId.value === String(idProducto)) {
        limpiarFormulario();
      }

      mostrarMensajeFormulario("Producto eliminado correctamente.", "exito");
      renderizarListado();
    }
  });

  window.ModuloProductos = {
    obtenerProductos: function () {
      return productos;
    },
    buscarProductoPorId: buscarProductoPorId,
    renderizarListado: renderizarListado,
    suscribirCambio: function (callback) {
      suscriptores.push(callback);
    }
  };

  renderizarListado();
})();
