/* Todas las fotos de la fiesta. La usan el portal de apoderados y el panel de alumnos.
 *  · Primero, con estrella, las fotos donde sale el alumno; después el resto, por grupos y sin repetir.
 *  · El apoderado decide qué ve su hijo o hija: todas, por grupo o una a una. El servidor hace cumplir esa decisión.
 *  · Se descargan todas, por grupo, elegidas o una a una.
 * Las fotos son privadas: llegan del servidor solo a quien inició sesión. */
(function () {
  "use strict";
  const css = `
  .fg [hidden]{display:none!important}
  .fg-tit{font-size:1.4rem;font-weight:800;line-height:1.2;letter-spacing:-.01em;text-wrap:balance}
  .fg-tit svg{width:1.35rem;height:1.35rem;vertical-align:-.2rem;margin-right:.45rem;fill:#ffd36b}
  .fg-sub{color:#b9c3de;font-size:.92rem;line-height:1.5;margin-top:.4rem}
  .fg-sub b{color:#fff}
  .fg-bots{display:grid;gap:.75rem;margin:1rem 0}
  .fg-chico{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:2.75rem;font:inherit;font-weight:700;font-size:.88rem;color:#fff;cursor:pointer;border-radius:.8rem;padding:.5rem .95rem;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08)}
  .fg-chico svg{width:1.1rem;height:1.1rem;flex:none}
  .fg-chico:disabled{opacity:.55;cursor:wait}
  .fg svg.t,.fg-visor svg,.fg-barra svg,.fg-chico svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .fg-permiso{display:flex;align-items:center;gap:.9rem;width:100%;text-align:left;font:inherit;color:#fff;cursor:pointer;border-radius:1rem;padding:.85rem 1rem;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07)}
  .fg-permiso span:first-child{flex:1;font-weight:700;font-size:.95rem;line-height:1.35}
  .fg-permiso small{display:block;font-weight:400;color:#b9c3de;font-size:.82rem;margin-top:.15rem}
  .fg-llave{flex:none;position:relative;width:3.1rem;height:1.8rem;border-radius:99px;background:rgba(255,255,255,.2);transition:background .18s}
  .fg-llave::after{content:"";position:absolute;left:.2rem;top:.2rem;width:1.4rem;height:1.4rem;border-radius:50%;background:#fff;transition:transform .18s}
  [aria-checked="true"]>.fg-llave{background:#2ee59d}
  [aria-checked="true"]>.fg-llave::after{transform:translateX(1.3rem)}
  [aria-checked="mixed"]>.fg-llave{background:linear-gradient(90deg,#2ee59d 50%,rgba(255,255,255,.2) 50%)}
  [aria-checked="mixed"]>.fg-llave::after{transform:translateX(.65rem)}
  .fg-permiso:disabled{opacity:.6;cursor:wait}
  .fg-grupo{border-top:1px solid rgba(255,255,255,.14);padding-top:1.2rem;margin-top:1.4rem}
  .fg-grupo h3{font-size:1.12rem;font-weight:800;line-height:1.25}
  .fg-grupo h3 small{font-weight:600;color:#b9c3de;font-size:.86rem;margin-left:.35rem}
  .fg-acc{display:flex;gap:.6rem;margin:.75rem 0;align-items:stretch}
  .fg-acc .fg-permiso{flex:1;padding:.45rem .8rem;border-radius:.8rem;min-height:2.75rem}
  .fg-acc .fg-permiso span:first-child{font-size:.88rem}
  .fg-rej{display:grid;grid-template-columns:repeat(3,1fr);gap:.35rem}
  .fg-c{position:relative;aspect-ratio:1;border:0;padding:0;border-radius:.6rem;overflow:hidden;cursor:pointer;background:rgba(255,255,255,.08);-webkit-tap-highlight-color:transparent}
  .fg-c img{width:100%;height:100%;object-fit:cover;display:block}
  .fg-c .est{position:absolute;left:.3rem;top:.3rem;width:1.35rem;height:1.35rem;fill:#ffd36b;stroke:rgba(7,10,28,.75);stroke-width:2;paint-order:stroke;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
  .fg-c .ojo{position:absolute;right:.3rem;bottom:.3rem;width:1.35rem;height:1.35rem;border-radius:50%;background:#2ee59d;color:#06281a;display:none;place-items:center}
  .fg-c .ojo svg{width:.85rem;height:.85rem;stroke-width:3.4}
  .fg-c.ve .ojo{display:grid}
  .fg-c em{position:absolute;left:.3rem;bottom:.3rem;font-style:normal;font-size:.66rem;font-weight:800;border-radius:99px;padding:.14rem .5rem;background:rgba(7,10,28,.84);color:#fff}
  .fg-c em:empty{display:none}
  .fg.elige .fg-c::after{content:"";position:absolute;right:.35rem;top:.35rem;width:1.5rem;height:1.5rem;border-radius:50%;border:2px solid #fff;background:rgba(7,10,28,.45)}
  .fg.elige .fg-c[aria-pressed="true"]{outline:3px solid #ffd36b;outline-offset:-3px}
  .fg.elige .fg-c[aria-pressed="true"]::after{background:#ffd36b;border-color:#ffd36b;content:"✓";color:#1a1204;font-weight:800;font-size:.95rem;line-height:1.25rem;text-align:center}
  .fg-mas{width:100%;margin-top:.6rem}
  .fg-ley{display:flex;align-items:center;gap:.5rem;color:#b9c3de;font-size:.84rem;margin:.1rem 0 .8rem}
  .fg-ley i{display:grid;place-items:center;width:1.2rem;height:1.2rem;border-radius:50%;background:#2ee59d;color:#06281a}
  .fg-ley i svg{width:.75rem;height:.75rem;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
  .fg-nuevas{display:inline-block;margin-top:.6rem;font-size:.84rem;font-weight:700;border-radius:99px;padding:.3rem .8rem;background:rgba(25,211,230,.16);color:#a8f3fb}
  .fg-barra{position:fixed;z-index:18;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 5.6rem);width:min(calc(100% - 1.4rem),34rem);display:grid;grid-template-columns:1fr auto auto auto;gap:.5rem;align-items:center;background:#1a2252;border:1px solid rgba(255,211,107,.55);border-radius:1.1rem;padding:.6rem .6rem .6rem 1rem;box-shadow:0 1rem 2.6rem rgba(0,0,0,.55);color:#fff;font-size:.92rem;font-weight:700}
  .fg-barra .fg-chico{padding:.5rem .8rem}
  .fg-barra .oro,.fg-hoja .oro{background:#ffd36b;border-color:#ffd36b;color:#1a1204}
  .fg-visor{position:fixed;inset:0;z-index:40;background:#04050f;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);font-family:Inter,system-ui,sans-serif}
  .fg-vc{display:flex;align-items:center;gap:.8rem;padding:.55rem .7rem .55rem 1.1rem}
  .fg-vc p{flex:1;min-width:0;font-weight:700;font-size:.98rem;line-height:1.3;margin:0}
  .fg-vc p small{display:block;color:#b9c3de;font-weight:500;font-size:.82rem}
  .fg-red{flex:none;width:2.9rem;height:2.9rem;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;cursor:pointer}
  .fg-red svg{width:1.3rem;height:1.3rem}
  .fg-vi{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:pinch-zoom;user-select:none;-webkit-user-select:none}
  .fg-lam{position:absolute;inset:0;display:grid;place-items:center;transition:transform .24s cubic-bezier(.2,.7,.2,1)}
  .fg-lam img{max-width:100%;max-height:100%;object-fit:contain;-webkit-user-drag:none}
  .fg-lam img.previa{position:absolute;width:100%;height:100%;filter:blur(7px)}
  .fg-gira{position:absolute;width:2.6rem;height:2.6rem;border-radius:50%;border:4px solid rgba(255,255,255,.2);border-top-color:#ffd36b;animation:fg-giro .9s linear infinite}
  @keyframes fg-giro{to{transform:rotate(360deg)}}
  .fg-vi>.fg-red{position:absolute;top:50%;margin-top:-1.45rem;z-index:3;background:rgba(7,10,28,.6)}
  .fg-vi>.ant{left:.6rem}.fg-vi>.sig{right:.6rem}
  .fg-vi>.fg-red:disabled{visibility:hidden}
  @media (hover:none){.fg-vi>.fg-red{display:none}}
  .fg-vi.marca{cursor:crosshair;outline:3px solid #ffd36b;outline-offset:-3px}
  .fg-aqui{position:absolute;left:50%;top:1rem;transform:translateX(-50%);z-index:4;background:#ffd36b;color:#1a1204;font-weight:800;border-radius:99px;padding:.65rem 1.15rem;font-size:.95rem;white-space:nowrap;box-shadow:0 .5rem 1.6rem rgba(0,0,0,.5)}
  .fg-vp{padding:.7rem 1rem .9rem;width:min(100%,38rem);margin:0 auto}
  .fg-v1{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
  .fg-v1.uno{grid-template-columns:1fr}
  .fg-v1 button{display:flex;align-items:center;justify-content:center;gap:.5rem;min-height:3.1rem;font:inherit;font-weight:800;font-size:.94rem;line-height:1.2;border-radius:1rem;padding:.55rem .7rem;cursor:pointer;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25)}
  .fg-v1 button svg{width:1.2rem;height:1.2rem;flex:none}
  .fg-v1 button.oro{background:#ffd36b;border-color:#ffd36b;color:#1a1204}
  .fg-v1 button.si{background:rgba(46,229,157,.16);border-color:rgba(46,229,157,.65);color:#a5f7d3}
  .fg-v2{display:flex;flex-wrap:wrap;justify-content:center;gap:.1rem .3rem;margin-top:.35rem}
  .fg-v2 button{min-height:2.75rem;font:inherit;font-size:.86rem;font-weight:700;color:#cdd6ee;background:none;border:0;padding:.4rem .7rem;cursor:pointer;text-decoration:underline;text-underline-offset:.22em;text-decoration-color:rgba(255,255,255,.3)}
  .fg-v2 button.mal{color:#ffb3bc}
  .fg-visor button:disabled{opacity:.55;cursor:wait}
  .fg-velo{position:fixed;inset:0;z-index:50;display:grid;place-items:end center;background:rgba(4,6,18,.78);font-family:Inter,system-ui,sans-serif}
  .fg-hoja{width:min(100%,30rem);background:#121942;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:1.6rem 1.6rem 0 0;padding:1.4rem 1.2rem calc(1.3rem + env(safe-area-inset-bottom))}
  .fg-hoja h2{font-size:1.25rem;font-weight:800;margin:0 0 .4rem;letter-spacing:0;text-transform:none;color:#fff}
  .fg-hoja p{color:#cdd6ee;font-size:.93rem;line-height:1.5;margin:0}
  .fg-prog{height:.6rem;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;margin:1rem 0 .5rem}
  .fg-prog i{display:block;height:100%;width:0;background:#ffd36b;border-radius:99px;transition:width .25s}
  .fg-hoja .fg-chico{width:100%;margin-top:.7rem;min-height:3.1rem;font-size:.98rem}
  @media (min-width:48rem){.fg-velo{place-items:center}.fg-hoja{border-radius:1.4rem}.fg-rej{grid-template-columns:repeat(4,1fr)}}
  .fg-video{display:flex;align-items:center;gap:1rem;width:100%;text-align:left;font:inherit;color:#fff;cursor:pointer;border:1px solid rgba(255,211,107,.5);border-radius:1.2rem;padding:.9rem 1.1rem;margin-bottom:1rem;background:linear-gradient(110deg,rgba(245,166,35,.3),rgba(138,77,255,.24))}
  .fg-video i{flex:none;display:grid;place-items:center;width:3.2rem;height:3.2rem;border-radius:50%;background:#ffd36b;color:#1a1204}
  .fg-video i svg{width:1.5rem;height:1.5rem;fill:currentColor;margin-left:.15rem}
  .fg-video strong{display:block;font-size:1.08rem;line-height:1.25}.fg-video small{display:block;color:#d9e0f2;font-size:.86rem;margin-top:.15rem}
  .fg-cine{align-items:stretch}.fg-cine .fg-vi{display:grid;place-items:center;touch-action:auto}
  .fg-cine video{width:100%;height:100%;max-height:100%;object-fit:contain;position:absolute;inset:0;background:#000}
  .fg-cine .esp{width:min(80%,20rem);text-align:center;line-height:1.5}
  .fg button:focus-visible,.fg-visor button:focus-visible,.fg-hoja button:focus-visible,.fg-barra button:focus-visible{outline:3px solid #19d3e6;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){.fg-lam,.fg-llave,.fg-llave::after{transition:none}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pausa = ms => new Promise(r => setTimeout(r, ms)), num = n => n.toLocaleString("es-CL"), fotosN = n => num(n) + (n === 1 ? " foto" : " fotos");
  const I = { baja: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', ok: '<path d="M5 12.5l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ant: '<path d="M15 5l-7 7 7 7"/>', sig: '<path d="M9 5l7 7-7 7"/>', ojo: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', varias: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.500l2.800 2.800L16 10"/>' };
  const svg = (n, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ""}>${I[n]}</svg>`;
  const ESTRELLA = c => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ""}><path d="M12 2.600l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.9z"/></svg>`;
  const ORDEN = ["j", "0", "1", "2", "3", "4", "5", "d", "e"], NOCHE = Date.UTC(2026, 11, 17, 1);
  const nombreDe = s => s === "j" ? "Todos juntos" : s === "d" ? "Los detalles" : s === "e" ? "Quienes lo hicieron posible" : HistoriaG30.CAPITULOS[+s][1];
  const UA = navigator.userAgent, IOS = /iP(hone|ad|od)/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA);

  const aBytes = t => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const aBlob = t => new Blob([aBytes(t.slice(t.indexOf(",") + 1))], { type: "image/jpeg" });
  const bajarArchivo = f => { const url = URL.createObjectURL(f), a = document.createElement("a"); a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };

  /* ---------- ZIP sin comprimir (las fotos ya vienen comprimidas) ---------- */
  const TABLA = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  async function zip(archivos, nombre) {
    const partes = [], indice = [], enc = new TextEncoder(); let pos = 0;
    for (const f of archivos) {
      const d = new Uint8Array(await f.arrayBuffer()), n = enc.encode(f.name); let c = 0xffffffff;
      for (let i = 0; i < d.length; i++) c = TABLA[(c ^ d[i]) & 255] ^ (c >>> 8);
      c = (c ^ 0xffffffff) >>> 0;
      const t = new Date(f.lastModified), hora = t.getHours() << 11 | t.getMinutes() << 5 | t.getSeconds() >> 1, dia = (t.getFullYear() - 1980) << 9 | (t.getMonth() + 1) << 5 | t.getDate();
      const cab = (firma, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let o = 0; const p2 = x => { b.setUint16(o, x, true); o += 2; }, p4 = x => { b.setUint32(o, x, true); o += 4; }; p4(firma); if (extra) p2(20); p2(20); p2(0x800); p2(0); p2(hora); p2(dia); p4(c); p4(d.length); p4(d.length); p2(n.length); p2(0); if (extra) { p2(0); p2(0); p2(0); p4(0); p4(pos); } return new Uint8Array(b.buffer); };
      indice.push(cab(0x02014b50, true), n); const l = cab(0x04034b50); partes.push(l, n, f); pos += l.length + n.length + d.length;
    }
    const tam = indice.reduce((s, x) => s + x.length, 0), fin = new DataView(new ArrayBuffer(22));
    fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true); fin.setUint32(12, tam, true); fin.setUint32(16, pos, true);
    return new File(partes.concat(indice, new Uint8Array(fin.buffer)), nombre, { type: "application/zip" });
  }

  /* op: { nombre, alumno, conSelfie, pedir(body), avisar(texto, mal), subirSelfie(), clave, alCambiar(datos) } */
  function montar(caja, op) {
    const nombre = op.nombre || "", hijo = !!op.alumno; let D = null, vivo = true, elegidas = null, abiertos = new Set(), barra = null, nuevas = 0, buscada = 0;
    const minis = new Map(), celdas = new Map(), pedidos = new Set(), grandes = new Map();
    caja.classList.add("fg");

    async function pedir(body, veces = 3) {
      for (let i = 1; ; i++) {
        let r = null;
        try { r = await op.pedir(body); } catch (e) { if (/sesion|cerrado/.test(e.message)) throw e; }
        if (r && r.msg !== "Error del servidor") return r;
        if (i >= veces) throw new Error("red");
        await pausa(700 * i * (1 + Math.random()));
      }
    }
    const fallo = r => op.avisar(r && r.msg || "No hay conexión con el servidor. Inténtalo de nuevo.", true);

    async function cargar() {
      let r = await pedir({ hacer: "todo" }, 2);
      if (!r.ok && r.msg === "Acción desconocida") { r = await pedir({ hacer: "mias" }, 2); r = { ok: r.ok, abierto: r.abierto, mias: r.fotos || [], resto: [], paq: [], esperan: r.esperan, viejo: true }; }   // servidor sin actualizar
      if (!vivo) return null;
      if (!r.ok || !r.abierto) { D = null; op.alCambiar && op.alCambiar(null); return null; }
      recibir(r);
      if (op.clave) try { const k = "fg_" + op.clave, n = D.mias.length + D.resto.length, a = +localStorage.getItem(k) || 0; if (!nuevas && a && n > a) nuevas = n - a; localStorage.setItem(k, n); } catch (_) {}
      op.alCambiar && op.alCambiar(D); return D;
    }
    function recibir(r) {
      const ms = (x, i) => x || NOCHE + i * 1000;
      D = { viejo: !!r.viejo, esperan: r.esperan || 0, per: r.per || { g: [], si: [], no: [] }, dest: r.dest || [], busca: r.busca || 0, video: r.video || 0, mias: conMias(r.mias), resto: r.resto.map((x, i) => ({ id: x[0], ms: ms(x[1], i), s: String(x[2]), p: r.paq[x[3]], w: x[4], h: x[5] })) };
    }
    const conMias = l => l.map((f, i) => Object.assign({}, f, { ms: f.ms || NOCHE + i * 1000, mia: true }));
    /** Si el hijo o hija puede ver la foto. */
    const ve = f => f.mia ? f.e === "a" : !D.per.no.includes(f.id) && (D.per.si.includes(f.id) || D.per.g.includes("*") || D.per.g.includes(f.s));

    /* ---------- Miniaturas: se piden cuando están por verse; el resto viene en paquetes de fotos seguidas ---------- */
    let cola = [], enCurso = 0;
    const mira = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; mira.unobserve(e.target); const f = e.target.foto; if (minis.has(f.id)) return; const k = f.mia ? "m:" + f.id : f.p; if (!pedidos.has(k)) { pedidos.add(k); cola.push(f); seguir(); } }), { rootMargin: "700px 0px" });
    async function seguir() {
      if (enCurso >= 3 || !cola.length) return;
      enCurso++; await pausa(0);
      const f = cola.shift(); let ids = [], r = null;
      try {
        if (!f) return;
        if (f.mia) { ids = [f].concat(cola.filter(x => x.mia).slice(0, 11)).map(x => x.id); cola = cola.filter(x => !ids.includes(x.id)); r = await pedir({ hacer: "minis", ids }); }
        else { ids = D.resto.filter(x => x.p === f.p).map(x => x.id); r = await pedir({ hacer: "paquete", k: f.p }); }
        Object.entries(r.minis || {}).forEach(([id, t]) => tener(id, t));
        ids.forEach(id => { if (!minis.has(id)) (celdas.get(id) || []).forEach(c => c.classList.add("sin")); });
      } catch (_) { ids.concat(f && !f.mia ? [] : []).forEach(id => pedidos.delete("m:" + id)); if (f && !f.mia) pedidos.delete(f.p); (celdas.get(f && f.id) || []).forEach(c => setTimeout(() => vivo && c.isConnected && mira.observe(c), 4000)); }
      finally { enCurso--; if (cola.length) seguir(); }
    }
    function tener(id, t) { if (minis.has(id) || !t) return; minis.set(id, URL.createObjectURL(aBlob(t))); (celdas.get(id) || []).forEach(poner); }
    function poner(c) { if (c.querySelector("img") || !minis.has(c.foto.id)) return; const i = new Image(); i.decoding = "async"; i.alt = ""; i.src = minis.get(c.foto.id); if (c.foto.x || c.foto.y) i.style.objectPosition = `${Math.round(c.foto.x * 100)}% ${Math.round(c.foto.y * 100)}%`; c.prepend(i); }
    async function traerMinis(ids) { const f = ids.filter(id => !minis.has(id)); if (f.length) { const r = await pedir({ hacer: "minis", ids: f.slice(0, 12) }); Object.entries(r.minis || {}).forEach(([id, t]) => tener(id, t)); } return Object.fromEntries(ids.filter(id => minis.has(id)).map(id => [id, minis.get(id)])); }

    /* ---------- Pantalla ---------- */
    const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; if (t === "button") e.type = "button"; return e; };
    function pintar() {
      if (!D || !vivo) return;
      celdas.clear(); caja.textContent = ""; soltarBarra();
      if (D.video) caja.append(tarjetaVideo());
      caja.append(suyas()); if (D.resto.length) caja.append(elResto());
      marcas();
    }
    function celda(f, lista, titulo) {
      const c = el("button", "fg-c", (f.mia ? ESTRELLA("est") : "") + "<em></em>" + `<span class="ojo">${svg("ok")}</span>`);
      c.foto = f; if (!celdas.has(f.id)) celdas.set(f.id, []); celdas.get(f.id).push(c);
      c.onclick = () => elegidas ? elegir(f) : visor(lista, lista.indexOf(f), titulo);
      if (minis.has(f.id)) poner(c); else mira.observe(c);
      return c;
    }
    const boton = (texto, clase, icono, hacer) => { const b = el("button", clase, (icono ? svg(icono, "t") : "") + `<span>${esc(texto)}</span>`); b.onclick = () => hacer(b); return b; };
    const llave = (texto, detalle, hacer) => { const b = el("button", "fg-permiso", `<span>${esc(texto)}<small>${esc(detalle)}</small></span><span class="fg-llave"></span>`); b.setAttribute("role", "switch"); b.onclick = () => hacer(b); return b; };

    function suyas() {
      const t = el("div", "tarjeta fg-suyas"), l = D.mias, n = l.length;
      if (!n) {
        if (hijo) { t.innerHTML = `<p class="fg-tit">Tus fotos de la fiesta</p><p class="fg-sub">${D.esperan ? `Hay ${fotosN(D.esperan)} donde sales. Pídele a tu apoderado que ${D.esperan === 1 ? "la" : "las"} apruebe en su portal.` : D.resto.length ? "Todavía no te encontramos en las fotos. Mira si apareces más abajo." : "Todavía no hay fotos para mostrar. Tu apoderado decide en su portal cuáles puedes ver."}</p>`; return t; }
        const abajo = D.resto.length ? ` Más abajo están todas las fotos de la fiesta: si ves a ${esc(nombre)}, abre la foto y toca <b>«Aquí sale ${esc(nombre)}»</b>.` : "";
        const con = op.conSelfie(), puede = con && D.busca;
        t.innerHTML = !con ? `<p class="fg-tit">No tenemos una foto de la cara de ${esc(nombre)}</p><p class="fg-sub">Por eso no pudimos saber en qué fotos sale. Carga una y ${D.busca ? "la buscamos al momento" : "la usaremos para encontrar sus fotos"}.${abajo}</p>`
          : buscada ? `<p class="fg-tit">No encontramos a ${esc(nombre)} con esa foto</p><p class="fg-sub">Revisamos ${fotosN(buscada)}. Prueba con otra: de frente, con buena luz y sin lentes.${abajo}</p>`
          : puede ? `<p class="fg-tit">Ya tenemos la foto de ${esc(nombre)}</p><p class="fg-sub">Ahora podemos comparar su cara con las fotos de la fiesta y mostrarte dónde sale.</p>`
          : `<p class="fg-tit">Todavía no encontramos a ${esc(nombre)}</p><p class="fg-sub">Seguimos buscando con la foto que cargaste.${abajo}</p>`;
        const b = el("div", "fg-bots"); b.style.marginBottom = 0;
        if (puede && !buscada) b.append(boton(`Buscar a ${nombre} en las fotos`, "btn", "", buscarCara));
        b.append(boton(con ? "Cambiar la foto" : `Cargar la foto de ${nombre}`, "btn" + (puede && !buscada ? " sec" : ""), "", () => { buscada = 0; op.subirSelfie(); })); t.append(b); return t;
      }
      t.innerHTML = `<p class="fg-tit">${ESTRELLA()}${hijo ? "Estás" : esc(nombre) + " está"} en ${n === 1 ? "esta foto" : "estas " + num(n) + " fotos"}</p><p class="fg-sub" data-t="suyas"></p>`;
      if (n >= 3 && !D.viejo) setTimeout(() => { if (vivo) HistoriaG30.precargar(cancion); }, 2500);   // la canción baja antes de abrir la historia
      if (n >= 3) t.append(historia(hijo ? "Tu noche" : "La noche de " + nombre, l, false));
      const b = el("div", "fg-bots");
      if (!hijo) b.append(boton("", "btn fg-ap", "", aprobarSuyas));
      if (!D.viejo) b.append(boton(n === 1 ? "Descargar la foto" : `Descargar ${hijo ? "tus" : "sus"} ${num(n)} fotos`, "btn sec", "", () => descargar(l, hijo ? "tus fotos" : "las fotos de " + nombre, true)));
      const r = el("div", "fg-rej"); l.forEach(f => r.append(celda(f, l, hijo ? "Tus fotos" : "Las fotos de " + nombre))); t.append(b, r);
      if (!hijo && D.busca && op.conSelfie()) t.append(boton(`Buscar más fotos de ${nombre}`, "fg-chico fg-mas", "", buscarCara));
      return t;
    }
    function elResto() {
      const t = el("div", "tarjeta fg-resto"), n = D.resto.length, grupos = ORDEN.map(s => [s, D.resto.filter(f => f.s === s)]).filter(g => g[1].length);
      t.innerHTML = `<p class="fg-tit">${hijo ? "Más fotos de la fiesta" : "El resto de la fiesta"}</p><p class="fg-sub">${hijo ? `${fotosN(n)} que tu apoderado te autorizó a ver.` : `${fotosN(n)} más${D.mias.length ? `, sin repetir las de ${esc(nombre)}` : ""}.`} Son solo para las familias de la G’30: no las publiques en redes.</p>${nuevas ? `<span class="fg-nuevas">${fotosN(nuevas)} ${nuevas === 1 ? "nueva" : "nuevas"} desde tu última visita</span>` : ""}`;
      const d = D.dest.map(id => D.resto.find(f => f.id === id) || D.mias.find(f => f.id === id)).filter(Boolean).sort((a, b) => a.ms - b.ms);
      if (d.length >= 6) t.append(historia("La noche de la G’30", d.map(f => ({ id: f.id, ms: f.ms, w: f.w, h: f.h })), true));
      const b = el("div", "fg-bots");
      if (!hijo) { const p = llave(`Que ${nombre} vea todas las fotos`, "Las suyas, el resto y las que se agreguen después", x => permitir({ que: "*" }, x)); p.dataset.g = "*"; b.append(p); }
      b.append(boton(`Descargar las ${num(n)}`, "btn sec", "", () => descargar(D.resto, "el resto de la fiesta"))); t.append(b);
      const e = boton("Elegir varias", "fg-chico", "varias", () => elegidas ? dejar() : empezarAElegir()); e.style.marginBottom = ".9rem"; e.classList.add("fg-elegir"); t.append(e);
      if (!hijo) t.append(el("p", "fg-ley", `<i>${svg("ok")}</i>${esc(nombre)} la puede ver en su panel`));
      grupos.forEach(([s, l]) => t.append(grupo(s, l))); return t;
    }
    function grupo(s, l) {
      const g = el("section", "fg-grupo", `<h3>${esc(nombreDe(s))}<small>${fotosN(l.length)}</small></h3>`), a = el("div", "fg-acc"), r = el("div", "fg-rej"), corto = abiertos.has(s) || l.length <= 9 ? l.length : 6, tit = nombreDe(s);
      if (!hijo) { const p = llave(`Que ${nombre} las vea`, "", x => permitir({ que: s }, x)); p.dataset.g = s; a.append(p); }
      a.append(boton("Descargar", "fg-chico", "baja", () => descargar(l, "«" + tit + "»")));
      const mas = desde => l.slice(desde).forEach(f => { r.append(celda(f, l, tit)); });
      l.slice(0, corto).forEach(f => r.append(celda(f, l, tit))); g.append(a, r);
      if (corto < l.length) { const b = boton(`Ver las ${num(l.length)} fotos`, "fg-chico fg-mas", "", x => { abiertos.add(s); x.remove(); mas(corto); marcas(); }); g.append(b); }
      return g;
    }
    /** Pone al día estrellas, vistos, interruptores y textos sin volver a dibujar las fotos. */
    function marcas() {
      if (!D) return;
      celdas.forEach(l => l.forEach(c => {
        const f = c.foto, si = !hijo && ve(f); c.classList.toggle("ve", si); c.querySelector("em").textContent = hijo || !f.mia || si ? "" : f.e === "o" ? "Oculta" : "Por aprobar";
        c.setAttribute("aria-label", `Foto de las ${HistoriaG30.hora(f)}` + (f.mia ? hijo ? ", sales tú" : ", sale " + nombre : "") + (si ? `, ${nombre} la puede ver` : ""));
        if (elegidas) c.setAttribute("aria-pressed", elegidas.has(f.id)); else c.removeAttribute("aria-pressed");
      }));
      const p = D.mias.filter(f => f.e === "p").length, a = D.mias.filter(f => f.e === "a").length, s = caja.querySelector('[data-t="suyas"]'), b = caja.querySelector(".fg-ap"), n = D.mias.length;
      if (s) s.innerHTML = hijo ? D.esperan ? `Hay ${fotosN(D.esperan)} más esperando que tu apoderado ${D.esperan === 1 ? "la" : "las"} apruebe.` : "Descárgalas y guárdalas: son tuyas." : p ? `Míralas y apruébalas: así ${esc(nombre)} también ${n === 1 ? "la" : "las"} ve en su panel.` : a === n ? `<b>${esc(nombre)} ya ${n === 1 ? "la" : "las"} puede ver</b> en su panel.` : `${esc(nombre)} puede ver ${num(a)} de ${num(n)}.`;
      if (b) { b.hidden = !p; b.disabled = false; b.querySelector("span").textContent = p === n ? n === 1 ? "Aprobar la foto" : `Aprobar las ${num(n)} para ${nombre}` : p === 1 ? "Aprobar la que falta" : `Aprobar las ${num(p)} que faltan`; }
      caja.querySelectorAll("[data-g]").forEach(x => {
        const l = x.dataset.g === "*" ? D.resto : D.resto.filter(f => f.s === x.dataset.g), si = l.filter(ve).length; x.disabled = false;
        x.setAttribute("aria-checked", si === l.length ? "true" : si ? "mixed" : "false"); if (x.dataset.g !== "*") x.querySelector("small").textContent = si === l.length ? "Las ve todas" : si ? `Ve ${num(si)} de ${num(l.length)}` : "No las ve";
      });
      if (barra) { const k = elegidas.size; barra.querySelector("b").textContent = k ? `${num(k)} ${k === 1 ? "elegida" : "elegidas"}` : "Toca las fotos"; barra.querySelectorAll("[data-n]").forEach(x => { x.disabled = !k; }); }
      op.alCambiar && op.alCambiar(D);
    }
    /* ---------- El video: llega en partes, se junta en el teléfono y queda listo para verlo de nuevo ---------- */
    let pelicula = null;
    function tarjetaVideo() { const b = el("button", "fg-video", '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg></i><span><strong>El video de la noche</strong><small>INOLVIDABLES · 4 minutos y medio, con sonido</small></span>'); b.onclick = verVideo; return b; }
    function verVideo() {
      const v = el("div", "fg-visor fg-cine", `<div class="fg-vc"><p>El video de la noche<small>Promoción G’30 · solo para las familias</small></p><button type="button" class="fg-red x" aria-label="Cerrar">${svg("x")}</button></div><div class="fg-vi"><div class="esp"><p role="status">Preparando el video…</p><div class="fg-prog"><i></i></div></div></div>`), foco = document.activeElement, scroll = document.body.style.overflow; let fuera = false;
      v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "El video de la noche");
      const area = v.querySelector(".fg-vi"), x = v.querySelector(".x"), cerrar = () => { fuera = true; removeEventListener("keydown", tecla); v.querySelectorAll("video").forEach(m => { m.pause(); m.removeAttribute("src"); m.load(); }); v.remove(); document.body.style.overflow = scroll; if (foco && foco.isConnected) foco.focus({ preventScroll: true }); }, tecla = e => { if (e.key === "Escape") cerrar(); };
      x.onclick = cerrar; addEventListener("keydown", tecla); document.body.style.overflow = "hidden"; document.body.append(v); x.focus({ preventScroll: true });
      const poner = () => { if (fuera) return; const m = document.createElement("video"); m.controls = true; m.playsInline = true; m.setAttribute("playsinline", ""); m.src = pelicula.url; m.onerror = () => { if (!fuera) area.innerHTML = '<p class="esp">Este navegador no puede mostrar el video. Prueba desde otro teléfono o computador.</p>'; }; area.textContent = ""; area.append(m); m.play().catch(() => {}); };   // si el teléfono no lo deja partir solo, queda el botón de reproducir
      if (pelicula) return poner();
      const n = D.video, partes = [], cola = Array.from({ length: n }, (_, i) => i + 1); let van = 0;
      const obrero = async () => { while (cola.length && !fuera) { const i = cola.shift(), r = await pedir({ hacer: "media", n: "video-" + i }, 4); if (!r.ok) throw r; partes[i - 1] = aBlob("," + r.b); van++; const b = v.querySelector(".fg-prog i"); if (b) { b.style.width = van / n * 100 + "%"; v.querySelector("[role=status]").textContent = `Preparando el video… ${Math.round(van / n * 100)} %`; } } };
      Promise.all([obrero(), obrero(), obrero()]).then(() => { if (fuera || !vivo) return; pelicula = { url: URL.createObjectURL(new Blob(partes, { type: "video/mp4" })) }; poner(); }).catch(() => { if (!fuera) { fuera = true; area.innerHTML = '<p class="esp">No se pudo cargar el video. Revisa tu conexión, cierra y vuelve a intentarlo.</p>'; } });
    }
    const cancion = async n => { const r = await pedir({ hacer: "media", n }, 2); if (!r.ok) throw r; return aBytes(r.b).buffer; };
    function historia(titulo, l, todos) {
      const b = el("button", "hx-entrada"), fotos = HistoriaG30.elegir(l, todos ? 60 : 24), portada = l.find(f => f.h > f.w && (HistoriaG30.capituloDe(f) === 0) !== todos) || l[0];
      const poner = src => { b.innerHTML = HistoriaG30.entrada(titulo, todos ? "De la llegada a la hora loca, con todos" : `${num(fotos.length)} momentos, de la llegada a la hora loca`, "▶ Ver la historia", src, portada.h > portada.w && HistoriaG30.capituloDe(portada) === 0); };
      poner(minis.get(portada.id) || ""); if (!minis.has(portada.id)) traerMinis([portada.id]).then(m => m[portada.id] && poner(m[portada.id])).catch(() => {});
      b.onclick = () => {
        const p = todos || hijo ? 0 : D.mias.filter(f => f.e === "p").length;
        HistoriaG30.abrir({ titulo, bajada: "Prom Party G’30 · 16 de diciembre de 2026", fotos, portada, minis: traerMinis, musica: D.viejo ? null : cancion, ver: async f => (await pedir({ hacer: "ver", id: f.id })).foto,
          cierre: todos ? { titulo: "Generación 2030" } : hijo ? { titulo: "Y esta fue tu noche.", texto: "Nunca dejes de soñar ni de brillar. ¡El futuro te pertenece!" } : undefined,
          final: p ? [{ texto: p === 1 ? "Aprobar la foto" : `Aprobar sus ${num(p)} fotos`, clase: "oro", hacer: async (cerrar, x) => { x.disabled = true; x.textContent = "Aprobando…"; if (await responder(D.mias.filter(f => f.e === "p").map(f => f.id), "a", `Listo: ${nombre} ya puede ver sus fotos`)) return cerrar(); x.disabled = false; x.textContent = "Intentar de nuevo"; } }] : [] });
      };
      return b;
    }

    /* ---------- Decisiones del apoderado ---------- */
    async function responder(ids, que, listo) {
      try {
        const r = await pedir({ hacer: "responder", ids, que }); if (!r.ok) { fallo(r); return false; }
        const e = new Map(r.fotos.map(f => [f.id, f.e])); D.mias.forEach(f => { if (e.has(f.id)) f.e = e.get(f.id); }); marcas(); if (listo) op.avisar(listo); return true;
      } catch (_) { fallo(); return false; }
    }
    /** La selfie se analiza en este teléfono; al servidor van solo los números que la describen y responde en qué fotos calza. */
    async function buscarCara(b) {
      const t = b.querySelector("span"), antes = t.textContent; let w = null; b.disabled = true; t.textContent = "Preparando el buscador…";
      const lento = setTimeout(() => { t.textContent = "Preparando… la primera vez demora un poco"; }, 6000);
      try {
        const foto = await op.selfie(); if (!foto) throw { msg: "No se pudo abrir la foto cargada. Inténtalo de nuevo." };
        w = new Worker("reconocer/motor.js");
        const r = await new Promise((si, no) => { const falla = () => no({ msg: "Este navegador no puede buscar caras. Prueba desde un computador o actualiza el teléfono." }); setTimeout(() => no({ msg: "La búsqueda demoró demasiado. Prueba con wifi." }), 150000); w.onerror = falla; w.onmessage = e => { const m = e.data; if ("listo" in m) return m.listo ? w.postMessage({ id: 1, blob: aBlob(foto), modo: "selfie" }) : falla(); m.ok ? si(m.r) : falla(); }; });
        const c = r.caras.find(k => k.emb); if (!c) throw { msg: `No se distingue la cara en la foto de ${nombre}. Carga otra, de frente y con buena luz.` };
        clearTimeout(lento); t.textContent = `Buscando a ${nombre}…`;
        const q = await pedir({ hacer: "buscarCara", v: huellaTexto(c.emb) }); if (!q.ok) throw q; if (!vivo) return;
        const ids = new Set(q.fotos.map(f => f.id)); D.mias = conMias(q.fotos); D.resto = D.resto.filter(f => !ids.has(f.id)); buscada = D.mias.length ? 0 : q.vistas; pintar();
        op.avisar(q.nuevas ? `Encontramos ${fotosN(q.nuevas)} de ${nombre}. Si alguna no es, ábrela y toca «No es ${nombre}».` : D.mias.length ? "No encontramos más fotos por ahora" : `No encontramos a ${nombre} con esa foto`, !q.nuevas && !D.mias.length); caja.scrollIntoView({ block: "start", behavior: "smooth" });
      } catch (e) { fallo(e && e.msg ? e : null); b.disabled = false; t.textContent = antes; }
      clearTimeout(lento); if (w) w.terminate();
    }
    async function aprobarSuyas(b) { b.disabled = true; b.querySelector("span").textContent = "Aprobando…"; if (!await responder(D.mias.filter(f => f.e === "p").map(f => f.id), "a", `Listo: ${nombre} ya puede ver sus fotos`)) marcas(); }
    async function permitir(que, x) {
      const si = que.ids ? que.si : x.getAttribute("aria-checked") !== "true"; if (x) x.disabled = true;
      try {
        const r = await pedir(Object.assign({ hacer: "permitir", si }, que)); if (!r.ok) { fallo(r); marcas(); return false; }
        D.per = r.per; if (r.fotos) { const e = new Map(r.fotos.map(f => [f.id, f.e])); D.mias.forEach(f => { if (e.has(f.id)) f.e = e.get(f.id); }); }
        marcas(); op.avisar(si ? que.que === "*" ? `Listo: ${nombre} puede ver todas las fotos` : `Listo: ${nombre} ya las puede ver` : que.que === "*" ? `${nombre} ya no ve el resto de las fotos` : `${nombre} ya no las ve`); return true;
      } catch (_) { fallo(); marcas(); return false; }
    }

    /* ---------- Elegir varias ---------- */
    function empezarAElegir() {
      elegidas = new Set(); caja.classList.add("elige"); caja.querySelector(".fg-elegir span").textContent = "Dejar de elegir";
      barra = el("div", "fg-barra", '<b role="status"></b>'); const todas = () => D.mias.concat(D.resto).filter(f => elegidas.has(f.id));
      if (!hijo) { const p = boton("Que las vea", "fg-chico", "", async b => { b.disabled = true; const l = todas(), mias = l.filter(f => f.mia && f.e !== "a").map(f => f.id), otras = l.filter(f => !f.mia).map(f => f.id); let ok = true; if (mias.length) ok = await responder(mias, "a", otras.length ? "" : `Listo: ${nombre} ya las puede ver`); if (ok && otras.length) ok = await permitir({ ids: otras, si: true }); if (ok) dejar(); else marcas(); }); p.dataset.n = 1; barra.append(p); }
      const d = boton("Descargar", "fg-chico oro", "", () => { const l = todas(); dejar(); descargar(l, l.length === 1 ? "la foto elegida" : "las fotos elegidas"); }); d.dataset.n = 1;
      const x = boton("", "fg-chico", "x", dejar); x.setAttribute("aria-label", "Dejar de elegir"); barra.append(d, x); document.body.append(barra); marcas();
    }
    function elegir(f) { elegidas.has(f.id) ? elegidas.delete(f.id) : elegidas.add(f.id); marcas(); }
    function soltarBarra() { if (barra) barra.remove(); barra = null; elegidas = null; caja.classList.remove("elige"); }
    function dejar() { soltarBarra(); const e = caja.querySelector(".fg-elegir span"); if (e) e.textContent = "Elegir varias"; marcas(); }

    /* ---------- Una foto en grande: se pasa deslizando, con las flechas o el teclado ---------- */
    function grande(f) {
      if (!grandes.has(f.id)) {
        const p = pedir({ hacer: "ver", id: f.id }).then(r => { if (!r.ok) throw new Error(r.msg); const blob = aBlob(r.foto); return { blob, url: URL.createObjectURL(blob) }; }); p.catch(() => grandes.delete(f.id)); grandes.set(f.id, p);
        while (grandes.size > 14) { const [k, v] = grandes.entries().next().value; grandes.delete(k); v.then(x => setTimeout(() => URL.revokeObjectURL(x.url), 4000), () => {}); }
      }
      return grandes.get(f.id);
    }
    const archivo = (blob, f, i) => new File([blob], `PromG30-${HistoriaG30.hora(f).replace(":", "")}-${String((i === undefined ? D.mias.concat(D.resto).findIndex(x => x.id === f.id) : i) + 1).padStart(3, "0")}.jpg`, { type: "image/jpeg", lastModified: f.ms });
    async function entregar(files) { if (IOS && navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files }); return true; } catch (e) { return e.name !== "NotAllowedError" ? e.name !== "AbortError" : null; } } files.forEach(bajarArchivo); return true; }

    function visor(lista, i, titulo) {
      const v = el("div", "fg-visor"), foco = document.activeElement, scroll = document.body.style.overflow; lista = lista.slice();
      v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", titulo);
      v.innerHTML = `<div class="fg-vc"><p>${esc(titulo)}<small></small></p><button type="button" class="fg-red x" aria-label="Cerrar">${svg("x")}</button></div><div class="fg-vi"><button type="button" class="fg-red ant" aria-label="Anterior">${svg("ant")}</button><button type="button" class="fg-red sig" aria-label="Siguiente">${svg("sig")}</button></div><div class="fg-vp"><div class="fg-v1"></div><div class="fg-v2"></div></div>`;
      const q = s => v.querySelector(s), area = q(".fg-vi"); let lam = null, listo = null, marcando = false, cerrado = false;
      const cerrar = () => { if (cerrado) return; cerrado = true; removeEventListener("keydown", tecla); v.remove(); document.body.style.overflow = scroll; if (foco && foco.isConnected) foco.focus({ preventScroll: true }); };
      function ir(k, dir) {
        if (k < 0 || k >= lista.length) { if (lam) lam.style.transform = ""; return; }
        i = k; listo = null; desmarcar(); const f = lista[i], vieja = lam, w = area.clientWidth;
        lam = el("div", "fg-lam", (minis.has(f.id) ? `<img class="previa" src="${minis.get(f.id)}" alt="">` : "") + '<div class="fg-gira"></div>');
        if (dir) { lam.style.transform = `translateX(${dir * w}px)`; lam.style.transition = "none"; } area.prepend(lam);
        if (dir) { lam.getBoundingClientRect(); lam.style.transition = ""; lam.style.transform = ""; }
        if (vieja) { vieja.style.transform = `translateX(${-dir * w}px)`; setTimeout(() => vieja.remove(), 260); }
        q(".fg-vc small").textContent = `${num(i + 1)} de ${num(lista.length)} · ${HistoriaG30.hora(f)}`; q(".ant").disabled = !i; q(".sig").disabled = i === lista.length - 1; acciones();
        const esta = lam; grande(f).then(g => { if (cerrado) return; const im = new Image(); im.alt = `Foto de las ${HistoriaG30.hora(f)}`; im.draggable = false; im.src = g.url; const p = () => { if (!esta.isConnected) return; esta.textContent = ""; esta.append(im); if (lista[i] === f) { listo = g.blob; const b = q(".fg-guardar"); if (b) b.disabled = false; } }; (im.decode ? im.decode() : Promise.resolve()).then(p, p); }).catch(e => { if (!cerrado && esta.isConnected) esta.innerHTML = `<p style="padding:2rem;text-align:center;line-height:1.5">${esc(/red|fetch/i.test(e.message) ? "Sin conexión. Cierra y vuelve a abrir la foto." : e.message)}</p>`; });
        [lista[i + 1], lista[i - 1]].filter(Boolean).forEach((x, n) => setTimeout(() => { if (!cerrado && lista[i] === f) grande(x).catch(() => {}); }, 250 + n * 500));
      }
      function acciones() {
        const f = lista[i], a = q(".fg-v1"), b = q(".fg-v2"), si = !hijo && ve(f); a.textContent = ""; b.textContent = ""; a.classList.toggle("uno", hijo);
        if (!hijo) { const p = boton(si ? `${nombre} la puede ver` : `Que ${nombre} la vea`, si ? "si" : "oro", si ? "ok" : "ojo", async x => { x.disabled = true; f.mia ? await responder([f.id], si ? "o" : "a") : await permitir({ ids: [f.id], si: !si }); if (!cerrado && lista[i] === f) acciones(); }); p.setAttribute("aria-pressed", si); a.append(p); }
        const g = boton("Guardar", hijo ? "oro" : "", "baja", () => entregar([archivo(listo, f)])); g.classList.add("fg-guardar"); g.disabled = !listo; a.append(g);
        const menor = (t, c, h) => { const x = el("button", c); x.textContent = t; x.onclick = () => h(x); b.append(x); return x; };
        if (!hijo && !f.mia && !D.viejo) menor(`Aquí sale ${nombre}`, "", marcar);
        let orig = null; menor("Tamaño original", "", async x => { if (orig) return entregar([orig]); x.disabled = true; x.textContent = "Bajando…"; try { const r = await pedir({ hacer: "original", id: f.id }); if (!r.ok) throw 0; const o = archivo(aBlob(r.foto), f); if (IOS) { orig = o; x.textContent = "Toca para guardarla"; } else { bajarArchivo(o); x.textContent = "Tamaño original"; } } catch (_) { x.textContent = "Tamaño original"; fallo(); } x.disabled = false; });
        if (hijo) return;
        if (f.mia) seguro(menor(`No es ${nombre}`, "", () => {}), `Toca otra vez: no es ${nombre}`, async () => { const r = await pedir({ hacer: "responder", ids: [f.id], que: "n" }); if (!r.ok) throw r; op.avisar("Gracias por avisar: pasó al resto de las fotos"); await cargar(); quitar(f); });
        if (!D.viejo) seguro(menor("Pedir que se saque", "mal", () => {}), "Toca otra vez: se saca para todos", async () => { const r = await pedir({ hacer: "sacar", id: f.id }); if (!r.ok) throw r; D.mias = D.mias.filter(x => x.id !== f.id); D.resto = D.resto.filter(x => x.id !== f.id); op.avisar("Listo: ya no aparece para nadie"); quitar(f); });
      }
      /** Las decisiones que afectan a otros piden un segundo toque. */
      function seguro(b, texto, hacer) { b.onclick = async () => { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = texto; return; } b.disabled = true; try { await hacer(); } catch (r) { fallo(r && r.msg ? r : null); if (!cerrado) acciones(); } }; }
      function quitar(f) { lista = lista.filter(x => x.id !== f.id); pintar(); if (!lista.length) return cerrar(); const k = Math.min(i, lista.length - 1); i = -1; ir(k, 1); }
      function marcar() { marcando = true; area.classList.add("marca"); area.append(el("p", "fg-aqui", `Toca la cara de ${esc(nombre)}`)); }
      function desmarcar() { marcando = false; area.classList.remove("marca"); const a = q(".fg-aqui"); if (a) a.remove(); }
      async function aqui(e) {
        const im = lam.querySelector("img:not(.previa)"), f = lista[i]; if (!im) return; const r = im.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (x < 0 || x > 1 || y < 0 || y > 1) return;
        const a = q(".fg-aqui"); a.textContent = "Guardando…"; marcando = false;
        try { const s = await pedir({ hacer: "aqui", id: f.id, x, y }); if (!s.ok) throw s; D.mias = conMias(s.fotos); D.resto = D.resto.filter(z => z.id !== f.id); desmarcar(); op.avisar(`Listo: ahora está entre las fotos de ${nombre}`); quitar(f); } catch (s) { desmarcar(); fallo(s && s.msg ? s : null); }
      }
      let t0 = null; const zoom = () => window.visualViewport && visualViewport.scale > 1.05;
      area.onpointerdown = e => { if (e.target.closest("button") || !e.isPrimary || zoom()) return; t0 = { x: e.clientX, y: e.clientY }; if (!marcando) lam.style.transition = "none"; };
      area.onpointermove = e => { if (!t0 || marcando || !e.isPrimary || zoom()) return; const dx = e.clientX - t0.x, tope = (dx > 0 && !i) || (dx < 0 && i === lista.length - 1); lam.style.transform = `translateX(${tope ? dx / 4 : dx}px)`; };
      const suelta = e => { if (!t0) return; const dx = e.clientX - t0.x, dy = e.clientY - t0.y; t0 = null; lam.style.transition = ""; if (marcando) { if (Math.hypot(dx, dy) < 14) aqui(e); return; } if (e.type === "pointercancel" || Math.abs(dx) < 45) { lam.style.transform = ""; if (dy > 110 && Math.abs(dx) < 60 && e.type !== "pointercancel") cerrar(); return; } ir(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };
      area.onpointerup = suelta; area.onpointercancel = suelta; area.onpointerleave = e => { if (e.pointerType === "mouse") suelta(e); };
      const tecla = e => { if (document.querySelector(".fg-velo")) return; if (e.key === "Escape") return marcando ? desmarcar() : cerrar(); if (e.key === "ArrowRight") ir(i + 1, 1); else if (e.key === "ArrowLeft") ir(i - 1, -1); else if (e.key === "Tab") { const l = [...v.querySelectorAll("button")].filter(b => b.offsetParent && !b.disabled), k = l.indexOf(document.activeElement); e.preventDefault(); if (l.length) l[(k + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } };
      q(".x").onclick = cerrar; q(".ant").onclick = () => ir(i - 1, -1); q(".sig").onclick = () => ir(i + 1, 1); addEventListener("keydown", tecla);
      document.body.style.overflow = "hidden"; document.body.append(v); ir(i, 0); q(".x").focus({ preventScroll: true });
    }

    /* ---------- Descargar varias ----------
     * iPhone: de a 25 a «Guardar en Fotos» (el teléfono exige un toque por tanda). Android: hasta 40 van una a una a la galería. Lo demás, en ZIP. */
    function descargar(lista, titulo, original) {
      lista = lista.slice(); if (!lista.length) return;
      const n = lista.length, sueltas = IOS ? n <= 100 && !!navigator.canShare : ANDROID ? n <= 40 : n === 1, porParte = sueltas ? IOS ? 25 : 40 : original ? 60 : IOS || ANDROID ? 120 : 250, partes = Math.ceil(n / porParte), foco = document.activeElement, scroll = document.body.style.overflow;
      const velo = el("div", "fg-velo", `<div class="fg-hoja" role="dialog" aria-modal="true" aria-labelledby="fgT"><h2 id="fgT">Descargar ${esc(titulo)}</h2><p></p><div class="fg-prog"><i></i></div><p class="fg-cuenta" role="status"></p><button type="button" class="fg-chico oro" hidden></button><button type="button" class="fg-chico">Cancelar</button></div>`);
      const q = s => velo.querySelector(s), [bien, fin] = velo.querySelectorAll("button"), txt = q("p"), cuenta = q(".fg-cuenta"); let corta = false, van = 0, faltaron = 0, vigilia = null;
      const cerrar = () => { corta = true; velo.remove(); document.body.style.overflow = scroll; if (vigilia) vigilia.release().catch(() => {}); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); };
      const toque = texto => new Promise(si => { bien.textContent = texto; bien.hidden = false; bien.disabled = false; bien.focus(); bien.onclick = () => si(); });
      txt.textContent = (sueltas ? IOS ? "Cuando estén listas, tu teléfono te preguntará dónde guardarlas: elige «Guardar imágenes»." : "Quedarán en la galería o en Descargas." : `Quedarán en ${partes === 1 ? "un archivo ZIP" : num(partes) + " archivos ZIP"}: ábrelo${partes === 1 ? "" : "s"} para ver las fotos.`) + (n > 40 ? " Puede tardar unos minutos: no cierres esta página." : "");
      const avance = () => { q("i").style.width = van / n * 100 + "%"; cuenta.textContent = `${num(van)} de ${num(n)}`; };
      fin.onclick = cerrar; velo.onkeydown = e => { if (e.key === "Escape") cerrar(); else if (e.key === "Tab") { const l = [bien, fin].filter(b => !b.hidden && !b.disabled); e.preventDefault(); l[(l.indexOf(document.activeElement) + 1) % l.length].focus(); } };
      document.body.style.overflow = "hidden"; document.body.append(velo); fin.focus(); avance();
      try { navigator.wakeLock && navigator.wakeLock.request("screen").then(w => { vigilia = w; if (corta) w.release(); }, () => {}); } catch (_) {}
      (async () => {
        for (let p = 0; p < partes && !corta; p++) {
          const l = lista.slice(p * porParte, (p + 1) * porParte), de = original ? 2 : 6, tandas = [], files = [];
          for (let k = 0; k < l.length; k += de) tandas.push(l.slice(k, k + de));
          const obrero = async () => { while (tandas.length && !corta) { const t = tandas.shift(); let r = null; try { r = await pedir({ hacer: "lote", ids: t.map(f => f.id), grande: !!original }, 4); } catch (_) {} t.forEach(f => { const b = r && r.fotos && r.fotos[f.id], k = lista.indexOf(f); if (b) files[k - p * porParte] = archivo(aBlob(b), f, k); else faltaron++; van++; }); avance(); } };
          await Promise.all([obrero(), obrero()]); if (corta) return;
          const hay = files.filter(Boolean); if (!hay.length) continue;
          const de2 = partes > 1 ? ` (parte ${p + 1} de ${partes})` : "";
          if (sueltas && IOS) { for (;;) { await toque(hay.length === 1 ? "Guardar la foto" : `Guardar ${num(hay.length)} fotos${de2}`); const r = await entregar(hay); if (r !== false || corta) break; } bien.hidden = true; }
          else if (sueltas) { for (const f of hay) { bajarArchivo(f); await pausa(350); } }
          else { cuenta.textContent = "Armando el archivo…"; const z = await zip(hay, `Fiesta-G30${partes > 1 ? "-" + (p + 1) : ""}.zip`); if (corta) return; if (IOS) { await toque(`Guardar el archivo${de2}`); bien.hidden = true; } bajarArchivo(z); await pausa(600); avance(); }
        }
        if (corta) return;
        q(".fg-prog").hidden = true; q("h2").textContent = faltaron === n ? "No se pudieron descargar" : "Descarga lista"; txt.textContent = faltaron === n ? "Revisa tu conexión e inténtalo de nuevo." : sueltas ? "Búscalas en tus fotos o en Descargas." : "Busca el archivo en Descargas y ábrelo para ver las fotos."; cuenta.textContent = faltaron && faltaron < n ? `${fotosN(faltaron)} no se ${faltaron === 1 ? "pudo" : "pudieron"} bajar.` : ""; fin.textContent = "Cerrar"; bien.hidden = true; fin.focus();
      })();
    }

    /** La foto que va dentro del marco, en el inicio. */
    async function portada() { const l = D ? D.mias.length ? D.mias : D.dest.map(id => D.resto.find(f => f.id === id)).filter(Boolean) : [], f = l.find(x => x.h > x.w) || l[0]; return f ? { src: (await traerMinis([f.id]))[f.id], x: f.x, y: f.y, marco: f.h > f.w && HistoriaG30.capituloDe(f) === 0 } : null; }
    return { cargar, pintar, portada, dejar: () => { if (elegidas) dejar(); }, get datos() { return D; }, soltar() { vivo = false; mira.disconnect(); soltarBarra(); minis.forEach(u => URL.revokeObjectURL(u)); minis.clear(); if (pelicula) URL.revokeObjectURL(pelicula.url); caja.textContent = ""; } };
  }
  /** Los 128 números de una cara, en un byte cada uno. */
  const huellaTexto = v => btoa(String.fromCharCode(...Array.from(v, x => Math.max(-127, Math.min(127, Math.round(x * 300))) & 255)));
  /** Pone la portada dentro del marco del inicio. */
  const enMarco = (g, boton) => g.portada().then(p => { if (!p || !p.src) return; const h = boton.querySelector(".hx-puerta>span"); h.style.backgroundImage = `url(${p.src})`; h.style.backgroundSize = p.marco ? "172%" : "cover"; h.style.backgroundPosition = p.x || p.y ? `${p.x * 100}% ${Math.min(100, p.y * 100 + (p.marco ? 6 : 0))}%` : "50% 46%"; }).catch(() => {});
  window.FiestaG30 = { aBytes, enMarco, montar, huellaTexto, nombreDe, ORDEN };
})();
