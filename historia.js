/* La noche contada como una historia, a pantalla completa: capítulos por hora, primero la cara y después la foto entera.
 * La usan el portal de apoderados y el panel de alumnos (modo teléfono) y album.html (modo pantalla, para un televisor o proyector).
 * Las fotos llegan del servidor solo a quien puede verlas; aquí no hay direcciones públicas. La música es una melodía propia. */
(function () {
  "use strict";
  const CAPITULOS = [[0, "La llegada", "La última foto antes de soltar la mano."], [1215, "Se abre la fiesta", "Y entonces… se abrió la puerta."], [1260, "Entre amigos", "Amigos que ya son hermanos."],
    [1305, "La pista y las luces", "Esta noche era de ustedes."], [1365, "La foto de todos", "Una generación completa."], [1390, "La hora loca", "Recuerdos inolvidables."]];   // minutos desde las 00:00
  const enChile = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const hora = f => f.sub === undefined ? enChile.format(new Date(f.ms)) : "";
  const capituloDe = f => { const h = hora(f); if (!h) return -1; const [a, b] = h.split(":").map(Number), m = a * 60 + b + (a < 12 ? 1440 : 0); let k = 0; CAPITULOS.forEach((c, i) => { if (m >= c[0]) k = i; }); return k; };
  const nombreCapitulo = f => { const k = capituloDe(f); return k < 0 ? "La noche" : CAPITULOS[k][1]; };

  const css = `
  .hx{position:fixed;inset:0;z-index:60;background:#05060f;color:#fff;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation;font-family:Inter,system-ui,sans-serif}
  .hx *{box-sizing:border-box}
  .hx [hidden]{display:none!important}
  .hx-escena,.hx-lamina,.hx-polvo{position:absolute;inset:0}
  .hx-lamina{overflow:hidden;opacity:0;transition:opacity .55s ease}
  .hx-lamina.ve{opacity:1}
  .hx-fondo{position:absolute;inset:-8%;background-size:cover;background-position:center;filter:blur(26px) brightness(.42) saturate(1.2)}
  .hx-foto{position:absolute;transform-origin:0 0;will-change:transform;border-radius:2px;box-shadow:0 1.2rem 4rem rgba(0,0,0,.55)}
  .hx-foto.previa{filter:blur(9px)}
  .hx-polvo{pointer-events:none;mix-blend-mode:screen}
  .hx-sombra{position:absolute;left:0;right:0;pointer-events:none}
  .hx-sombra.a{top:0;height:9rem;background:linear-gradient(rgba(3,4,14,.75),transparent)}
  .hx-sombra.b{bottom:0;height:13rem;background:linear-gradient(transparent,rgba(3,4,14,.82))}
  .hx-barras{position:absolute;left:.7rem;right:.7rem;top:calc(env(safe-area-inset-top) + .6rem);display:flex;gap:3px;z-index:4}
  .hx-barras i{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.28);overflow:hidden}
  .hx-barras i.cap{margin-left:5px}
  .hx-barras b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd36b,#fff3cf)}
  .hx-cab{position:absolute;left:1rem;right:.7rem;top:calc(env(safe-area-inset-top) + 1.1rem);display:flex;align-items:center;gap:.4rem;z-index:5}
  .hx-cab p{margin:0 auto 0 0;font-size:.86rem;font-weight:700;text-shadow:0 1px 6px #000;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .hx-cab button,.hx-mas{flex:none;width:2.75rem;height:2.75rem;border-radius:50%;border:0;background:rgba(10,12,30,.45);color:#fff;font-size:1.05rem;cursor:pointer;display:grid;place-items:center}
  .hx-cab svg,.hx-mas svg{width:1.25rem;height:1.25rem;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .hx-zona{position:absolute;top:5rem;bottom:7rem;border:0;background:none;padding:0;z-index:3;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .hx-zona.ant{left:0;width:32%}.hx-zona.sig{right:0;width:68%}
  .hx-pie{position:absolute;left:1.2rem;right:1.2rem;bottom:calc(env(safe-area-inset-bottom) + 1.1rem);display:flex;align-items:end;justify-content:space-between;gap:1rem;z-index:5;pointer-events:none}
  .hx-pie div{text-shadow:0 1px 8px #000}
  .hx-pie strong{display:block;font:italic 600 1.55rem/1.1 "Cormorant Garamond",Georgia,serif;color:#ffe9bd}
  .hx-pie small{font-size:.82rem;color:#d9e0f2}
  .hx-mas{pointer-events:auto;width:auto;padding:0 1.05rem;border-radius:99px;font:700 .86rem Inter,system-ui,sans-serif}
  .hx-centro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4.5rem 1.4rem 2rem;gap:.55rem}
  .hx-centro h2{margin:0;font:italic 600 clamp(2.3rem,10vw,4.4rem)/1.04 "Cormorant Garamond",Georgia,serif;letter-spacing:0;color:#ffe7b8;background:linear-gradient(#fff6dd,#ffd587 55%,#e39a2c);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;padding:0 .08em .12em;text-wrap:balance}
  .hx-centro p{margin:0;color:#d9e0f2;font-size:1rem;line-height:1.5;max-width:30rem;text-wrap:balance}
  .hx-centro .frase{font:italic 500 1.35rem/1.35 "Cormorant Garamond",Georgia,serif;color:#fff}
  .hx-centro .hora{font-weight:700;letter-spacing:.06em;color:#ffd36b;font-size:.95rem}
  .hx-puerta{position:relative;width:min(58vw,31vh);aspect-ratio:620/878;margin-bottom:.6rem;will-change:transform,opacity}
  .hx-puerta>span{position:absolute;left:13.4%;top:17.3%;width:72.4%;height:72.9%;background:radial-gradient(circle at 50% 45%,#fff7e0,#ffd98f 45%,#a8691d);background-size:cover;background-position:center;border-radius:4%;box-shadow:0 0 4rem 1rem rgba(255,206,120,.45)}
  .hx-puerta img{position:absolute;inset:0;width:100%;height:100%}
  .hx-botones{display:flex;flex-direction:column;gap:.6rem;width:min(100%,21rem);margin-top:.9rem;position:relative;z-index:6}
  .hx-botones button{font:800 1rem Inter,system-ui,sans-serif;border-radius:99px;padding:.95rem 1.2rem;cursor:pointer;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3)}
  .hx-botones button.oro{background:linear-gradient(110deg,#f5a623,#ffd36b);color:#1a1204;border-color:transparent}
  .hx-botones button:disabled{opacity:.6}
  .hx-flash{position:absolute;inset:0;background:#fff6df;opacity:0;pointer-events:none;z-index:7}
  .hx-gira{position:absolute;left:50%;top:50%;width:2.6rem;height:2.6rem;margin:-1.3rem;border-radius:50%;border:4px solid rgba(255,255,255,.2);border-top-color:#ffd36b;animation:hx-giro .9s linear infinite;z-index:2}
  @keyframes hx-giro{to{transform:rotate(360deg)}}
  .hx :is(button):focus-visible{outline:3px solid #19d3e6;outline-offset:2px}
  .hx.pantalla{cursor:none}.hx.pantalla.mueve{cursor:auto}
  .hx.pantalla .hx-cab{opacity:0;transition:opacity .3s}.hx.pantalla.mueve .hx-cab{opacity:1}
  .hx.pantalla .hx-barras{display:none}
  .hx.pantalla .hx-pie{left:3vw;right:3vw;bottom:3vh}
  .hx.pantalla .hx-pie strong{font-size:3.4vh}.hx.pantalla .hx-pie small{font-size:1.8vh}
  .hx.pantalla .hx-centro h2{font-size:12vh}.hx.pantalla .hx-centro .frase{font-size:4.2vh}.hx.pantalla .hx-centro .hora{font-size:2.4vh}
  .hx.pantalla .hx-centro p{font-size:2.4vh;max-width:60vw}.hx.pantalla .hx-puerta{width:32vh}
  .hx-entrada{position:relative;display:grid;grid-template-columns:auto 1fr;gap:1.1rem;align-items:center;width:100%;text-align:left;font:inherit;color:#fff;cursor:pointer;border:1px solid rgba(255,211,107,.45);border-radius:1.3rem;padding:1rem 1.1rem;margin-top:1rem;background:radial-gradient(120% 140% at 12% 50%,rgba(255,198,96,.28),rgba(138,77,255,.16) 55%,rgba(7,10,28,.2))}
  .hx-entrada .hx-puerta{width:5.4rem;margin:0}
  .hx-entrada .hx-puerta>span{box-shadow:0 0 1.4rem .2rem rgba(255,206,120,.45)}
  .hx-entrada strong{display:block;font:italic 600 1.75rem/1.05 "Cormorant Garamond",Georgia,serif;color:#ffe7b8}
  .hx-entrada small{display:block;margin:.35rem 0 .7rem;color:#d9e0f2;font-size:.88rem;line-height:1.4}
  .hx-entrada em{display:inline-flex;align-items:center;gap:.45rem;font-style:normal;font-weight:800;font-size:.92rem;border-radius:99px;padding:.55rem 1rem;background:linear-gradient(110deg,#f5a623,#ffd36b);color:#1a1204}
  .hx-entrada:focus-visible{outline:3px solid #19d3e6;outline-offset:3px}
  @media (prefers-reduced-motion:reduce){.hx-lamina{transition-duration:.01s}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);
  const letra = document.createElement("link"); letra.rel = "stylesheet"; letra.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap"; document.head.append(letra);

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ICONO = { pausa: '<path d="M8 5v14M16 5v14"/>', seguir: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', son: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6"/>', mudo: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>' };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO[n]}</svg>`;
  const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const suave = "cubic-bezier(.45,.05,.2,1)";

  /** De una ráfaga se queda con una, y si aún son muchas las reparte por toda la noche: una historia se ve, un listado se revisa. */
  function elegir(fotos, tope = 24) {
    const l = [];
    fotos.forEach(f => { const u = l[l.length - 1]; if (u && f.sub === undefined && f.ms - u[u.length - 1].ms < 7000) u.push(f); else l.push([f]); });
    let r = fotos.length > tope ? l.map(g => g[g.length >> 1]) : fotos.slice();
    if (r.length > tope) { const n = r.length; r = Array.from({ length: tope }, (_, i) => r[Math.round(i * (n - 1) / (tope - 1))]); }
    return r;
  }

  /* ---------- Música: cajita de música y colchón suave, compuestos para esta historia ---------- */
  function musica() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return { iniciar() {}, mudo() {}, parar() {} };
    const c = new C(), sal = c.createGain(), eco = c.createDelay(1), vuelta = c.createGain(), lp = c.createBiquadFilter(); let id = 0, vivo = false, sig = 0, n = 0;
    sal.gain.value = 0; lp.type = "lowpass"; lp.frequency.value = 2600; eco.delayTime.value = .42; vuelta.gain.value = .34; sal.connect(c.destination); sal.connect(eco); eco.connect(lp); lp.connect(vuelta); vuelta.connect(eco); lp.connect(c.destination);
    const hz = s => 440 * Math.pow(2, s / 12), P = .667, MEL = [[-3, 4, 9, 7], [4, 0, -1, 4], [11, 9, 7, 4], [16, 12, 9, 7], [4, 7, 9, 12], [11, 9, 4, 2], [0, 4, 9, 11], [7, 4, 0, -3]], ACO = [[-27, -15, -8, -3], [-31, -19, -12, -8], [-24, -12, -8, -5], [-29, -17, -10, -5]];
    const nota = (s, t, v) => { [[1, v, 2.4], [2, v * .3, 1.1], [5.4, v * .1, .35]].forEach(([k, g, d]) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = hz(s) * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(sal); o.start(t); o.stop(t + d + .05); }); };
    const colchon = (l, t) => l.forEach(s => { const o = c.createOscillator(), a = c.createGain(); o.type = "triangle"; o.frequency.value = hz(s); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.05, t + 1.6); a.gain.linearRampToValueAtTime(0, t + P * 8 + 1.2); o.connect(a); a.connect(sal); o.start(t); o.stop(t + P * 8 + 1.3); });
    const compas = () => { while (vivo && sig < c.currentTime + 1.2) { const m = MEL[n % 8]; m.forEach((s, i) => { if (i % 2 === 0 || n % 3) nota(s, sig + i * P, .13 + (i ? 0 : .04)); }); if (n % 2 === 0) colchon(ACO[(n / 2) % 4], sig); sig += P * 4; n++; } };
    return { iniciar() { c.resume(); if (vivo) return; vivo = true; sig = c.currentTime + .15; compas(); id = setInterval(compas, 400); sal.gain.setTargetAtTime(.5, c.currentTime, .8); },
      mudo(si) { sal.gain.setTargetAtTime(si ? 0 : .5, c.currentTime, .15); }, parar() { vivo = false; clearInterval(id); sal.gain.setTargetAtTime(0, c.currentTime, .25); setTimeout(() => c.close().catch(() => {}), 1400); } };
  }

  /* ---------- Las canciones de la noche: lento (la llegada), fiesta (el baile) y final (la foto de todos y el cierre) ----------
   * Llegan del servidor, privadas. Mientras cargan, o si no se puede, suena la cajita de música. */
  const bajadas = {};   // nombre → promesa de los bytes; se bajan una sola vez por visita
  const pedirCancion = (traer, n) => bajadas[n] || (bajadas[n] = Promise.resolve().then(() => traer(n)).catch(e => { delete bajadas[n]; throw e; }));
  function canciones(traer) {
    const C = window.AudioContext || window.webkitAudioContext, caja = { iniciar() {}, mudo() {}, parar() {}, escena() {} };
    if (!C || !traer) return Object.assign(caja, musica(), { escena() {} });
    const pedir = n => pedirCancion(traer, n);
    pedir("lento").catch(() => {});
    let c = null, sal = null, quiere = "lento", suena = null, callado = false, respaldo = null, fin = false, reloj = 0; const bufs = {};
    const cargar = n => bufs[n] || (bufs[n] = pedir(n).then(b => new Promise((si, no) => { const p = c.decodeAudioData(b.slice(0), si, no); if (p && p.catch) p.catch(no); })).catch(e => { delete bufs[n]; throw e; }));
    function tocar(n, buf, funde) {
      if (suena) { const v = suena; v.g.gain.cancelScheduledValues(c.currentTime); v.g.gain.setTargetAtTime(0, c.currentTime, funde / 3); v.s.stop(c.currentTime + funde * 2); }
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.connect(g); g.connect(sal); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, funde / 3); s.start();
      const yo = suena = { n, s, g }; clearTimeout(reloj); reloj = setTimeout(() => { if (!fin && suena === yo) tocar(n, buf, 2.4); }, Math.max(1000, (buf.duration - 2.6) * 1000));
    }
    function poner() {
      const n = quiere; if (!c || fin || (suena && suena.n === n)) return;
      const cajita = () => { if (!suena && !respaldo && !fin) { respaldo = musica(); respaldo.iniciar(); if (callado) respaldo.mudo(true); } };
      setTimeout(cajita, 900);   // nunca en silencio: si la canción tarda, suena la melodía y después se funde
      cargar(n).then(b => { if (fin || quiere !== n || (suena && suena.n === n)) return; if (respaldo) { respaldo.parar(); respaldo = null; } tocar(n, b, suena ? 1.8 : .5); }).catch(cajita);
    }
    return { iniciar() { if (c) return c.resume(); try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {} c = new C(); c.resume(); sal = c.createGain(); sal.gain.value = callado ? 0 : .85; sal.connect(c.destination); poner(); setTimeout(() => { if (!fin) ["fiesta", "final"].reduce((p, n) => p.then(() => pedir(n)).catch(() => {}), Promise.resolve()); }, 2500); },
      escena(n) { if (n === quiere) return; quiere = n; poner(); },
      mudo(si) { callado = si; if (sal) sal.gain.setTargetAtTime(si ? 0 : .85, c.currentTime, .15); if (respaldo) respaldo.mudo(si); },
      pausa(si) { if (c) si ? c.suspend() : c.resume(); },
      parar() { fin = true; clearTimeout(reloj); if (respaldo) respaldo.parar(); if (c) { sal.gain.setTargetAtTime(0, c.currentTime, .25); setTimeout(() => c.close().catch(() => {}), 1400); } }, get suena() { return suena ? suena.n : respaldo ? "melodía" : null; } };
  }

  /* op: { musica(nombre) → ArrayBuffer, titulo, bajada, fotos, minis(ids) → {id: dataURL}, ver(foto) → dataURL, pantalla, segundos, detalle(foto, seguir), final: [{ texto, clase, hacer(cerrar, boton) }], cierre: { titulo, texto }, alCerrar } */
  function abrir(op) {
    const P = !!op.pantalla, seg = op.segundos || (P ? 7 : 5), fotos = op.fotos, minis = new Map(), grandes = new Map(), caja = document.createElement("div");
    caja.className = "hx" + (P ? " pantalla" : ""); caja.setAttribute("role", "dialog"); caja.setAttribute("aria-modal", "true"); caja.setAttribute("aria-label", op.titulo); caja.tabIndex = -1;
    caja.innerHTML = `<div class="hx-escena"></div><canvas class="hx-polvo"></canvas><div class="hx-sombra a"></div><div class="hx-sombra b"></div><div class="hx-barras" aria-hidden="true"></div>
      <div class="hx-cab"><p>${esc(op.titulo)}</p><button type="button" data-b="son" aria-label="Quitar la música">${svg("son")}</button><button type="button" data-b="pausa" aria-label="Pausar">${svg("pausa")}</button><button type="button" data-b="x" aria-label="Cerrar">${svg("x")}</button></div>
      <button type="button" class="hx-zona ant" aria-label="Anterior"></button><button type="button" class="hx-zona sig" aria-label="Siguiente"></button>
      <div class="hx-pie" hidden><div aria-live="polite"><strong></strong><small></small></div><button type="button" class="hx-mas" hidden>Ver opciones</button></div><div class="hx-flash"></div>`;
    const q = s => caja.querySelector(s), escena = q(".hx-escena"), barras = q(".hx-barras"), pie = q(".hx-pie"), foco = document.activeElement, antes = document.body.style.overflow;

    // láminas: portada, capítulos, fotos (en pantalla grande, las verticales van de a dos) y cierre
    const L = [{ t: "portada" }]; let cap = null;
    for (let i = 0; i < fotos.length; i++) {
      const f = fotos[i], k = capituloDe(f);
      if (k !== cap && k >= 0) { cap = k; L.push({ t: "capitulo", k, f }); }
      const s = fotos[i + 1];
      if (P && f.h > f.w && s && s.h > s.w && capituloDe(s) === k) { L.push({ t: "foto", l: [f, s] }); i++; } else L.push({ t: "foto", l: [f] });
    }
    L.push({ t: "final" });
    L.forEach(x => { const i = document.createElement("i"); if (x.t === "capitulo") i.className = "cap"; i.innerHTML = "<b></b>"; if (x.t === "portada" || x.t === "final") i.hidden = true; barras.append(i); });
    const tiempo = { portada: Infinity, capitulo: P ? 3.6 : 2.6, foto: seg, final: P ? 9 : Infinity };

    const son = canciones(op.musica); let en = -1, va = 0, pausado = false, retenido = false, listo = false, anims = [], cerrado = false, conSonido = true, ultimo = 0, vigilia = null, reloj = 0;
    const pedirMinis = async l => { const faltan = l.filter(f => f && !minis.has(f.id)).map(f => f.id).slice(0, 12); if (!faltan.length) return; faltan.forEach(id => minis.set(id, "")); try { const r = await op.minis(faltan) || {}; Object.keys(r).forEach(id => minis.set(id, r[id])); } catch (_) { faltan.forEach(id => minis.delete(id)); } };
    const grande = f => { if (!grandes.has(f.id)) { const p = Promise.resolve().then(() => op.ver(f)).then(src => { if (!src) throw 0; const im = new Image(); im.src = src; return im.decode ? im.decode().then(() => im, () => im) : im; }); p.catch(() => grandes.delete(f.id)); grandes.set(f.id, p); } return grandes.get(f.id); };
    const adelantar = i => { const l = L.slice(i, i + 6).flatMap(x => x.l || []); pedirMinis(l); l.slice(0, P ? 5 : 3).reduce((p, f) => p.then(() => grande(f)).catch(() => {}), Promise.resolve()); L.slice(0, Math.max(0, i - 4)).forEach(x => (x.l || []).forEach(f => { if (!l.includes(f)) grandes.delete(f.id); })); };

    /** Primero la cara, llenando la pantalla; después la cámara se aleja y muestra la foto entera. */
    function encuadrar(im, f, x0, ancho, alto) {
      const e = Math.min(ancho / f.w, alto / f.h), w = f.w * e, h = f.h * e, cx = x0 + (ancho - w) / 2, cy = (alto - h) / 2; im.style.width = w + "px"; im.style.height = h + "px";
      const T = (s, x, y) => `translate(${x}px,${y}px) scale(${s})`, fin = T(1, cx, cy);
      im.style.transform = fin;
      if (quieto()) return;
      const cubre = Math.max(ancho / w, alto / h), dur = seg * 1000 + 700, cara = (f.x || f.y) && !P;
      if (cara) {
        const s = Math.min(Math.max(cubre, 1.28), 4.2), fijar = (c, t, tam) => t * s >= tam ? Math.min(0, Math.max(tam - t * s, c)) : (tam - t * s) / 2, x = fijar(ancho / 2 - f.x * w * s, w, ancho), y = fijar(alto * .44 - f.y * h * s, h, alto), s2 = s * .965;
        anims.push(im.animate([{ transform: T(s, x, y), easing: "linear" }, { transform: T(s2, x + (s - s2) * f.x * w, y + (s - s2) * f.y * h), offset: .34, easing: suave }, { transform: T(1.015, cx - w * .0075, cy - h * .0075), offset: .72, easing: "linear" }, { transform: fin }], { duration: dur, fill: "both" }));
      } else { const s = P ? 1.07 : 1.1, px = f.x || .5, py = f.y || .42; anims.push(im.animate([{ transform: T(1, cx, cy) }, { transform: T(s, cx - (s - 1) * w * px, cy - (s - 1) * h * py) }], { duration: dur, easing: "linear", fill: "both" })); }
    }
    function pintarFoto(caja2, x, turno) {
      const W = caja.clientWidth, H = caja.clientHeight, n = x.l.length, hueco = n > 1 ? W * .02 : 0, ancho = (W * (n > 1 ? .86 : 1) - hueco * (n - 1)) / n, izq = n > 1 ? W * .07 : 0, alto = n > 1 ? H * .9 : H;
      const f0 = x.l[0], m0 = minis.get(f0.id), fondo = document.createElement("div"); fondo.className = "hx-fondo"; if (m0) fondo.style.backgroundImage = `url(${m0})`; caja2.append(fondo);
      const gira = document.createElement("div"); gira.className = "hx-gira"; caja2.append(gira);
      const previas = x.l.map((f, i) => { const m = minis.get(f.id); if (!m) return null; const im = new Image(); im.src = m; im.alt = ""; im.className = "hx-foto previa"; const e = Math.min(ancho / f.w, alto / f.h), w = f.w * e, h = f.h * e; im.style.cssText = `width:${w}px;height:${h}px;transform:translate(${izq + i * (ancho + hueco) + (ancho - w) / 2}px,${(H - h) / 2}px)`; caja2.append(im); return im; });
      return Promise.all(x.l.map(f => grande(f).catch(() => null))).then(l => {
        if (turno !== en || cerrado) return;
        gira.remove(); previas.forEach(p => p && p.remove());
        if (!m0 && l[0]) fondo.style.backgroundImage = `url(${l[0].src})`;
        l.forEach((im, i) => { if (!im) return; im = im.cloneNode(); im.alt = x.t === "foto" ? "Foto de las " + hora(x.l[i]) : ""; im.className = "hx-foto"; caja2.append(im); if (n > 1) { const aj = Object.assign({}, x.l[i]); encuadrar(im, aj, izq + i * (ancho + hueco), ancho, H); } else encuadrar(im, x.l[i], 0, W, H); });
        if (!l.some(Boolean)) va = seg - 1.2;   // no llegó: pasa pronto a la siguiente
      });
    }
    const puerta = src => `<div class="hx-puerta"><span${src ? ` style="background-image:url(${src})"` : ""}></span><img src="marco-g30.webp" alt=""></div>`;

    function ir(i) {
      if (cerrado) return;
      if (i >= L.length) { if (!P) return; i = 1; }
      i = Math.max(0, i); en = i; va = 0; listo = false; const x = L[i], turno = i;
      anims.forEach(a => a.cancel()); anims = [];
      const v = document.createElement("div"); v.className = "hx-lamina"; const viejas = [...escena.children]; escena.append(v); setTimeout(() => viejas.forEach(n => n.remove()), 620);
      barras.querySelectorAll("b").forEach((b, k) => { b.style.width = k < i ? "100%" : "0"; });
      { const k = x.t === "final" ? 4 : x.t === "capitulo" ? x.k : x.t === "foto" ? Math.max(0, capituloDe(x.l[0])) : 0; son.escena(k === 0 ? "lento" : k === 4 ? "final" : "fiesta"); }
      pie.hidden = x.t !== "foto"; q(".hx-mas").hidden = !op.detalle || x.t !== "foto"; barras.style.visibility = x.t === "portada" || x.t === "final" ? "hidden" : ""; caja.querySelectorAll(".hx-zona").forEach(z => { z.hidden = x.t === "portada" || x.t === "final"; });
      q('[data-b="pausa"]').hidden = x.t === "portada" || x.t === "final";
      if (x.t === "portada") {
        v.innerHTML = `<div class="hx-centro">${puerta("")}<h2>${esc(op.titulo)}</h2><p>${esc(op.bajada || "")}</p><div class="hx-botones"><button type="button" class="oro">${P ? "Empezar con música" : "Ver con música"}</button><button type="button">${P ? "Empezar en silencio" : "Ver en silencio"}</button></div></div>`;
        const f = op.portada || fotos.find(z => z.h > z.w) || fotos[0], hueco = v.querySelector(".hx-puerta>span"), poner = s => { if (s) { hueco.style.backgroundImage = `url(${s})`; const llegada = capituloDe(f) === 0 && f.h > f.w; hueco.style.backgroundSize = llegada ? "172%" : "cover"; hueco.style.backgroundPosition = f.x || f.y ? `${f.x * 100}% ${Math.min(100, f.y * 100 + (llegada ? 6 : 0))}%` : llegada ? "50% 46%" : ""; } };
        if (f) pedirMinis([f].concat(fotos.slice(0, 8))).then(() => poner(minis.get(f.id)));
        const [a, b] = v.querySelectorAll("button"); a.onclick = () => entrar(v, true); b.onclick = () => entrar(v, false); setTimeout(() => a.focus({ preventScroll: true }), 60);
        listo = true; adelantar(1);
      } else if (x.t === "capitulo") {
        v.innerHTML = `<div class="hx-fondo"></div><div class="hx-centro"><p class="hora">${esc(hora(x.f))}</p><h2>${esc(CAPITULOS[x.k][1])}</h2><p class="frase">${esc(CAPITULOS[x.k][2])}</p></div>`;
        const m = minis.get(x.f.id); if (m) v.firstChild.style.backgroundImage = `url(${m})`;
        if (!quieto()) anims.push(v.querySelector(".hx-centro").animate([{ transform: "scale(.94)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: .22 }, { transform: "scale(1.03)", opacity: 1 }], { duration: tiempo.capitulo * 1000 + 600, easing: "ease-out", fill: "both" }));
        listo = true;
      } else if (x.t === "foto") {
        const f = x.l[0]; q(".hx-pie strong").textContent = nombreCapitulo(f); q(".hx-pie small").textContent = hora(f) || "16 de diciembre";
        pintarFoto(v, x, turno).then(() => { if (turno === en) listo = true; });
      } else {
        const z = op.cierre || {};
        v.innerHTML = `<div class="hx-centro">${puerta("")}<h2>${esc(z.titulo || "Y esta fue su noche.")}</h2><p class="frase">${esc(z.texto || "Nunca dejen de soñar ni de brillar. ¡El futuro les pertenece!")}</p><div class="hx-botones"></div></div>`;
        const bs = v.querySelector(".hx-botones"); if (!P) (op.final || []).concat({ texto: "Verla de nuevo", hacer: () => ir(1) }, { texto: "Cerrar", hacer: c => c() }).forEach(b => { const n = document.createElement("button"); n.type = "button"; n.textContent = b.texto; n.className = b.clase || ""; n.onclick = () => b.hacer(cerrar, n); bs.append(n); });
        listo = true;
      }
      requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add("ve")));
      if (x.t !== "portada") adelantar(i);
    }
    /** La cámara cruza la puerta: el marco crece hasta llenar la pantalla y empieza la noche. */
    function entrar(v, musicaSi) {
      conSonido = musicaSi; if (musicaSi) son.iniciar(); pintarSon();
      if (P && caja.requestFullscreen) caja.requestFullscreen().catch(() => {});
      try { navigator.wakeLock && navigator.wakeLock.request("screen").then(w => { vigilia = w; if (cerrado) w.release(); }, () => {}); } catch (_) {}
      if (quieto()) return ir(1);
      v.querySelectorAll("h2,p,.hx-botones").forEach(n => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }));
      v.querySelector(".hx-puerta").animate([{ transform: "scale(1)" }, { transform: "scale(7.5)" }], { duration: 1050, easing: "cubic-bezier(.7,0,.9,.5)", fill: "forwards" });
      q(".hx-flash").animate([{ opacity: 0 }, { opacity: 1, offset: .52 }, { opacity: 0 }], { duration: 1900, easing: "ease-in-out" });
      setTimeout(() => ir(1), 990);
    }
    const pintarSon = () => { const b = q('[data-b="son"]'); b.innerHTML = svg(conSonido ? "son" : "mudo"); b.setAttribute("aria-label", conSonido ? "Quitar la música" : "Poner música"); };
    const pausar = si => { pausado = si; const b = q('[data-b="pausa"]'); b.innerHTML = svg(si ? "seguir" : "pausa"); b.setAttribute("aria-label", si ? "Seguir" : "Pausar"); };

    /* polvo dorado: pocas partículas, muy suaves */
    const lienzo = q("canvas"), cx = lienzo.getContext("2d"), motas = Array.from({ length: P ? 46 : 26 }, () => [Math.random(), Math.random(), .4 + Math.random(), Math.random() * 6.3]);
    const medir = () => { lienzo.width = caja.clientWidth; lienzo.height = caja.clientHeight; };
    function cuadro(t) {
      if (cerrado) return;
      const dt = Math.min(.1, (t - ultimo) / 1000 || 0); ultimo = t; const quietud = pausado || retenido || document.hidden, x = L[en];
      if (x && listo && !quietud) { va += dt; const d = tiempo[x.t], b = barras.children[en] && barras.children[en].firstChild; if (isFinite(d)) { if (b) b.style.width = Math.min(100, va / d * 100) + "%"; if (va >= d) ir(en + 1); } }
      anims.forEach(a => { if (quietud ? a.playState === "running" : a.playState === "paused") quietud ? a.pause() : a.play(); });
      if (!quieto()) { cx.clearRect(0, 0, lienzo.width, lienzo.height); motas.forEach(m => { m[1] -= dt * .018 * m[2]; if (m[1] < -.02) { m[1] = 1.02; m[0] = Math.random(); } const a = .16 + .26 * Math.abs(Math.sin(t / 1300 + m[3])); cx.fillStyle = `rgba(255,205,120,${a})`; cx.beginPath(); cx.arc((m[0] + .01 * Math.sin(t / 2600 + m[3])) * lienzo.width, m[1] * lienzo.height, m[2] * (P ? 2 : 1.25), 0, 6.3); cx.fill(); }); }
      reloj = requestAnimationFrame(cuadro);
    }

    function cerrar() {
      if (cerrado) return; cerrado = true; cancelAnimationFrame(reloj); removeEventListener("keydown", tecla); removeEventListener("resize", ajustar); document.body.style.overflow = antes; son.parar(); if (vigilia) vigilia.release().catch(() => {});
      if (document.fullscreenElement === caja) document.exitFullscreen().catch(() => {}); caja.remove(); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); if (op.alCerrar) op.alCerrar();
    }
    const tecla = e => { if (document.querySelector(".gx-visor")) return; const k = e.key; if (k === "Escape") return cerrar(); if (k === "Tab") { const l = [...caja.querySelectorAll("button")].filter(b => b.offsetParent && !b.disabled); const i = l.indexOf(document.activeElement); e.preventDefault(); return l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); }
      if (L[en].t === "portada") return; if (k === "ArrowRight") ir(en + 1); else if (k === "ArrowLeft") ir(Math.max(1, en - 1)); else if (k === " " && !/BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); pausar(!pausado); } };
    let tAjuste; const ajustar = () => { medir(); clearTimeout(tAjuste); tAjuste = setTimeout(() => { if (L[en] && L[en].t === "foto") ir(en); }, 220); };
    q('[data-b="x"]').onclick = cerrar; q('[data-b="pausa"]').onclick = () => pausar(!pausado); q('[data-b="son"]').onclick = () => { conSonido = !conSonido; son.mudo(!conSonido); if (conSonido) son.iniciar(); pintarSon(); };
    // tocar pasa; mantener apretado detiene la foto
    [[".hx-zona.ant", -1], [".hx-zona.sig", 1]].forEach(([s, d]) => { const z = q(s); let t0 = 0, y0 = 0, x0 = 0; z.onpointerdown = e => { t0 = performance.now(); x0 = e.clientX; y0 = e.clientY; retenido = true; }; z.onpointercancel = z.onpointerleave = () => { retenido = false; };
      z.onpointerup = e => { retenido = false; const dx = e.clientX - x0, dy = e.clientY - y0; if (dy > 90 && Math.abs(dx) < 80) return cerrar(); if (Math.abs(dx) > 45) return ir(Math.max(1, en + (dx < 0 ? 1 : -1))); if (performance.now() - t0 < 380) ir(Math.max(1, en + d)); }; z.onclick = e => { if (e.detail === 0) ir(Math.max(1, en + d)); }; z.oncontextmenu = e => e.preventDefault(); });
    q(".hx-mas").onclick = () => { pausar(true); op.detalle(L[en].l[0], () => pausar(false)); };
    if (P) { let tm; caja.onpointermove = () => { caja.classList.add("mueve"); clearTimeout(tm); tm = setTimeout(() => caja.classList.remove("mueve"), 2200); }; }
    addEventListener("keydown", tecla); addEventListener("resize", ajustar); document.body.style.overflow = "hidden"; document.body.append(caja); medir(); caja.focus({ preventScroll: true }); pintarSon(); ir(0); reloj = requestAnimationFrame(cuadro);
    return { cerrar, ir, get cancion() { return son.suena; }, get en() { return en; }, laminas: L };
  }
  /** Tarjeta para entrar: el marco de la fiesta con la foto adentro. */
  const entrada = (titulo, texto, boton, src, conMarco) => `<span class="hx-puerta"><span${src ? ` style="background-image:url(${src})${conMarco ? ";background-size:172%;background-position:50% 46%" : ""}"` : ""}></span><img src="marco-g30.webp" alt=""></span><span><strong>${esc(titulo)}</strong><small>${esc(texto)}</small><em>${esc(boton)}</em></span>`;
  window.HistoriaG30 = { precargar: traer => pedirCancion(traer, "lento").catch(() => {}), abrir, elegir, nombreCapitulo, capituloDe, CAPITULOS, entrada, hora };
})();
