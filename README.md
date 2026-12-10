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
