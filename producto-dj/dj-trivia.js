/* Trivia del Modo DJ: cada pregunta se muestra en la pantalla y después se revela la respuesta.
   [pregunta, alternativas (puede ir vacío), respuesta: número de alternativa (0 = A) o texto] */
(() => {
  const P = [
    ["¿Qué equipo ganó la última Eurocopa?", [], "España (2024)"],
    ["¿Cuánto dura normalmente un partido internacional de hockey césped?", ["40 minutos", "50 minutos", "60 minutos", "90 minutos"], 2],
    ["¿Cómo se llama la escuela de Harry Potter?", [], "Hogwarts"],
    ["¿Cómo se llama el elemento con el que se golpea la pelota en hockey?", ["Stick", "Bat", "Racket", "Puck"], 0],
    ["En rugby, ¿cómo se llama el lugar donde se marca el try?", ["Área de marca", "Círculo central", "Línea lateral", "Zona de saque"], 0],
    ["¿Qué animal tiene tres corazones?", ["Tiburón", "Pulpo", "Delfín", "Tortuga"], 1],
    ["¿Qué grupo de K-pop tiene como fandom a ARMY?", [], "BTS"],
    ["¿Qué país es famoso por los All Blacks?", ["Australia", "Inglaterra", "Nueva Zelanda", "Sudáfrica"], 2],
    ["¿Cuántos huesos tiene aproximadamente un adulto?", ["106", "206", "306", "406"], 1],
    ["Nombra los 4 equipos chilenos clasificados a la Copa Libertadores 2027", [], "Colo-Colo · Universidad de Chile · Coquimbo Unido · Everton"],
    ["¿De qué país viene el K-pop?", ["Japón", "China", "Corea del Sur", "Tailandia"], 2],
    ["¿Qué país inventó la pizza moderna?", ["Francia", "México", "Italia", "España"], 2],
    ["¿Qué tiene más teclas?", ["Un piano", "Un computador", "Un teléfono", "Un control remoto"], 1],
    ["¿Cuál es el océano más grande?", ["Atlántico", "Índico", "Ártico", "Pacífico"], 3],
    ["¿Qué animal es conocido por «reírse»?", ["Hiena", "León", "Oso polar", "Koala"], 0],
    ["¿Cuál es el ingrediente principal del guacamole?", ["Pepino", "Palta", "Espinaca", "Brócoli"], 1],
    ["¿Qué país ganó el Mundial de Rugby 2023?", [], "Sudáfrica"],
    ["¿Cuál es la capital del país donde se jugará el próximo Mundial de Rugby?", [], "Canberra (Australia, 2027)"],
    ["¿Quién lanzó la canción APT. junto a Bruno Mars?", ["BLACKPINK", "TWICE", "Rosé (solista)", "NewJeans"], 2],
    ["¿Quién es conocido como el rey del pop?", ["Justin Bieber", "Michael Jackson", "Bruno Mars", "Elvis Presley"], 1]
  ];
  let i = 0, enPantalla = "";   // "", "pregunta" o "respuesta"
  const resp = q => typeof q[2] === "number" ? "ABCD"[q[2]] + ") " + q[1][q[2]] : q[2];
  function mandar(revelar) {
    const q = P[i], m = { tipo: "trivia", n: i + 1, total: P.length, p: q[0], ops: q[1], correcta: revelar && typeof q[2] === "number" ? q[2] : -1, respuesta: revelar ? resp(q) : "" };
    const nueva = !abierta();
    if (nueva && !abrirProyeccion()) return mostrarToast("El navegador bloqueó la ventana de proyección. Permite las ventanas emergentes.", true);
    if (nueva) { setTimeout(() => enviar(m), 1200); mostrarToast("Toca la ventana nueva para activarla 📺"); } else enviar(m);
    enPantalla = revelar ? "respuesta" : "pregunta"; pintar();
  }
  function ir(n) { i = Math.max(0, Math.min(P.length - 1, n)); if (enPantalla) mandar(false); else pintar(); }
  function pintar() {
    const q = P[i];
    $("trNum").textContent = "Pregunta " + (i + 1) + " de " + P.length + (enPantalla ? " · en pantalla: " + enPantalla : "");
    $("trP").textContent = q[0];
    const ops = $("trOps"); ops.textContent = "";
    q[1].forEach((o, k) => ops.append(el("p", "tr-op" + (k === q[2] ? " bien" : ""), "ABCD"[k] + ") " + o)));
    $("trR").textContent = "Respuesta: " + resp(q);
    $("trAnt").disabled = i === 0; $("trSig").disabled = i === P.length - 1;
    Array.from($("trLista").children).forEach((b, k) => b.classList.toggle("actual", k === i));
  }
  $("trVerP").onclick = () => mandar(false);
  $("trVerR").onclick = () => mandar(true);
  $("trAnt").onclick = () => ir(i - 1);
  $("trSig").onclick = () => ir(i + 1);
  $("trFin").onclick = () => { if (abierta()) enviar({ tipo: "quitarTrivia" }); enPantalla = ""; pintar(); };
  P.forEach((q, k) => $("trLista").append(boton((k + 1) + ". " + q[0], "tr-item", () => { ir(k); window.scrollTo(0, 0); })));
  pintar();
})();
