# La planilla "Promo G30/Registro"

La base de datos de la fiesta es una planilla de Google de la cuenta de la promo (zona horaria America/Santiago). El servidor de Apps Script lee y escribe en ella. Aquí está su estructura, sin datos: nombres, RUT, teléfonos, correos y tokens de pulsera son datos personales de menores y sus familias, y no se copian a este repositorio.

| Hoja | Qué guarda | Columnas |
| --- | --- | --- |
| Cupos | Una fila por alumno o staff con cupo: registro, autorizados y presencia en la fiesta | fun (folio), Token, Estado, Alumno, Curso, Colegio, Apoderado, Tel apoderado, Email apoderado, Autorizado 1 a 3 (nombre y teléfono), Fecha registro, Presencia (`Fuera`, `Dentro`, `Retirado`), Hora ingreso, Hora retiro, Retirado por, Email enviado, RUT apoderado, RUT aut. 1 a 3 |
| Lista | La nómina original de cada curso | ID, Colegio, Curso, Alumno, Apoderado, Teléfono, Clave teléfono, Estado, Folio, Observación |
| Alumnos | Cuentas del panel de alumnos | Folio, Alumno, Curso, Colegio, Estado, Correo del alumno, Clave (cifrada), Código al apoderado (cifrado), Vence el código, Autorizado con código, Registrado, Último ingreso, Versión, Avisos por correo, Puede subir, Último aviso, Etiquetas vistas, Correo del apoderado, Token de pulsera, N.º pulsera |
| MovimientosPulsera | Cada escaneo en la puerta | Fecha y hora, Sesión, Token, Folio, Alumno, Curso, Colegio, Movimiento (`Entrada`, `Salida`, `Salida BLOQUEADA`), Retirado por, RUT retiro, Correo retiro |
| Movimientos | Bitácora de acciones del staff | Fecha y hora, Folio, Alumno, Acción, Detalle |
| Canciones | Pedidos y dedicatorias de música | ID, Fecha, Canción, Artista, Portada, Tipo (`Pedido`, `Dedicatoria`), Folio, Alumno, Mensaje, Votos (pulseras), Estado, Explícita, Sonó a las |
| Fotos | Galería del panel de alumnos | ID, Fecha y hora, Momento (ms), Folio autor, Autor, Curso, Mensaje, Estado, Archivo (Drive), Miniatura (Drive), Peso KB, Reportada por, Motivo, Envío |
| Etiquetas | Quién aparece en cada foto | Foto, Folio, Alumno, Momento (ms), Estado, Avisada |
| FotosAlumnos | Foto de cada alumno subida por su apoderado | Folio, Alumno, Curso, Colegio, Archivo (ID de Drive), Subida, Consentimiento del apoderado |
| Campanas | Anuncios masivos por correo | Fecha, Campaña, Asunto, Mensaje, Colegio, Curso, Total, Enviados, Estado |
| Envios | Cada correo de una campaña | Fecha, Campaña, Folio, Alumno, Apoderado, Correo, Estado, Detalle |
| HuellasPortal | Llaves de huella o Face ID (WebAuthn) | Correo (huella), Credencial, Llave pública, Tipo, Creada |
| PulserasAnuladas | Pulseras reemplazadas | Fecha y hora, Folio, Alumno, Token anulado, N.º pulsera, Anulada por, Estado |
| Simulacro | Escaneos del simulacro | Fecha y hora, Token, Pulsera, Alumno, Curso, Colegio, Movimiento |

Hay además tres hojas que el sistema no usa: `Sheet1` (vacía), `MovimeintosPulsera` (borrador vacío de MovimientosPulsera) y `VIajeUK` (de otro tema).
