/* Reproductor del Modo DJ: controla la cuenta Spotify del DJ (Premium) según las peticiones.
   Usa OAuth PKCE: el Client ID es público y no hay ninguna clave secreta. */
(() => {
  const CLIENTE = "205dd1b0fd99446a937c914bdb71e073";
  const VOLVER = location.hostname.endsWith("github.io") ? "https://promo-stm-mackay-30.github.io/dj.html" : location.origin + location.pathname;
  const PERMISOS = "user-read-playback-state user-modify-playback-state user-read-currently-playing";
  const AVISO = 25000;   // la siguiente petición se manda a la cola cuando quedan 25 s

  const g = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };
  let cuenta = g("sp_dj_g30");                       // { acceso, renovar, vence }
  let auto = g("sp_auto_g30") === true;
  let enviada = g("sp_cola_g30");                    // petición mandada a la cola de Spotify que todavía no empieza
  let actual = g("sp_actual_g30");                   // petición nuestra que está sonando: { id, uri }
  let ahora = null, uriAntes = "", lista = [], mirando = false, reloj = null;
  const omitidas = new Set(), halladas = new Map();

  const estado = t => { $("spEstado").textContent = t || ""; };
  const dentro = () => !$("panel").classList.contains("oculto");

  /* ---------- permiso ---------- */
  const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  async function conectar() {
    const codigo = b64(crypto.getRandomValues(new Uint8Array(48))), marca = b64(crypto.getRandomValues(new Uint8Array(12)));
    sessionStorage.setItem("sp_codigo", codigo); sessionStorage.setItem("sp_marca", marca);
    const reto = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codigo)));
    location.href = "https://accounts.spotify.com/authorize?" + new URLSearchParams({ client_id: CLIENTE, response_type: "code", redirect_uri: VOLVER, scope: PERMISOS, code_challenge_method: "S256", code_challenge: reto, state: marca });
  }
  async function pedirToken(datosForm) {
    const r = await fetch("https://accounts.spotify.com/api/token", { method: "POST", body: new URLSearchParams(Object.assign({ client_id: CLIENTE }, datosForm)) });
    const j = await r.json();
    if (!j.access_token) { const e = new Error(j.error_description || j.error || "sin permiso"); e.sinPermiso = r.status === 400; throw e; }
    cuenta = { acceso: j.access_token, renovar: j.refresh_token || (cuenta && cuenta.renovar), vence: Date.now() + (j.expires_in - 60) * 1000 };
    g("sp_dj_g30", cuenta);
  }
  function desconectar(texto) { cuenta = null; ahora = null; g("sp_dj_g30", null); pintar(); estado(texto); }

  /* ---------- llamadas a Spotify ---------- */
  async function sp(metodo, ruta, cuerpo) {
    if (!cuenta) throw new Error("Spotify no está conectado.");
    if (Date.now() > cuenta.vence) {
      try { await pedirToken({ grant_type: "refresh_token", refresh_token: cuenta.renovar }); }
      catch (e) { if (e.sinPermiso) desconectar("El permiso de Spotify venció. Conecta otra vez."); throw e; }
    }
    const r = await fetch("https://api.spotify.com/v1" + ruta, { method: metodo, headers: { Authorization: "Bearer " + cuenta.acceso, "Content-Type": "application/json" }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    const texto = await r.text(); let j = null; try { j = JSON.parse(texto); } catch (_) {}
    if (r.ok) return j;
    if (r.status === 401) cuenta.vence = 0;
    const dicho = (j && j.error && j.error.message) || texto.slice(0, 160), motivo = (j && j.error && j.error.reason) || "";
    const e = new Error(motivo === "PREMIUM_REQUIRED" ? "Esta cuenta no es Premium."
      : motivo === "NO_ACTIVE_DEVICE" || r.status === 404 ? "Abre Spotify en este computador y pon play una vez."
      : /not registered|user may not/i.test(dicho) ? "Esta cuenta no está autorizada: agrégala en User Management de la app de Spotify."
      : r.status === 429 ? "Spotify pide esperar un momento." : "Spotify respondió: " + (dicho || r.status));
    e.codigo = r.status; throw e;
  }
  async function equipo() {
    const l = ((await sp("GET", "/me/player/devices")) || {}).devices || [];
    const d = l.find(x => x.is_active) || l.find(x => x.type === "Computer") || l[0];
    if (!d) throw new Error("Abre Spotify en este computador (la aplicación o open.spotify.com).");
    return "device_id=" + encodeURIComponent(d.id);
  }

  /* ---------- encontrar la canción pedida ---------- */
  const simple = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[([].*?[)\]]/g, "").replace(/\s-\s.*$/, "").replace(/\b(feat|ft)\b.*$/, "").replace(/[^a-z0-9]/g, "");
  const artistas = s => String(s || "").split(/,|&| y | x | feat\.? | ft\.? /i).map(simple).filter(Boolean);
  const mismoArtista = (a, b) => artistas(a).some(x => artistas(b).some(y => x.includes(y) || y.includes(x)));
  const mismaCancion = (c, t, a) => simple(c.t) === simple(t) && mismoArtista(c.a, a);
  async function buscarUri(c) {
    const k = simple(c.t) + "|" + simple(c.a);
    if (halladas.has(k)) return halladas.get(k);
    const enLista = lista.find(x => mismaCancion(c, x.t, x.a));
    if (enLista) return { uri: "spotify:track:" + enLista.id, enLista: true };
    const r = await sp("GET", "/search?" + new URLSearchParams({ type: "track", limit: "10", q: String(c.t).replace(/[([].*?[)\]]/g, "") + " " + String(c.a || "").split(/,|&/)[0] }));
    const items = ((r && r.tracks && r.tracks.items) || []).filter(x => x && mismoArtista(c.a, x.artists.map(y => y.name).join(", ")));
    const buenos = items.filter(x => { const n = simple(x.name), t = simple(c.t); return n === t || n.startsWith(t) || t.startsWith(n); });
    const x = buenos.find(y => !!y.explicit === !!c.e) || buenos[0];
    const res = x ? { uri: x.uri, enLista: false } : null;
    if (res) halladas.set(k, res);
    return res;
  }

  /* ---------- poner una canción ahora ---------- */
  async function ponerUri(h) {
    const d = await equipo();
    if (h.enLista) {   // dentro de la playlist: al terminar, la playlist sigue sola
      try { await sp("PUT", "/me/player/play?" + d, { context_uri: "spotify:playlist:" + spId, offset: { uri: h.uri } }); return; } catch (e) { if (e.codigo === 401) throw e; }
    }
    await sp("PUT", "/me/player/play?" + d, { uris: [h.uri] });
  }
  async function marcarEnServidor(id, est) { try { await pedir({ accion: "djMarcar", id, estado: est }); } catch (_) { mostrarToast("Sin conexión: no se actualizó la lista.", true, null); } }
  /* c = tarjeta de petición o dedicatoria. Las peticiones quedan marcadas «sonando». */
  async function poner(c, esPeticion) {
    if (!cuenta) { irTab("lista"); mostrarToast("Primero conecta Spotify.", true, null); return; }
    try {
      const h = await buscarUri(c);
      if (!h) return mostrarToast("No encontré «" + titulo(c) + "» en Spotify.", true, null);
      await ponerUri(h);
      mostrarToast("▶ Sonando en Spotify: " + titulo(c), false, null);
      if (esPeticion) {
        actual = { id: c.id, uri: h.uri }; g("sp_actual_g30", actual);
        if (enviada && enviada.id === c.id) { enviada = null; g("sp_cola_g30", null); }
        await marcarEnServidor(c.id, "sonando");
      }
      setTimeout(mirar, 900);
    } catch (e) { mostrarToast(e.message, true, null); estado(e.message); }
  }
  window.spPoner = poner;

  /* ---------- seguir lo que suena y, en automático, mandar la siguiente ---------- */
  async function mirar() {
    clearTimeout(reloj);
    if (!cuenta || !dentro()) { reloj = setTimeout(mirar, 5000); return; }
    if (mirando) return;
    mirando = true;
    try {
      const r = await sp("GET", "/me/player");
      ahora = r && r.item ? r : null;
      if (ahora) await seguir(ahora);
      estado(ahora ? "" : "Spotify está detenido: pon play en la playlist o elige una canción abajo.");
    } catch (e) { estado(e.message); }
    mirando = false; pintar();
    reloj = setTimeout(mirar, 5000);
  }
  async function seguir(p) {
    const uri = (p.item.linked_from && p.item.linked_from.uri) || p.item.uri;
    const es = x => x && (x.uri === uri || x.uri === p.item.uri);
    if (es(enviada)) {                                             // empezó la petición que mandamos
      actual = { id: enviada.id, uri }; enviada = null; g("sp_actual_g30", actual); g("sp_cola_g30", null);
      await marcarEnServidor(actual.id, "sonando");
    } else if (actual && !es(actual)) {                            // terminó una petición
      const s = datos && datos.sonando;
      if (s && s.id === actual.id) await marcarEnServidor(actual.id, "sono");
      actual = null; g("sp_actual_g30", null);
    }
    if (enviada && uriAntes && uri !== uriAntes && ++enviada.cambios > 2) { enviada = null; g("sp_cola_g30", null); }   // se perdió de la cola
    uriAntes = uri;
    if (auto && !enviada && p.is_playing && p.item.duration_ms - p.progress_ms < AVISO) await mandarSiguiente(uri);
  }
  async function mandarSiguiente(uriSonando) {
    await pedir({ accion: "djLista" });                            // la lista más fresca (también con la ventana escondida)
    for (const c of (datos && datos.cola) || []) {                 // ya viene ordenada por votos
      if (omitidas.has(c.id) || (actual && actual.id === c.id)) continue;
      const h = await buscarUri(c);
      if (!h || h.uri === uriSonando) { omitidas.add(c.id); mostrarToast("No encontré «" + titulo(c) + "» en Spotify: ponla a mano.", true, null); continue; }
      await sp("POST", "/me/player/queue?uri=" + encodeURIComponent(h.uri) + "&" + (await equipo()));
      enviada = { id: c.id, uri: h.uri, t: titulo(c), cambios: 0 }; g("sp_cola_g30", enviada);
      return;
    }
  }

  /* ---------- pantalla ---------- */
  function pintar() {
    $("spConectar").classList.toggle("oculto", !!cuenta);
    $("spControles").classList.toggle("oculto", !cuenta);
    if (!cuenta) return;
    const i = ahora && ahora.item;
    $("spT").textContent = i ? i.name : "Nada sonando";
    $("spA").textContent = i ? i.artists.map(a => a.name).join(", ") : "";
    $("spPlay").textContent = ahora && ahora.is_playing ? "⏸ Pausa" : "▶ Play";
    const min = ms => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");
    $("spTiempo").textContent = i ? min(ahora.progress_ms) + " / " + min(i.duration_ms) + (ahora.device ? " · en " + ahora.device.name : "") : "";
    const sig = ((datos && datos.cola) || []).find(c => !omitidas.has(c.id));
    $("spSig").textContent = enviada ? "Ya en la cola de Spotify: " + enviada.t : sig ? "Siguiente pedida: " + titulo(sig) + (sig.a ? " — " + sig.a : "") : "No hay peticiones: sigue la playlist.";
  }
  const control = async (metodo, ruta) => { try { await sp(metodo, ruta + "?" + (await equipo())); setTimeout(mirar, 700); } catch (e) { mostrarToast(e.message, true, null); estado(e.message); } };
  $("spConectar").onclick = conectar;
  $("spSalir").onclick = () => desconectar("Spotify desconectado.");
  $("spPlay").onclick = () => control("PUT", ahora && ahora.is_playing ? "/me/player/pause" : "/me/player/play");
  $("spAnt").onclick = () => control("POST", "/me/player/previous");
  $("spProx").onclick = () => control("POST", "/me/player/next");
  $("spAuto").checked = auto;
  $("spAuto").onchange = e => { auto = e.target.checked; g("sp_auto_g30", auto); mirar(); };

  /* ---------- canciones de la playlist ---------- */
  function pintarLista() {
    const q = simple($("spBuscar").value), c = $("spLista");
    c.textContent = "";
    lista.filter(x => !q || (simple(x.t) + simple(x.a)).includes(q)).forEach(x => {
      const d = el("div", "vid"); d.append(el("b", "", x.t + " — " + x.a), boton("▶", "bv", () => poner({ t: x.t, a: x.a }, false))); c.append(d);
    });
  }
  $("spBuscar").oninput = pintarLista;
  fetch("musica.json", { cache: "no-store" }).then(r => r.json()).then(j => {
    if (j && /^[A-Za-z0-9]{10,30}$/.test(j.id || "")) spId = j.id;
    lista = (j && j.canciones) || []; $("spAbrir").href = "https://open.spotify.com/playlist/" + spId; pintarLista();
  }).catch(() => estado("No se pudo cargar la playlist."));

  /* ---------- al volver desde Spotify ---------- */
  (async () => {
    const q = new URLSearchParams(location.search), codigo = q.get("code"), falla = q.get("error");
    if (codigo || falla) {
      history.replaceState(null, "", location.pathname);
      const bien = q.get("state") === sessionStorage.getItem("sp_marca"), v = sessionStorage.getItem("sp_codigo");
      sessionStorage.removeItem("sp_marca"); sessionStorage.removeItem("sp_codigo");
      irTab("lista");
      if (falla || !bien || !v) estado("No se conectó Spotify. Inténtalo otra vez.");
      else try { await pedirToken({ grant_type: "authorization_code", code: codigo, redirect_uri: VOLVER, code_verifier: v }); mostrarToast("Spotify conectado ✓", false, null); }
      catch (e) { estado("No se conectó Spotify: " + e.message); }
    }
    pintar(); mirar();
  })();
})();
