/* Motor de reconocimiento de caras. Corre dentro del navegador (en segundo plano) y nada sale del computador.
 * 1) YuNet encuentra las caras y sus 5 puntos (ojos, nariz, boca).  2) SFace convierte cada cara en 128 números para compararla. */
importScripts("ort.wasm.min.js");
const BASE = self.location.href.replace(/[^/]*$/, "");
ort.env.wasm.numThreads = 1;          // GitHub Pages no permite hilos compartidos: en su lugar la página abre varios motores
ort.env.wasm.wasmPaths = { mjs: BASE + "ort-wasm-simd-threaded.js", wasm: BASE + "ort-wasm-simd-threaded.wasm" };
ort.env.logLevel = "error";
const OPC = { executionProviders: ["wasm"], graphOptimizationLevel: "all", logSeverityLevel: 3 };
const motor = Promise.all([ort.InferenceSession.create(BASE + "detector.onnx", OPC), ort.InferenceSession.create(BASE + "rostros.onnx", OPC)]);

const CARA_MINIMA = 24;               // ancho en píxeles: más chica no alcanza para comparar
const PUNTOS = [[38.2946, 51.6963], [73.5318, 51.5014], [56.0252, 71.7366], [41.5493, 92.3655], [70.7299, 92.2041]];   // dónde quedan los ojos, nariz y boca en 112 x 112

function lienzo(ancho, alto) {
  const c = new OffscreenCanvas(ancho, alto), x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  return [c, x];
}

async function detectar(det, img, lado, minimo) {
  const W = img.width, H = img.height, mayor = Math.max(W, H), e = mayor < 640 ? 640 / mayor : Math.min(1, lado / mayor);
  const w = Math.max(32, Math.round(W * e / 32) * 32), h = Math.max(32, Math.round(H * e / 32) * 32);
  const [, x] = lienzo(w, h);
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, n = w * h, a = new Float32Array(3 * n);
  for (let i = 0, j = 0; i < n; i++, j += 4) { a[i] = d[j + 2]; a[n + i] = d[j + 1]; a[2 * n + i] = d[j]; }   // el detector espera azul, verde, rojo
  const r = await det.run({ input: new ort.Tensor("float32", a, [1, 3, h, w]) }), ex = W / w, ey = H / h, todas = [];
  for (const s of [8, 16, 32]) {
    const cols = w / s, cls = r["cls_" + s].data, obj = r["obj_" + s].data, caja = r["bbox_" + s].data, pt = r["kps_" + s].data;
    for (let i = 0; i < cls.length; i++) {
      const punt = Math.sqrt(Math.min(1, Math.max(0, cls[i])) * Math.min(1, Math.max(0, obj[i])));
      if (punt < minimo) continue;
      const c = i % cols, f = (i - c) / cols, bw = Math.exp(caja[i * 4 + 2]) * s, bh = Math.exp(caja[i * 4 + 3]) * s, puntos = [];
      for (let k = 0; k < 5; k++) puntos.push([(pt[i * 10 + 2 * k] + c) * s * ex, (pt[i * 10 + 2 * k + 1] + f) * s * ey]);
      todas.push({ punt, x: ((c + caja[i * 4]) * s - bw / 2) * ex, y: ((f + caja[i * 4 + 1]) * s - bh / 2) * ey, w: bw * ex, h: bh * ey, puntos });
    }
  }
  Object.values(r).forEach(t => t.dispose && t.dispose());
  todas.sort((p, q) => q.punt - p.punt);
  const quedan = [];
  for (const c of todas) {
    const repetida = quedan.some(o => {
      const iw = Math.min(c.x + c.w, o.x + o.w) - Math.max(c.x, o.x), ih = Math.min(c.y + c.h, o.y + o.h) - Math.max(c.y, o.y);
      return iw > 0 && ih > 0 && iw * ih / (c.w * c.h + o.w * o.h - iw * ih) > .3;
    });
    if (!repetida) quedan.push(c);
  }
  return quedan;
}

/** La cara enderezada y centrada en 112 x 112, igual que las que se usaron para entrenar el modelo. */
function enderezar(img, c) {
  let sx = 0, sy = 0, dx = 0, dy = 0;
  c.puntos.forEach((p, i) => { sx += p[0] / 5; sy += p[1] / 5; dx += PUNTOS[i][0] / 5; dy += PUNTOS[i][1] / 5; });
  let aa = 0, bb = 0, nn = 0;
  c.puntos.forEach((p, i) => { const u = p[0] - sx, v = p[1] - sy, U = PUNTOS[i][0] - dx, V = PUNTOS[i][1] - dy; aa += u * U + v * V; bb += u * V - v * U; nn += u * u + v * v; });
  const a = aa / nn, b = bb / nn;
  const [, x] = lienzo(112, 112);
  x.setTransform(a, b, -b, a, dx - (a * sx - b * sy), dy - (b * sx + a * sy));
  const m = Math.max(c.w, c.h), l = Math.max(0, Math.floor(c.x - m)), t = Math.max(0, Math.floor(c.y - m));
  const rw = Math.min(img.width, Math.ceil(c.x + c.w + m)) - l, rh = Math.min(img.height, Math.ceil(c.y + c.h + m)) - t;
  x.drawImage(img, l, t, rw, rh, l, t, rw, rh);
  return x.getImageData(0, 0, 112, 112).data;
}

async function huella(rec, img, c) {
  const d = enderezar(img, c), n = 112 * 112, a = new Float32Array(3 * n);
  for (let i = 0, j = 0; i < n; i++, j += 4) { a[i] = d[j]; a[n + i] = d[j + 1]; a[2 * n + i] = d[j + 2]; }
  const r = await rec.run({ data: new ort.Tensor("float32", a, [1, 3, 112, 112]) }), v = Float32Array.from(r.fc1.data);
  let s = 0; for (const q of v) s += q * q;
  s = Math.sqrt(s) || 1;
  for (let i = 0; i < v.length; i++) v[i] /= s;
  return v;
}

/** Recorte cuadrado con algo de contexto (pelo, hombros) para revisar a ojo. */
function recorte(img, c, lado) {
  const m = Math.min(Math.max(c.w, c.h) * 1.9, img.width, img.height);
  const l = Math.min(Math.max(0, c.x + c.w / 2 - m / 2), img.width - m), t = Math.min(Math.max(0, c.y + c.h * .55 - m / 2), img.height - m);
  const [z, x] = lienzo(lado, lado);
  x.drawImage(img, l, t, m, m, 0, 0, lado, lado);
  return z.convertToBlob({ type: "image/jpeg", quality: .82 });
}

/** Copia más liviana para los teléfonos: achica hasta "lado" y baja la calidad de a poco si pesa más que "tope". */
async function liviana(img, lado, calidad, tope) {
  const e = Math.min(1, lado / Math.max(img.width, img.height)), w = Math.round(img.width * e), h = Math.round(img.height * e), [z, x] = lienzo(w, h);
  x.drawImage(img, 0, 0, w, h);
  let b = await z.convertToBlob({ type: "image/jpeg", quality: calidad });
  while (b.size > tope && calidad > .61) { calidad -= .06; b = await z.convertToBlob({ type: "image/jpeg", quality: calidad }); }
  return b;
}

/** Hora en que se tomó la foto (la anota la cámara, en hora de Chile), en milisegundos. 0 si no viene o si no calza con la noche de la fiesta. */
const DESDE = Date.UTC(2026, 11, 16, 21), HASTA = Date.UTC(2026, 11, 17, 6);   // 16-12 18:00 a 17-12 03:00 en Chile (UTC-3)
async function horaDe(blob) {
  try {
    const v = new DataView(await blob.slice(0, 131072).arrayBuffer());
    if (v.getUint16(0) !== 0xffd8) return 0;
    for (let p = 2; p + 10 < v.byteLength;) {
      const marca = v.getUint16(p);
      if (marca === 0xffe1 && v.getUint32(p + 4) === 0x45786966) {
        const t = p + 10, le = v.getUint16(t) === 0x4949, u16 = o => v.getUint16(o, le), u32 = o => v.getUint32(o, le);
        const busca = (ifd, cual) => { for (let i = 0, n = u16(t + ifd); i < n; i++) if (u16(t + ifd + 2 + i * 12) === cual) return t + ifd + 2 + i * 12; return 0; };
        const x = busca(u32(t + 4), 0x8769), f = x && busca(u32(x + 8), 0x9003);
        if (!f) return 0;
        const q = String.fromCharCode(...new Uint8Array(v.buffer, t + u32(f + 8), 19)).match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)$/);
        const ms = q ? Date.UTC(+q[1], q[2] - 1, +q[3], +q[4] + 3, +q[5], +q[6]) : 0;
        return ms >= DESDE && ms <= HASTA ? ms : 0;
      }
      if ((marca & 0xff00) !== 0xff00 || marca === 0xffda) return 0;
      p += 2 + v.getUint16(p + 2);
    }
  } catch (_) {}
  return 0;
}

async function procesar(blob, modo, copias) {
  const [det, rec] = await motor, img = await createImageBitmap(blob);
  try {
    const W = img.width, H = img.height;
    let caras = await detectar(det, img, modo === "selfie" ? 960 : 1920, modo === "selfie" ? .6 : .72);
    if (modo === "selfie") caras = caras.sort((p, q) => q.w * q.h * q.punt - p.w * p.h * p.punt).slice(0, 2);
    const res = [];
    for (const c of caras) {
      const chica = c.w < CARA_MINIMA;
      res.push({ x: c.x / W, y: c.y / H, w: c.w / W, h: c.h / H, px: Math.round(c.w), emb: chica ? null : await huella(rec, img, c), img: chica || modo === "huella" ? null : await recorte(img, c, modo === "selfie" ? 240 : 176) });
    }
    const r = { W, H, caras: res };
    if (copias) { r.ms = await horaDe(blob); r.vista = await liviana(img, 1600, .8, 260000); r.mini = await liviana(img, 480, .74, 52000); }
    return r;
  } finally { img.close(); }
}

self.onmessage = async e => {
  const { id, blob, modo, copias } = e.data;
  try { self.postMessage({ id, ok: true, r: await procesar(blob, modo, copias) }); }
  catch (er) { self.postMessage({ id, ok: false, error: String(er && er.message || er) }); }
};
motor.then(() => self.postMessage({ listo: true }), er => self.postMessage({ listo: false, error: String(er && er.message || er) }));
