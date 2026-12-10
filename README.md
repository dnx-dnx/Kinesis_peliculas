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


## Prueba experimental de TeraBox

Se agregó como sexto registro «Prueba TeraBox 006» con el enlace público proporcionado. El sitio intenta cargar la página compartida dentro del iframe del reproductor. TeraBox puede bloquear la inserción; el resultado debe comprobarse después de publicar en GitHub Pages.


### Integración experimental de TeraBox

El catálogo reconoce enlaces públicos de TeraBox y normaliza enlaces `/s/1...` al formato oficial `https://www.terabox.com/sharing/link?surl=...`. Esta conversión abre la página compartida, no crea una URL directa de vídeo. La reproducción embebida depende de las políticas de iframe de TeraBox. Para streaming MP4/HLS directo se requiere una integración API autorizada y un backend seguro con credenciales; no debe implementarse exponiendo secretos en GitHub Pages.


## Actualización de enlaces personalizados
Cada película se abre desde una página individual mediante `ver.html?id=ID`. Los enlaces originales de Google Drive o MEGA se mantienen en `catalogos/catalogo.json` y se cargan dentro del reproductor. Para publicar, sustituye los archivos de la carpeta `kynesis_edit` en la raíz que utiliza GitHub Pages.


## Actualización v19
- Se retiró la entrada experimental de FlixLat / Háblame.
- Se añadió la película 11: **El hechicero y la serpiente blanca** (2011).
- Título original: *The Sorcerer and the White Snake*.
- Géneros: Acción, Fantasía, Romance y Artes marciales.
- Fuente MEGA convertida al formato de inserción `/embed/`.
- No se añadieron dependencias externas ni servicios de terceros nuevos.
- La reproducción real del archivo debe verificarse en el sitio publicado; la validez del registro JSON no garantiza permisos ni disponibilidad del archivo MEGA.


## Actualización v20 — enlace individual y reproductor de la película 11
- Se conserva **El hechicero y la serpiente blanca** (2011) como película 11.
- Se guarda el enlace original MEGA y su versión `/embed/`.
- La ficha abre mediante `ver.html?id=el-hechicero-y-la-serpiente-blanca-2011`.
- El reproductor normaliza enlaces MEGA, Google Drive y YouTube, muestra los metadatos y permite copiar el enlace propio de KYNESIS.
- Se añade un enlace alternativo a la fuente original.
- No se incorporan CDN, bibliotecas, servidores ni dependencias externas nuevas.
- La reproducción real debe comprobarse en GitHub Pages: la estructura y la conversión del enlace no garantizan que el archivo MEGA esté disponible o permita reproducirse.


## Actualización v22 — miniatura de la película 11
- Se añadió el campo `poster` a **El hechicero y la serpiente blanca** (2011).
- La miniatura apunta a un cartel identificado de la película.
- No se modificaron las otras diez fichas ni el sistema de reproducción.
- La imagen se sirve desde Cinematerial; por tanto, la miniatura requiere conexión a ese proveedor externo. No se añadió ninguna biblioteca ni dependencia de ejecución.


## Actualización v23 — película 12
- Se añadió **El corazón de la bestia** (*Heart of the Beast*, 2026) como película 12.
- Géneros: Acción, Aventura, Drama y Thriller, según Paramount Pictures.
- Se agregó el enlace MEGA original y su conversión `/embed/`.
- Se añadió cartel de la película (incluido localmente en `assets/` cuando fue posible obtenerlo).
- Se conservaron las once películas anteriores y el reproductor existente.
- No se añadieron bibliotecas JavaScript, CDN ni servicios de reproducción externos.
- La reproducción real del archivo MEGA debe verificarse en GitHub Pages.


## Actualización v24 — película 13
- Se añadió **Resident Evil: Noche Cero** (2026) como película 13.
- Título original: *Resident Evil*. Géneros: Terror, Acción, Ciencia ficción y Suspenso, contrastados con Sony Pictures.
- Se incorporó el enlace MegaUp proporcionado y la contraseña indicada.
- Como MegaUp entrega una página de descarga y no una URL directa de video, KYNESIS muestra una pantalla de fuente externa con contraseña y botón para abrirla; no finge reproducirla en el iframe.
- Se conserva la URL individual: `ver.html?id=resident-evil-noche-cero-2026`.
- No se añadieron bibliotecas, CDN ni servicios externos nuevos; la imagen del cartel usa la URL oficial de Sony Pictures.
- La reproducción en línea dentro de KYNESIS queda pendiente de una URL directa de streaming autorizada.


## Actualización v25 — restauración de reproductores
- Se corrigió el CSS del panel externo: el atributo `hidden` ahora se respeta aunque el panel tenga estilos de presentación.
- Se restauró la ruta de reproducción original para todas las películas que no son MegaUp: `embedUrl` se normaliza para Google Drive, MEGA y YouTube y se carga en el iframe.
- Únicamente los registros identificados como MegaUp (película 13) muestran el panel de fuente externa.
- Se conservaron las 13 películas, sus identificadores y enlaces.
- Se comprobó la sintaxis JavaScript, la estructura JSON y la integridad del ZIP.


## Actualización v26 — motores de reproducción de código abierto

Se añadió un selector de motor para fuentes de vídeo directas y compatibles:
- **Movi Player** — archivos MKV y formatos/códecs modernos compatibles con su motor WebAssembly/WebCodecs.
- **Shaka Player** — streaming DASH y HLS.
- **HLS.js** — listas HLS/M3U8 en navegadores con Media Source Extensions; utiliza HLS nativo cuando corresponde.
- **Video.js** — interfaz alternativa para fuentes compatibles con HTML5.
- **HTML5 nativo** — motor de respaldo.

Los proyectos originales están publicados como código abierto:
- Movi Player: https://github.com/mrujjwalg/movi-player
- Shaka Player: https://github.com/shaka-project/shaka-player
- HLS.js: https://github.com/video-dev/hls.js
- Video.js: https://github.com/videojs/video.js

Los motores se cargan bajo demanda desde jsDelivr; por tanto, se requiere conexión a Internet para descargarlos la primera vez. No se copiaron las distribuciones compiladas dentro de este ZIP. Movi Player puede descargar recursos WebAssembly adicionales al utilizarse.

**Compatibilidad importante:** estos motores requieren una URL directa de vídeo/streaming (por ejemplo MP4, MKV, M3U8 o MPD). No convierten páginas de MEGA, Google Drive o MegaUp en archivos de vídeo directos. Las películas 1–12 conservan su reproducción original mediante los embeds de Drive/MEGA; MegaUp (película 13) continúa abriendo la fuente externa. El selector aparece únicamente cuando el registro contiene una fuente directa compatible.

Para fuentes HTTP remotas, la reproducción y búsqueda dentro del vídeo pueden depender de que el servidor permita CORS y solicitudes HTTP Range. La compatibilidad final también depende del navegador, dispositivo y códec. La integración del motor no garantiza que una URL externa esté disponible ni que el proveedor permita reproducirla.

No se modificaron los registros, identificadores, títulos ni enlaces del catálogo existente.


## Actualización v27 — televisión en directo y lista IPTV Movies
- Se añadió `en-vivo.html`, una pantalla independiente de reproducción en directo accesible desde la navegación principal.
- La página carga dinámicamente la lista M3U pública `https://iptv-org.github.io/iptv/categories/movies.m3u` del proyecto iptv-org; no se copia ni se congela el catálogo de canales dentro del ZIP.
- Se integra HLS.js para streams M3U8 y reproducción HTML5 nativa como alternativa cuando el navegador la admite.
- Controles en pantalla completa: canal anterior/siguiente, reproducir/pausar, volumen +/− y pantalla completa.
- Los controles generales se ocultan automáticamente después de unos segundos y se muestran al tocar la pantalla.
- El botón «Más canales» abre un panel semitransparente con los canales disponibles; tocar fuera del panel lo cierra. Cada canal se puede seleccionar para reproducirlo.
- El panel de imagen permite ajustar definición (realce por filtro de convolución), contraste, saturación y tono de color. Se oculta automáticamente después de unos segundos.
- Las URLs de canales se validan para aceptar únicamente HTTP/HTTPS. La lista y los logos se muestran como datos, no como HTML ejecutable.
- La página requiere conexión a Internet para descargar la lista, HLS.js y los streams.

**Limitaciones de fuentes externas:** la disponibilidad, los derechos de emisión, el geobloqueo, CORS, los encabezados requeridos y la compatibilidad de cada canal dependen de su proveedor. No todos los 739 canales listados en la documentación de iptv-org necesariamente estarán activos ni serán reproducibles desde un navegador. El número del listado puede cambiar con las actualizaciones del proyecto.

**Verificación realizada en este paquete:** sintaxis JavaScript de la página nueva, JSON del catálogo existente y estructura del ZIP. No fue posible descargar la lista M3U desde el entorno de trabajo para probar la reproducción real de canales; esa prueba debe realizarse al publicar en GitHub Pages o abrir la página con conexión.
