# Código del servidor (Apps Script): pendiente de copiar

El servidor de la fiesta es una aplicación web de Google Apps Script (la dirección termina en `/exec` y está en `config.js`). Su código vive en la cuenta de Google de la promo y **no está en este repositorio**. Sin él, el respaldo no está completo y el Modo DJ no se puede replicar.

## Cómo copiarlo aquí

1. Con la cuenta de la promo, abre la planilla "Promo G30/Registro" → **Extensiones → Apps Script**. Si el proyecto no aparece ahí, búscalo en [script.google.com](https://script.google.com).
2. Por cada archivo del proyecto (por ejemplo `Código.gs`), copia todo su contenido.
3. Guárdalo en esta carpeta con el mismo nombre y extensión `.js` (por ejemplo `Codigo.js`), o pégalo en una conversación con Claude para que lo guarde.
4. Anota en este archivo qué versión estaba publicada (Implementar → Gestionar implementaciones).

## Antes de guardarlo

Revisa que el código no tenga claves escritas: PIN del staff o del Admin, contraseñas, claves de API o tokens. Si las tiene, reemplázalas por `"***"` en la copia. Si alguna vez se subieron a GitHub, cámbialas en el servidor.
