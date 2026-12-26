# Prom Party G'30

Sitio de la Generación 2030 de The Mackay School y St Margaret's: <https://promo-stm-mackay-30.github.io/>.

La fiesta fue el 16 de diciembre de 2026. Ahora el sitio se está transformando en el **baúl de recuerdos** de esa noche, y mantiene los accesos de apoderados, alumnos, staff y administrador.

## Qué hay en este repositorio

| Ruta | Qué es | ¿Se publica? |
| --- | --- | --- |
| `index.html` | Portada | Sí |
| `apoderados.html` | Acceso de apoderados: baúl en una pantalla con las fotos de la fiesta, la foto de su cara, el panel del alumno y los datos | Sí |
| `alumnos.html` | Acceso de alumnos: baúl en una pantalla con las fotos de la fiesta, las que subió y donde lo etiquetaron | Sí |
| `escaner.html` | Acceso de staff y administrador | Sí |
| `reconocer.html`, `reconocer/` | Fotos de la fiesta para el Admin: lee las fotos del fotógrafo y las selfies desde el Drive, compara las caras en el navegador (no guarda datos faciales), se revisa y se decide cuándo las ven las familias. Licencias en `reconocer/LICENCIAS.txt` | Sí, pide PIN de Admin |
| `album.html` | Todas las fotos para el Admin: mostrarlas a las familias, destacar, cambiar de grupo, eliminar, devolver, presentar en pantalla y prepararlas (copias livianas y datos de caras sin nombre, que quedan en la planilla y se pueden borrar) | Sí, pide PIN de Admin |
| `historia.js`, `marco-g30.webp` | La noche como historia a pantalla completa (capítulos por hora, canciones privadas del Drive o melodía propia); la usan apoderados, alumnos y `album.html` | Sí |
| `fiesta.js` | Galería de todas las fotos para apoderados y alumnos: primero las del alumno, después el resto por grupos; autorizar, descargar, buscar con la selfie y ver el video de la noche | Sí |
| `config.js`, `estilo.css`, `atras.js`, `galeria.js`, `lector.js` | Piezas compartidas por las páginas | Sí |
| `musica.json` | Playlist del grupo, actualizada cada 2 horas por `.github/workflows/playlist.yml` | Sí |
| `registro.html`, `asistencia.html`, `credencial.html`, `dj.html`, `pantalla.html`, `pase.html`, `pulsera.html` | Redirecciones al inicio para enlaces antiguos | Sí |
| [`antecedentes/`](antecedentes/) | Respaldo y documentación de la fiesta: cómo resultó, qué se usó y copia exacta del sitio de esa noche | No |
| [`producto-dj/`](producto-dj/) | Modo DJ separado para convertirlo en producto | No |
| `scripts/` | Lector de la playlist de Spotify | No |

Lo que no se publica está excluido en `_config.yml`.

## Servidor

Las páginas usan una aplicación web de Google Apps Script (dirección en `config.js`) que guarda todo en la planilla "Promo G30/Registro" de la cuenta de la promo. Su código todavía no está en el repositorio: ver `antecedentes/fiesta-2026-12-16/backend/`.

## Lo que viene

1. Completar el baúl (`index.html`): la primera versión ya está; faltan las fotos y demás recuerdos.
2. Mejorar la interfaz de los accesos para la etapa de recuerdos.
3. Avanzar el Modo DJ según su hoja de ruta (`producto-dj/README.md`).
