# Indicadores del Parque | ZFLA

Portal estatico institucional para los indicadores de Gestion Humana de 2026. El informe analitico se construye en Power BI; este proyecto contiene solo la presentacion web.

## Abrir en local

Extrae el ZIP y abre `index.html` en el navegador. No requiere instalar dependencias. Tambien puede servir los archivos localmente con `python -m http.server 8000` desde esta carpeta y abrir `http://localhost:8000/`.

## Estructura

- `index.html`: encabezado, panoramica, espacio del informe y pie institucional.
- `styles.css`: identidad visual y adaptacion a distintos anchos.
- `config.js`: URL de insercion del informe Power BI.
- `app.js`: carga del informe si hay una URL de insercion valida.
- `assets/img/`: los logos y la panoramica proporcionados.

## Integracion Power BI

Cuando se disponga de un informe autorizado, editar `config.js` y colocar la URL HTTPS de insercion (solo el atributo `src` del iframe, no el iframe entero). Dejar las comillas. Guardar el archivo. El panel sustituye automaticamente el marcador inicial.

El portal no autentica usuarios ni protege los datos. Si se utiliza Publicar en la web, el informe y sus datos accesibles son publicos aunque se muestren dentro de esta pagina. Usar un modelo agregado, sin informacion personal o confidencial, y solicitar autorizacion antes de publicar. Una insercion segura puede requerir inicio de sesion y permisos/licencias de Power BI. El layout del informe en movil depende tambien del diseno realizado en Power BI.

## GitHub Pages

Crear un repositorio autorizado por la organizacion y subir el contenido de esta carpeta (no la carpeta contenedora). En Settings > Pages, seleccionar Deploy from a branch, rama main y / (root), y guardar. Usar solo material aprobado para publicacion. La configuracion del dominio institucional es opcional y requiere coordinacion con su administrador.

No se incluye un enlace de informe real ni se publica el portal en GitHub automaticamente.
