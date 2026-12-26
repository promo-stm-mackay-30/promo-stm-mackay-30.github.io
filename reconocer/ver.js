/* Vistas del Admin que leen lo ya guardado (no hace falta volver a buscar caras):
 *  · «Ver como la familia»: las fotos de cada alumno tal como las ve su apoderado o el alumno.
 *  · «Sin asignar»: las fotos que todavía no tiene nadie, para asignarlas a mano. */
(function () {
  "use strict";
  const sinTildes = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const main = document.querySelector("main.mesa");
  const pestanas = document.createElement("nav");
  pestanas.className = "pestanas"; pestanas.hidden = true; pestanas.setAttribute("aria-label", "Vistas");
  pestanas.innerHTML = '<button type="button" data-v="buscar" aria-current="page">Buscar y revisar</button><button type="button" data-v="familia">Ver como la familia</button><button type="button" data-v="sueltas">Sin asignar<span id="nSueltas"></span></button>';
  const caja = document.createElement("section"); caja.id = "vista"; caja.hidden = true;
  main.querySelector(".cab").after(pestanas);
  document.getElementById("res").after(caja);

  let vista = "buscar", folio = 0, quien = "apoderado", tope = 48, turno = 0;
  const tieneDe = () => { const m = new Map(); drive.etiquetas.forEach(([id, f, que]) => { if (que) { if (!m.has(f)) m.set(f, new Set()); m.get(f).add(id); } }); return m; };
  const sueltas = () => { const con = new Set(drive.etiquetas.filter(e => e[2]).map(e => e[0])); return drive.fotos.filter(([id]) => !con.has(id) && !retiradas.has(id)).sort((a, b) => orden(a[1], b[1])); };
  const nombreDe = f => (drive.alumnos.find(a => a[0] === f) || [0, ""])[1];
  const pedirMinis = async ids => (await api({ hacer: "minisAdmin", ids })).minis;

  function contar() { $("nSueltas").textContent = drive && drive.alumnos ? " · " + num(sueltas().length) : ""; }
  window.addEventListener("drive", () => { pestanas.hidden = false; contar(); });

  /** Trae del servidor lo último guardado (primero termina de guardar lo pendiente). */
  async function refrescar() {
    await guardarYa();
    const r = await api({ hacer: "inicio" });
    if (r.ok) recibir(r);
    return r.ok;
  }
  async function ir(v) {
    vista = v; tope = 48;
    pestanas.querySelectorAll("button").forEach(b => b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    document.body.classList.toggle("en-vista", v !== "buscar"); caja.hidden = v === "buscar";
    if (v === "buscar") return;
    const mio = ++turno;
    caja.innerHTML = '<p class="vacio">Cargando lo guardado…</p>';
    try { await refrescar(); } catch (_) { if (mio === turno) caja.innerHTML = '<p class="vacio">Sin conexión. Toca la pestaña otra vez.</p>'; return; }
    if (mio !== turno) return;
    if (!drive.alumnos) { caja.innerHTML = '<p class="vacio">Para esta vista, reemplaza el contenido del archivo <b>FotosFiesta.gs</b> en Apps Script por el nuevo y publica una versión nueva.</p>'; return; }
    v === "familia" ? familia() : pintarSueltas();
  }
  pestanas.onclick = e => { const b = e.target.closest("[data-v]"); if (b) ir(b.dataset.v); };

  /* ---------- Ver como la familia ---------- */
  function familia() {
    caja.innerHTML = `<div class="dos">
      <nav class="lista" aria-label="Alumnos"><input type="text" id="fBuscar" placeholder="Buscar alumno" aria-label="Buscar alumno"><ul id="fLista"></ul></nav>
      <section class="panel"><div class="cuerpo" id="fVer"><p class="vacio">Elige un alumno para ver lo que ve su familia.</p></div></section></div>`;
    $("fBuscar").oninput = listaAlumnos;
    $("fLista").onclick = e => { const b = e.target.closest("[data-folio]"); if (b) { folio = +b.dataset.folio; listaAlumnos(); verAlumno(); } };
    listaAlumnos();
    if (folio) verAlumno();
  }
  function listaAlumnos() {
    const q = sinTildes($("fBuscar").value.trim()), m = tieneDe(), con = new Set(drive.selfies.map(s => s[0]));
    $("fLista").innerHTML = drive.alumnos.slice().sort((a, b) => orden(a[1], b[1])).filter(a => !q || sinTildes(a[1]).includes(q)).map(([f, n, curso]) =>
      `<li><button type="button" class="fila-al" data-folio="${f}" aria-current="${f === folio}"><span>${esc(n)}<small>${esc(curso)}${con.has(f) ? "" : " · sin selfie"}</small></span><span class="n">${m.get(f) ? m.get(f).size : 0}</span></button></li>`).join("") || '<li class="tit">Nadie con ese nombre.</li>';
  }
  async function verAlumno() {
    const de = folio, c = $("fVer");
    c.innerHTML = '<p class="vacio">Cargando…</p>';
    let r = null; try { r = await api({ hacer: "comoVe", folio: de }); } catch (_) {}
    if (de !== folio || !$("fVer")) return;
    if (!r || !r.ok) { c.innerHTML = '<p class="vacio">Sin conexión. Toca el alumno otra vez.</p>'; return; }
    pintarCelular(r, de);
  }
  function pintarCelular(r, de) {
    const c = $("fVer"), nombre = nombreDe(de), n = primero(nombre), alumno = quien === "alumno";
    const l = alumno ? r.fotos.filter(f => f.e === "a") : r.fotos, p = r.fotos.filter(f => f.e === "p").length, si = r.fotos.filter(f => f.e === "a").length;
    const nota = alumno ? (p ? `Hay ${plural(p, "foto tuya", "fotos tuyas")} esperando que tu apoderado ${p === 1 ? "la" : "las"} apruebe en su portal.` : l.length ? "" : "Todavía no hay fotos de la fiesta.")
      : !r.fotos.length ? `Todavía no encontramos a ${n} en las fotos del fotógrafo.` : p ? `${n} sale en ${plural(r.fotos.length, "foto", "fotos")}. Las que apruebes también las verá en su panel.` : `Aprobaste ${si} de ${r.fotos.length}. Toca una foto para verla, guardarla o cambiar tu decisión.`;
    c.innerHTML = `<div class="quien-ve"><h2>${esc(nombre)}</h2><div class="grupo-b"><button class="chico${alumno ? "" : " oro"}" type="button" data-q="apoderado">Como apoderado</button><button class="chico${alumno ? " oro" : ""}" type="button" data-q="alumno">Como alumno</button></div></div>
      <p class="previa">${r.visible ? "Las familias ya lo ven." : "Todavía no se muestra a las familias: solo lo ves tú."} Aquí están las fotos donde ${alumno ? "sale y su apoderado aprobó" : "sale"}. ${alumno ? "También ve las del resto que su apoderado autorizó." : "Más abajo, el apoderado ve además el resto de la fiesta."}</p>
      <div class="celular"><h3>${alumno ? "Tus fotos de la fiesta" : "Fotos de la fiesta"}</h3><p class="nota-cel">${esc(nota)}</p>
        ${!alumno && p ? `<p class="falso-boton">${p === 1 ? "Aprobar la foto" : "Aprobar las " + p}</p>` : ""}<div id="fGrilla"></div></div>`;
    c.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { quien = b.dataset.q; pintarCelular(r, de); });
    if (!l.length) return;
    const lista = GaleriaG30.deLaFiesta(l);
    GaleriaG30.rejilla($("fGrilla"), lista, { traer: pedirMinis, etiqueta: f => alumno ? "" : f.e === "p" ? "Por aprobar" : f.e === "o" ? "Oculta" : "✓", abrir: f => verComo(lista, f, de, n) });
  }
  function verComo(lista, f, de, n) {
    const sigue = lista[lista.indexOf(f) + 1], solo = () => avisar("Vista previa: este botón lo usa la familia"), acciones = [];
    if (quien === "apoderado") {
      if (f.e !== "a") acciones.push({ texto: "✓ Aprobar", clase: "oro", hacer: solo });
      acciones.push({ texto: "💾 Guardar", hacer: solo }, { texto: `Que ${n} no la vea`, hacer: solo }, { texto: `No es ${n}`, clase: "mal", hacer: solo });
    } else acciones.push({ texto: "💾 Guardar", clase: "oro", hacer: solo });
    if (sigue) acciones.push({ texto: "Siguiente →", hacer: cerrar => { cerrar(); verComo(lista, sigue, de, n); } });
    acciones.push({ texto: `Admin: quitársela a ${n}`, clase: "mal", hacer: async (cerrar, _, b) => {
      b.disabled = true;
      try { const r = await api({ hacer: "marcar", cambios: [[f.id, de, 0, 0, 0]] }); if (!r.ok) throw 0; estado = r.estado; drive.etiquetas.forEach(e => { if (e[0] === f.id && e[1] === de) e[2] = 0; }); cerrar(); avisar("Quitada: " + n + " ya no la ve"); listaAlumnos(); contar(); pintarMostrar(); verAlumno(); }
      catch (_) { avisar("Sin conexión: no se cambió nada"); b.disabled = false; }
    } });
    GaleriaG30.visor(f, { cargar: async () => (await api({ hacer: "vistaAdmin", id: f.id })).foto, acciones });
  }

  /* ---------- Sin asignar ---------- */
  const minis = new Map();
  function pintarSueltas() {
    const l = sueltas();
    caja.innerHTML = `<div class="panel"><div class="cab-panel"><div class="quien"><h2>${plural(l.length, "foto sin asignar", "fotos sin asignar")}</h2>
      <p>Hoy ninguna familia las ve. Toca una para asignarla a uno o más alumnos, aunque no se le vea la cara. Aquí caen también las que no buscaste y las propuestas que no confirmaste.</p></div></div>
      <div class="cuerpo"><div class="grilla" id="sGrilla"></div>${l.length > tope ? '<p style="text-align:center;margin-top:1.2rem"><button class="chico" type="button" id="sMas">Ver más fotos</button></p>' : l.length ? "" : '<p class="vacio">Todas las fotos tienen a alguien.</p>'}</div></div>`;
    $("sGrilla").innerHTML = l.slice(0, tope).map(([id, n]) => `<div class="cara"><button type="button" class="t" data-id="${id}" aria-label="${esc(n)}">${minis.has(id) ? `<img src="${minis.get(id)}" alt="">` : ""}</button><span class="eti">${esc(n.replace(/\.\w+$/, ""))}</span></div>`).join("");
    $("sGrilla").onclick = e => { const b = e.target.closest("[data-id]"); if (b) asignarFoto(b.dataset.id); };
    if ($("sMas")) $("sMas").onclick = () => { tope += 48; pintarSueltas(); };
    cargarMinis(l.slice(0, tope).map(x => x[0]));
  }
  let tandaMinis = 0;
  async function cargarMinis(ids) {
    const mia = ++tandaMinis, faltan = ids.filter(id => !minis.has(id));
    for (let i = 0; i < faltan.length && mia === tandaMinis; i += 8) {
      let r = {}; try { r = await pedirMinis(faltan.slice(i, i + 8)) || {}; } catch (_) { return; }
      Object.entries(r).forEach(([id, src]) => { minis.set(id, src); const b = caja.querySelector(`[data-id="${id}"]`); if (b && !b.firstChild) b.innerHTML = `<img src="${src}" alt="">`; });
    }
  }
  function asignarFoto(id) {
    document.querySelector(".visor")?.remove();
    const l = sueltas(), i = l.findIndex(x => x[0] === id), sigue = l[i + 1], nombre = (drive.fotos.find(x => x[0] === id) || ["", ""])[1], puestos = new Set();
    const v = document.createElement("div"); v.className = "visor"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Asignar foto");
    v.innerHTML = `<div class="arriba"><p><b>${esc(nombre)}</b> <span id="aQuien">· sin asignar</span></p><div class="grupo-b"><button class="chico" type="button" id="aQuitar">Quitar esta foto para todos</button><button class="chico" type="button" id="aCerrar">Cerrar</button></div></div>
      <div class="marco"><p class="vacio">Cargando la foto…</p></div>
      <div class="abajo"><input type="text" list="todos" id="aNombre" placeholder="Nombre del alumno" aria-label="Nombre del alumno" autocomplete="off"><button class="chico oro" type="button" id="aPoner">Asignar</button>${sigue ? '<button class="chico" type="button" id="aSigue">Siguiente foto →</button>' : ""}</div>
      <datalist id="todos">${drive.alumnos.map(a => `<option value="${esc(a[1])}">`).join("")}</datalist>`;
    document.body.append(v);
    const q = s => v.querySelector(s), cerrar = () => { v.remove(); contar(); if (vista === "sueltas") pintarSueltas(); };
    q("#aCerrar").onclick = cerrar;
    if (sigue) q("#aSigue").onclick = () => { v.remove(); contar(); pintarSueltas(); asignarFoto(sigue[0]); };
    api({ hacer: "vistaAdmin", id }).then(r => { q(".marco").innerHTML = r.ok ? `<img alt="Foto" src="${r.foto}" style="max-width:100%;max-height:100%;width:auto;height:auto;min-height:0;object-fit:contain">` : `<p class="vacio">${esc(r.msg)}</p>`; }).catch(() => { q(".marco").innerHTML = '<p class="vacio">Sin conexión.</p>'; });
    q("#aQuitar").onclick = async () => {
      if (!confirm("Ninguna familia ni alumno verá esta foto. ¿Quitarla?")) return;
      try { const r = await api({ hacer: "retirar", id, si: true }); if (r.ok) { retiradas.add(id); avisar("Foto quitada para todos"); cerrar(); } else avisar(r.msg); } catch (_) { avisar("Sin conexión: no se cambió nada"); }
    };
    const poner = async () => {
      const t = q("#aNombre").value.trim(), a = drive.alumnos.find(x => orden(x[1], t) === 0), b = q("#aPoner");
      if (!a) return avisar(t ? "Elige un nombre de la lista" : "Escribe el nombre");
      if (puestos.has(a[0])) return avisar("Ya está asignada a " + primero(a[1]));
      b.disabled = true; b.textContent = "Guardando…";
      try {
        if (!listas.has(id)) {   // falta la copia liviana que ven las familias
          const r = await pedir(await bajar(id), "foto", true), s = await api({ hacer: "subir", fotos: [{ id, ms: r.ms || 0, w: r.W, h: r.H, mini: await enBase64(r.mini), vista: await enBase64(r.vista) }] });
          if (!s.ok || !s.listas.includes(id)) throw 0;
          listas.add(id);
        }
        const r = await api({ hacer: "marcar", cambios: [[id, a[0], 2, 0, 0]] });
        if (!r.ok) throw 0;
        estado = r.estado; drive.etiquetas.push([id, a[0], 2, 0, 0]); puestos.add(a[0]); pintarMostrar(); contar();
        q("#aQuien").textContent = "· " + [...puestos].map(nombreDe).join(", "); q("#aNombre").value = ""; avisar("Asignada a " + primero(a[1]));
      } catch (_) { avisar("No se pudo guardar. Inténtalo de nuevo."); }
      b.disabled = false; b.textContent = "Asignar";
    };
    q("#aPoner").onclick = poner;
    q("#aNombre").onkeydown = e => { if (e.key === "Enter") poner(); };
    q("#aCerrar").focus();
  }
  addEventListener("keydown", e => { if (e.key === "Escape") { const c = document.querySelector(".visor #aCerrar"); if (c) c.click(); } });
})();
