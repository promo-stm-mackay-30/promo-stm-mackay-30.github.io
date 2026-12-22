/* Botón "Atrás" del teléfono dentro de un panel: primero cierra lo que esté abierto (lector, foto, ventana),
 * después vuelve a la sección principal del panel, y recién desde ahí sale a la página anterior. */
(function () {
  const dentro = () => document.body.classList.contains("dentro");
  const guardia = () => { if (dentro() && !(history.state && history.state.g30)) history.pushState({ g30: 1 }, ""); };
  /* La marca se pone al tocar la pantalla: Android ignora las que se crean sin que la persona toque nada. */
  document.addEventListener("click", guardia, true);

  window.AtrasG30 = function (principal, vista, ir, cerrarHoja) {
    const hojaAbierta = () => !document.getElementById("velo").hidden;
    function cerrarUno() {
      if (document.querySelector(".lq:not([hidden])")) { window.LectorQR.cerrar(); return true; }
      const foto = document.querySelector(".gx-visor .gx-x");
      if (foto) { foto.click(); return true; }
      if (hojaAbierta()) { cerrarHoja(); return true; }
      if (vista() !== principal) { ir(principal); return true; }
      return false;
    }
    window.addEventListener("popstate", () => {
      if (history.state && history.state.g30) return;
      if (!dentro() || !cerrarUno()) return history.back();   // nada que cerrar: sale de la página
      if (vista() !== principal || hojaAbierta()) guardia();
    });
  };
})();
