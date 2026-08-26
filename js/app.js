(function () {
  var titulosSeccion = {
    dashboard: "Dashboard",
    productos: "Productos",
    ventas: "Ventas",
    acerca: "Acerca de"
  };

  var botonesNavegacion = document.querySelectorAll(".nav-item");
  var secciones = document.querySelectorAll(".section");
  var tituloPagina = document.getElementById("page-title");

  function mostrarSeccion(nombreSeccion) {
    secciones.forEach(function (seccion) {
      var esSeccionActiva = seccion.id === nombreSeccion;
      seccion.hidden = !esSeccionActiva;
      seccion.classList.toggle("is-visible", esSeccionActiva);
    });

    botonesNavegacion.forEach(function (boton) {
      var esBotonActivo = boton.getAttribute("data-section") === nombreSeccion;
      boton.classList.toggle("is-active", esBotonActivo);
    });

    if (tituloPagina && titulosSeccion[nombreSeccion]) {
      tituloPagina.textContent = titulosSeccion[nombreSeccion];
    }

    if (nombreSeccion === "ventas" && window.ModuloVentas && typeof window.ModuloVentas.actualizarSelectorProductos === "function") {
      window.ModuloVentas.actualizarSelectorProductos();
    }

    if (nombreSeccion === "dashboard" && window.ModuloDashboard && typeof window.ModuloDashboard.renderizarDashboard === "function") {
      window.ModuloDashboard.renderizarDashboard();
    }
  }

  botonesNavegacion.forEach(function (boton) {
    boton.addEventListener("click", function () {
      var nombreSeccion = boton.getAttribute("data-section");
      if (nombreSeccion) {
        mostrarSeccion(nombreSeccion);
      }
    });
  });
})();
