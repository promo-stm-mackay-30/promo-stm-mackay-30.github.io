# Modo DJ

Consola web para el DJ de una fiesta. Recibe los pedidos y las dedicatorias que mandan las familias y los alumnos, los ordena por votos, controla la cuenta de Spotify del DJ y proyecta dedicatorias, trivia y videos en una segunda pantalla.

Se usó por primera vez en la Prom Party G'30 (16 de diciembre de 2026) y se separó del sitio de la promo el 22 de diciembre de 2026 para convertirlo en un producto que se pueda replicar en otros eventos. **Todavía depende del servidor de esa promo** y no se publica en el sitio (está excluido en `_config.yml`).

## Qué hace

| Parte | Qué permite |
| --- | --- |
| Cola | Pedidos ordenados por votos; marcar «sonando», «ya sonó», «no va» o devolver a la cola, con deshacer |
| Dedicatorias | Leerlas, marcarlas leídas u ocultarlas; proyectarlas en la pantalla con corazones |
| Reproductor | Conectar la cuenta Spotify Premium del DJ, poner pedidos, seguir la playlist del grupo y encolar sola la siguiente más votada |
| Trivia | Preguntas con alternativas o respuesta abierta; la respuesta aparece en la pantalla solo al revelarla |
| Videos | Videos del computador (quedan guardados en el navegador) o de YouTube, proyectados en la pantalla |
| Ritmo | Escucha la música por el micrófono y hace saltar el afiche de la pantalla con cada golpe del bajo. Hecho y probado con un micrófono simulado; aún no se usa en un evento real |
| Pantalla | Segunda ventana para el proyector: afiche con luces, auspiciadores, dedicatorias, trivia y videos |

## Archivos

| Archivo | Qué es |
| --- | --- |
| `dj.html` | La consola: ingreso con PIN y pestañas Cola, Dedicatorias, Ya sonaron, No van, Reproductor, Trivia y Videos |
| `dj-spotify.js` | Reproductor de Spotify (OAuth PKCE: el Client ID es público y no hay clave secreta) |
| `dj-trivia.js` | Preguntas de la trivia y su envío a la pantalla |
| `dj-ritmo.js` | Ritmo con el micrófono |
| `pantalla.html` | La pantalla de proyección; recibe todo desde `dj.html` por `postMessage` |
| `config.js` | Dirección del servidor (`API_URL`) |
| `estilo.css` | Estilos compartidos |
| `flyer.jpg`, `sp-*.png` | Afiche y logos de auspiciadores de la Prom Party G'30 |
| `musica.json` | Copia de la playlist del grupo (en el sitio de la promo la actualiza `scripts/playlist.py` cada 2 horas) |

## Qué necesita para funcionar

**1. Un servidor con dos acciones.** Todas las llamadas son `POST` a `API_URL` con un JSON enviado como texto (así el navegador no hace la consulta previa de CORS):

```
{ "accion": "...", "pin": "<PIN del DJ, solo al entrar>", "tk": "<sesión>", "como": "dj", ... }
```

| Acción | Envía | Responde |
| --- | --- | --- |
| `djLista` | nada más | `ok`, `tk` (sesión nueva, si corresponde), `cola`, `sonaron`, `dedicatorias`, `noVan`, `sonando`, `hora` |
| `djMarcar` | `id`, `estado`: `sonando`, `sono`, `novan`, `cola`, `leida` o `noleida` | `ok`, `msg` si falló, y las listas al día |

Cada canción o dedicatoria trae `id`, `t` (título), `a` (artista), `img` (portada `https`), `votos`, `tipo`, y en las dedicatorias `para`, `msg`, `leida` y `oculta`. Si la sesión no vale, el servidor responde `auth: false` o `permiso: false`; un servidor antiguo responde `msg: "Acción desconocida"`.

Hoy ese servidor es el Apps Script de la promo, cuyo código todavía no está en el repositorio (ver `antecedentes/fiesta-2026-12-16/backend/`).

**2. Spotify.** Una app en el panel de desarrolladores de Spotify (su Client ID va en `CLIENTE`, en `dj-spotify.js`), con la dirección exacta de `dj.html` en sus "Redirect URIs", y una cuenta Premium para el DJ.

**3. Un computador** con Chrome o Edge, ventanas emergentes permitidas (para la pantalla) y micrófono (para el ritmo).

## Cómo probarlo en un computador

```
cd producto-dj
python3 -m http.server 8000
```

Luego abre `http://localhost:8000/dj.html`. Para conectar Spotify, `http://localhost:8000/dj.html` tiene que estar en los Redirect URIs de la app. Ojo: `config.js` apunta al servidor real de la promo.

## Lo que hoy está fijo para la Prom Party G'30

Para replicarlo en otro evento hay que cambiar, en este orden:

1. `config.js`: la dirección del servidor.
2. Textos «Prom Party G'30» y «The Mackay School & St Margaret's» en `dj.html` y `pantalla.html`.
3. Imágenes: `flyer.jpg` (afiche y fondo de la pantalla) y los logos de auspiciadores en `pantalla.html`.
4. Spotify: `CLIENTE` en `dj-spotify.js` y la playlist por defecto (`7JvFh7KkQOaUfRyV11qppF`, dos veces en `dj.html`) y `musica.json`.
5. Las preguntas de `dj-trivia.js`.
6. Los nombres de lo que se guarda en el navegador, que terminan en `_g30` (`pin_dj_g30`, `sp_cola_g30`, `dj_videos_g30` y otros), para que dos eventos no se mezclen.

## Hoja de ruta

Sale de la bitácora de la fiesta (17 de diciembre de 2026):

1. **Configuración en un solo archivo** (evento, imágenes, auspiciadores, trivia, Spotify y servidor): la base para replicarlo.
2. **Servidor propio del producto**, independiente de la promo, con las dos acciones de arriba.
3. **Consola de dos lados:** un lado suena en la sala y el otro se pre-escucha por audífonos, con crossfade y botones grandes.
4. **Control remoto desde el celular**, emparejado con un código (pasa por el servidor: 1 a 3 segundos de demora).
5. **Ecualizador en la pantalla:** barras que bailan con la música, encima del afiche y de las dedicatorias.
6. **Videos en la nube** (Google Drive), para verlos desde cualquier computador.
7. **Modo video:** proyectar el video oficial de YouTube de la canción que suena (Spotify no entrega sus videos).
8. **Dedicatorias potenciadas:** con foto, canción que entra a la cola, reacciones y un resumen al cierre.
9. **Más entretención en la pantalla:** fotos en vivo, contador de asistentes, encuestas y trivia con votación desde el celular.
