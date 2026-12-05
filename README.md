# KYNESIS — plantilla para GitHub Pages

Plantilla inicial de una plataforma audiovisual con catálogo por géneros y reproductor integrado mediante enlaces externos.

## Publicación en GitHub Pages
1. Sube el contenido de esta carpeta a la raíz de tu repositorio (o reemplaza los archivos de una carpeta dedicada).
2. En GitHub, abre Settings → Pages.
3. Selecciona la rama y la carpeta donde subiste `index.html`.
4. Abre la URL de GitHub Pages.

## Cómo agregar películas, series o anime
Edita `catalogos/catalogo.json`. Cada registro tiene esta estructura:

```json
{
  "id": "001",
  "titulo": "Nombre del título",
  "tipo": "Película",
  "generos": ["Acción", "Ciencia ficción"],
  "anio": "2026",
  "poster": "https://dominio.com/poster.jpg",
  "embedUrl": "https://drive.google.com/file/d/ID/preview",
  "descripcion": "Descripción opcional"
}
```

Valores admitidos en `tipo`: `Película`, `Serie`, `Anime`.
Puedes asignar varios géneros a un título. Los géneros disponibles están definidos en `app.js`.

## Enlaces compatibles
- Google Drive: usa el enlace compartido `/file/d/ID/view`; la página lo convierte a `/preview`.
- MEGA: usa `https://mega.nz/file/ID#CLAVE`; la página lo convierte a `/embed/`.
- YouTube: acepta enlaces `watch?v=` o `youtu.be`; se convierten a `/embed/`.
- Vídeo directo: URL HTTPS a un archivo MP4 u otro formato compatible con el navegador.

## Importante
- Los archivos alojados en Google Drive/MEGA deben permitir el acceso que requiere el reproductor. Un enlace privado, bloqueado, eliminado o limitado no funcionará.
- No todos los proveedores permiten reproducción dentro de un iframe. Prueba cada enlace antes de publicar el título.
- Esta plantilla incluye un registro de ejemplo vacío para mostrar el formato. Sustitúyelo por contenido que tengas derecho a distribuir.
- La plantilla es independiente; no contiene el código fuente original de Dragon Ball by DNX. Si quieres una adaptación exacta de ese proyecto, será necesario proporcionar su ZIP más reciente.

## Fuente de material

Carpeta de Google Drive utilizada como fuente de material para KYNESIS:

https://drive.google.com/drive/folders/1kGSDLYAFo4NZx2LPa7UhGkdOuJqrW-tb

Consultar esta carpeta para localizar el material que se incorporará al catálogo. Verificar los enlaces y permisos de reproducción antes de publicar cada título.

## Contenido incorporado

- **Apolo 11** — Película; géneros: Documental e Histórico.
- Reproducción mediante Google Drive (`/preview`). El archivo de Drive debe permitir el acceso a quienes visiten la página (por ejemplo, mediante la opción de compartir correspondiente).


## Tema visual
La versión actual utiliza una paleta cinematográfica de negro carbón, dorado y cobre.


## Fondo cinematográfico
La imagen `cinema-bg.jpg` se utiliza como fondo global de la página. Mantén este archivo junto a `index.html`, `style.css` y `app.js`.

## Géneros y límite del catálogo
La portada muestra Romance, Acción, Ciencia ficción y Drama. Los demás géneros se seleccionan desde el desplegable «Más géneros». La interfaz limita la visualización a los primeros 50 registros del catálogo.


## Catálogo actual

El catálogo incluye Apolo 11, El precio del mañana, Maléfica: Maestra del mal y Meteoro: La película (Speed Racer, 2008). La ficha de Meteoro utiliza un enlace de Google Drive en formato `/preview` y una miniatura del cartel.


### Película 006: Street Fighter (2026)

Se añadió como sexta película. El enlace MEGA compartido se convirtió al formato de inserción `https://mega.nz/embed/` y se registró en `catalogos/catalogo.json`. Géneros: Acción, Aventura y Artes marciales. Año: 2026. El póster utiliza una imagen promocional oficial publicada para la película.


## Enlaces personalizados de reproducción
Cada título tiene una dirección individual dentro de KYNESIS mediante `ver.html?id=ID`. Comparte esa dirección; el enlace de Google Drive o MEGA permanece dentro del catálogo y se carga en el reproductor. Para publicar en GitHub Pages, sube también `ver.html` junto con los archivos existentes.

Ejemplos (sustituye `TU-DOMINIO` por la URL real del sitio):
- `TU-DOMINIO/ver.html?id=apolo-11`
- `TU-DOMINIO/ver.html?id=el-precio-del-manana`
- `TU-DOMINIO/ver.html?id=malefica-maestra-del-mal`
- `TU-DOMINIO/ver.html?id=meteoro-2008`
- `TU-DOMINIO/ver.html?id=x-men-fenix-oscura`
- `TU-DOMINIO/ver.html?id=street-fighter-2026`

Al agregar nuevas películas, conserva el `id` único y se generará su enlace personalizado con el mismo patrón.
