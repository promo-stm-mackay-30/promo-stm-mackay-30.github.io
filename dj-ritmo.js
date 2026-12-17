/* Ritmo del Modo DJ: escucha la música por el micrófono de este computador, detecta los golpes del bajo
   y se los manda a la pantalla de proyección, donde el afiche y las luces se mueven al ritmo.
   El análisis corre en un ScriptProcessor (lo mueve el audio, no la pantalla), así sigue funcionando
   aunque esta ventana quede detrás del proyector o en otra pestaña. */
(() => {
  let ctx = null, flujo = null, analizador = null, proceso = null, datos = null;
  let promedio = 0, maximo = 0.02, ultimoGolpe = 0, nivel = 0, golpes = 0, dibujo = 0;
  const sens = () => Number($("rmSens").value) || 5;       // 1 (pocos golpes) … 10 (muchos)
  const fuerza = () => Number($("rmFuerza").value) || 5;   // cuánto se mueve la imagen
  const estado = t => { $("rmEstado").textContent = t; };
  const mandar = m => { if (abierta()) proy.postMessage(Object.assign({ tipo: "ritmo" }, m), location.origin); };

  function analizar() {
    analizador.getByteFrequencyData(datos);
    const hz = ctx.sampleRate / analizador.fftSize;
    const desde = Math.max(1, Math.floor(40 / hz)), hasta = Math.max(desde + 1, Math.ceil(160 / hz));   // bajo y bombo
    let bajo = 0, todo = 0;
    for (let k = desde; k < hasta; k++) bajo += datos[k];
    bajo /= (hasta - desde) * 255;
    for (let k = 1; k < 120; k++) todo += datos[k];
    todo /= 119 * 255;
    maximo = Math.max(maximo * 0.9995, todo, 0.02);   // se adapta al volumen del salón
    nivel = Math.min(1, todo / maximo);
    const ahora = performance.now(), umbral = 1.6 - sens() * 0.05;   // sensibilidad 5 → el bajo debe superar 1,35 veces su promedio
    const golpe = bajo > promedio * umbral && bajo > 0.12 && ahora - ultimoGolpe > 240;
    promedio = promedio * 0.94 + bajo * 0.06;
    if (golpe) { ultimoGolpe = ahora; golpes++; }
    mandar({ nivel, golpe, fuerza: fuerza() / 5 });
  }

  function pintar() {
    $("rmNivel").style.width = Math.round(nivel * 100) + "%";
    $("rmNivel").classList.toggle("golpe", performance.now() - ultimoGolpe < 120);
    dibujo = requestAnimationFrame(pintar);
  }

  async function encender() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return estado("Este navegador no permite usar el micrófono. Usa Chrome o Edge.");
    $("rmBoton").disabled = true; estado("Pidiendo permiso para usar el micrófono…");
    try {
      flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      $("rmBoton").disabled = false;
      return estado(e && e.name === "NotAllowedError" ? "No se dio permiso al micrófono. Toca el candado junto a la dirección, permite el micrófono e inténtalo de nuevo."
        : "No se encontró un micrófono en este computador.");
    }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const fuente = ctx.createMediaStreamSource(flujo);
    analizador = ctx.createAnalyser(); analizador.fftSize = 2048; analizador.smoothingTimeConstant = 0.2;
    datos = new Uint8Array(analizador.frequencyBinCount);
    proceso = ctx.createScriptProcessor(1024, 1, 1);
    const mudo = ctx.createGain(); mudo.gain.value = 0;   // el procesador tiene que estar conectado a la salida para funcionar, pero sin sonar
    fuente.connect(analizador); fuente.connect(proceso); proceso.connect(mudo); mudo.connect(ctx.destination);
    proceso.onaudioprocess = analizar;
    if (ctx.state === "suspended") ctx.resume();
    promedio = 0; maximo = 0.02; golpes = 0;
    $("rmBoton").disabled = false; $("rmBoton").textContent = "■ Apagar ritmo"; $("rmBoton").classList.remove("oro"); $("rmBoton").classList.add("rojo");
    estado(abierta() ? "🎵 Escuchando. El afiche de la pantalla se mueve con la música." : "🎵 Escuchando. Abre la pantalla de proyección para ver el afiche moverse.");
    pintar();
    flujo.getAudioTracks().forEach(t => { t.onended = () => { apagar(); estado("Se desconectó el micrófono."); }; });
  }

  function apagar() {
    if (proceso) { proceso.onaudioprocess = null; proceso.disconnect(); }
    if (flujo) flujo.getTracks().forEach(t => t.stop());
    if (ctx) ctx.close().catch(() => {});
    cancelAnimationFrame(dibujo);
    ctx = flujo = analizador = proceso = null; nivel = 0;
    mandar({ fin: true });
    $("rmNivel").style.width = "0"; $("rmNivel").classList.remove("golpe");
    $("rmBoton").textContent = "🎤 Activar ritmo"; $("rmBoton").classList.add("oro"); $("rmBoton").classList.remove("rojo");
    estado("Ritmo apagado. El afiche vuelve a su movimiento normal.");
  }

  $("rmBoton").onclick = () => (ctx ? apagar() : encender());
  window.addEventListener("pagehide", () => { if (ctx) apagar(); });
})();
