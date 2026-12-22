# Prom Party G'30 · 16 de diciembre de 2026

La primera fiesta de la Generación 2030 de The Mackay School y St Margaret's (8° básico: 8A, 8B y 8C) fue el miércoles 16 de diciembre de 2026, desde las 20:00, en Patio 511, Reñaca. Todo el sistema (registro, pulseras, entrada, música, pantalla y fotos) funcionó con este sitio y una planilla de Google.

## La noche en cifras

| Qué | Resultado |
| --- | --- |
| Alumnos registrados | 123 (41 por curso) |
| Alumnos que asistieron | 116, el 94 % (8A: 40 · 8B: 39 · 8C: 37) |
| Staff | 18 credenciales; asistieron 10 (el primero entró a las 19:20) |
| Ritmo de entrada | 96 alumnos entraron entre las 20:00 y las 20:06; máximo 19 por minuto. Primer alumno 19:59, último 20:42 |
| Salidas escaneadas | 1 (22:35). Hubo 3 intentos de salida bloqueados entre las 00:36 y las 00:54 del 17 de diciembre |
| Quedaron marcados "Dentro" | 125 personas (115 alumnos y 10 staff): la salida casi no se registró en la puerta |
| Correos masivos | 1 campaña (9 de diciembre): 122 de 122 enviados |
| Música desde el portal | 33 peticiones: 29 canciones pedidas y 4 dedicatorias (2 quitadas por moderación) |
| Playlist del grupo | 100 canciones en Spotify, copiadas cada 2 horas a `musica.json` |
| Fotos de alumnos (portal de apoderados) | 89 subidas, para reconocer a cada alumno en la salida |
| Fotos en la galería del panel de alumnos | 11 subidas (9 visibles, 2 borradas) |
| Pulseras anuladas | 0 |

Cifras sacadas de la planilla "Promo G30/Registro" el 22 de diciembre de 2026.

## Cómo funcionaba

1. **Lista y registro.** El staff cargó la lista de alumnos. Cada familia se registró en `registro.html`: verificaba su teléfono, elegía al alumno y anotaba hasta tres personas autorizadas para retirarlo (con RUT). Recibía un correo de confirmación.
2. **Pulsera con QR.** Cada alumno recibió una pulsera impresa con un QR (un token único). El staff y los organizadores tenían su propia credencial (`credencial.html`).
3. **Portales.** Los apoderados entraban al portal (`apoderados.html`) con un código por correo o con huella/Face ID: revisaban los autorizados, subían la foto del alumno y pedían o dedicaban canciones. Los alumnos tenían su panel (`alumnos.html`) para subir fotos, etiquetar amigos escaneando su pulsera y pedir canciones.
4. **Puerta.** El staff entraba con PIN a `escaner.html`. En la entrada, el teléfono decidía al instante con la nómina descargada y el servidor confirmaba por detrás. En la salida, había que elegir quién retiraba y se podía verificar el carnet (RUT) del adulto.
5. **Durante la fiesta.** La portada mostraba "¡La fiesta comenzó!" y un enlace a la asistencia en vivo (`asistencia.html`, con plano del salón para el Admin). El DJ manejaba la música, las dedicatorias, la trivia y los videos desde `dj.html` y los proyectaba con `pantalla.html`.
6. **Modos.** El Admin podía iniciar la fiesta o un simulacro desde el panel de staff; la portada se abría al público recién a las 20:00 (pre-apertura).

## Páginas

| Página | Para qué servía |
| --- | --- |
| `index.html` | Portada: cuenta regresiva, canción del día, historia de la playlist, auspiciadores y accesos |
| `registro.html` | Registro de la familia: alumno y tres autorizados para el retiro |
| `apoderados.html` | Portal de apoderados: autorizados, foto del alumno, música, fotos después de la fiesta |
| `alumnos.html` | Panel de alumnos: fotos, etiquetas, pedidos y dedicatorias |
| `credencial.html` | Credencial digital de organizador, staff y alumnos (los datos viajan en el enlace) |
| `escaner.html` | Acceso de staff y Admin: puerta (entrada y salida), consultar pulsera, correos, lista, claves y PIN |
| `asistencia.html` | Asistencia en vivo para familias (con código) y plano del salón para el Admin |
| `dj.html` | Modo DJ: cola votada, dedicatorias, reproductor de Spotify, trivia y videos |
| `pantalla.html` | Pantalla de proyección: afiche, auspiciadores, dedicatorias, trivia y videos |
| `pase.html`, `pulsera.html`, `404.html` | Redirecciones de enlaces antiguos a la portada |

## Qué se usó

| Pieza | Para qué |
| --- | --- |
| GitHub Pages | Publicar el sitio (HTML, CSS y JavaScript sin frameworks) |
| Google Apps Script (aplicación web `/exec`) | El servidor: todas las páginas le hablan por `POST` con una `accion` (registro, escaneo, portal, música, fotos, correos) |
| Google Sheets ("Promo G30/Registro") | La base de datos; ver [planilla.md](planilla.md) |
| Google Drive | Las fotos, privadas, entregadas por el servidor solo a quien puede verlas |
| Correo desde Apps Script | Confirmaciones de registro, códigos de acceso y anuncios |
| Spotify | Playlist del grupo (leída por GitHub Actions con `scripts/playlist.py`) y reproductor del DJ (OAuth PKCE, cuenta Premium) |
| YouTube | Videos y transmisión en la pantalla y en la asistencia en vivo |
| html5-qrcode 2.3.8 y qrcode-generator 1.4.4 (cdnjs) | Leer los QR con la cámara y dibujar los QR de las credenciales |
| Google Fonts (Inter, Playfair Display) | Tipografías de la portada |
| WebAuthn | Entrar al portal y al panel de staff con huella o Face ID |
| IndexedDB | Guardar los videos del DJ en el computador |

La copia exacta del sitio está en [`sitio/`](sitio/). Su `config.js` apunta al servidor real: si se abre en un computador, usa los datos de verdad.

## Lo que funcionó y lo que no

**Funcionó bien:** la entrada fue rápida en el total (96 alumnos en 7 minutos), la pantalla proyectó bien el video de bienvenida y las dedicatorias fueron lo más celebrado de la noche.

**Problemas detectados:**

- **Entrada lenta en iPhone.** Safari no trae lector de QR nativo y el escáner decodifica cada cuadro en JavaScript. En Android fue más rápido.
- **Confirmación poco visible.** Quien escaneaba no veía de inmediato si el alumno podía pasar. Falta un aviso que tape toda la pantalla por unos segundos, y en iPhone no hay vibración.
- **Salida.** Casi no se registró: 1 salida escaneada y 3 bloqueadas. Hay que rediseñarla para un evento donde importa la rapidez.
- **Reproductor del DJ.** Pensado como lista de pedidos, no como consola: sin pre-escucha ni dos lados.
- **Videos.** Quedan guardados en un solo computador, no en la nube.

Ideas para después: pulseras NFC o Bluetooth, control remoto desde el celular, ecualizador en la pantalla, videos en la nube y más usos para las dedicatorias. El detalle de la evolución del Modo DJ está en [`producto-dj/`](../../producto-dj/).

## Pendientes

- **Código del servidor.** El código de Apps Script no está en este repositorio. Hay que copiarlo a [`backend/`](backend/) (ver las instrucciones ahí): sin él, el respaldo no está completo.
- **Cierre de salidas.** Las 125 personas que quedaron "Dentro" deben pasar a "Retirado" con hora 00:00 del 17 de diciembre y la nota "Cierre del evento (sin registro de salida)".
