# Taller de píxeles

Web para dibujar pixel art desde el móvil o el ordenador, animarlo y convertirlo en logos, stickers, GIF, vídeos y kits para redes sociales. Funciona entera en el navegador del usuario: no necesita servidor, base de datos ni cuentas.

Versión: la última publicada (15 de diciembre de 2026, artefacto versión 1795490907-82ad).

## Dónde está

- **Web:** https://youniverseslab.github.io/tallerdepixeles
- **Repositorio:** https://github.com/youniverseslab/tallerdepixeles (rama `main`; GitHub Pages la sirve desde la raíz). Para publicar un cambio basta con subirlo a `main`: en uno o dos minutos está en la web.
- Forma parte de **YOUNIVERSES Lab** y comparte dirección con las demás apps del Lab, así que también comparte el almacenamiento del navegador. Sus datos usan nombres propios (`pixeles-…` y la base `taller-pixeles`); su service worker solo borra sus propias cachés (`taller-pixeles-…`) y entran en la copia de seguridad de https://youniverseslab.github.io/copia.
- **Para retomarlo en otro chat:** lee también el `CONTEXTO.md` del repositorio privado `youniverseslab/projects-datos` (cómo se trabaja en el Lab) y, al terminar, actualiza la ficha de Taller de píxeles en PROjects (estado y siguiente paso).

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La estructura de la página y la lista de estilos y scripts |
| `css/` | `base` (colores de Claro y Oscuro), `tema-pixel` (tema Pixel) e `interfaz` (todo lo demás), en ese orden |
| `js/animar.js` | Animación automática (Rodar, Moneda, Botar, Flotar, Latir, Balancear, Temblar, Cruzar, Brillo, Colores) |
| `js/logo.js` | Fuentes pixel, texto con estilo, efectos, creador de logos, plantillas, stickers (también animados), kit de canal y ZIP |
| `js/tutorials.js` | Los 19 tutoriales en español e inglés |
| `js/i18n.js`, `js/i18n-en.js` | Cambio de idioma ESP / ENG y el diccionario en inglés |
| `js/` (resto) | La app, un archivo por función, en este orden: `iconos`, `tema` (temas y paletas), `estado`, `herramientas` (también color y fondo), `fotogramas` (también deshacer y reproducción), `boton-animar`, `texto-efectos` (también la capa flotante), `crear-logo` (también stickers y emotes), `proyectos` (también plantillas), `kit-canal` (también stickers animados), `compartir` (también instalar como app), `ayuda` (tutoriales y bienvenida), `capas` (también selección), `vista`, `dibujo`, `menu-importar` (también el ejemplo), `exportar`, `guardado` e `inicio` |
| `pixel.html` | Enlace antiguo de Pixel Edition: guarda el tema Pixel y abre `index.html` |
| `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png` | Instalación como app y uso sin conexión. **Si se añade o se renombra un archivo, hay que ponerlo en la lista de `sw.js` y subir su versión** (`taller-pixeles-vN`) |
| `donut_example.json` | El ejemplo del donut rodando (128×128, 24 fotogramas) |
| `favicon.png` | Icono de la pestaña |

## Cómo está organizado el código

Separado en archivos el 16/12/2026 sin cambiar nada de cómo se ve ni de cómo funciona (antes casi todo estaba en `index.html`).

- Los archivos de `js/` son scripts normales que comparten las variables, no módulos `import`/`export`: así se sigue abriendo con doble clic en `index.html`, sin servidor. Antes la app iba dentro de una función `(() => { … })()`; ahora sus nombres son globales. Se comprobó que no chocan con los de `animar.js`, `logo.js`, `tutorials.js` ni los de idioma. Tres coinciden con nombres del navegador (`frames`, `stop`, `origin`), sin efecto porque la app ya los usaba como suyos.
- **El orden importa:** `inicio.js` va siempre el último, porque arranca la app y lanza lo que va por detrás (registro del service worker y ajuste al cambiar el tamaño). Un archivo nuevo se añade antes de `inicio.js`, en `index.html` y en `sw.js`.
- **Tipografías** (desde el 20/12/2026, ya no se cargan de Google Fonts): Silkscreen y Atkinson Hyperlegible están en `fuentes/` y se declaran en `css/fuentes.css`. Son los mismos archivos y las mismas declaraciones que servía Google Fonts, comprobados byte a byte. Salen de los paquetes `@fontsource` de npm. Así la app no carga nada de fuera y sin conexión también se ve con su letra.
- **Paquete de itch.io:** tiene que llevar las carpetas `css/`, `js/` y `fuentes/` además de `index.html`.

## Funciones

- **Dibujo:** lápiz, goma, relleno, cuentagotas, formas en desplegable (línea, rectángulo, círculo, rellenas o no), trama, sombra, selección, texto y mover. Grosor de 1 a 6 px, espejo, cuadrícula y papel cebolla. Zoom y desplazamiento con dos dedos, y botón Centrar.
- **Lienzos** cuadrados, horizontales o verticales de 16 a 512 px, o el tamaño exacto que quieras.
- **Capas** (hasta 8): ocultar, ordenar, duplicar, unir y renombrar. Animar, Efectos, Texto y Mover trabajan solo en la capa marcada.
- **Seleccionar, copiar, cortar, mover, borrar y pegar**, también entre fotogramas. El trozo pegado se puede voltear.
- **Animación:** fotograma a fotograma, o automática con el botón Animar (10 movimientos con vista previa).
- **Logo:** nombre y segunda línea; forma (moneda, escudo, placa, hexágono, cinta o solo texto), icono, 9 colores metálicos y 4 letras.
- **Texto pixel** con acentos y ñ, 4 letras, tamaños ×1 a ×4, degradado, contorno y sombra.
- **Efectos de un toque:** contorno, sombra, relieve 3D, brillo, degradado, pegatina, quitar fondo, 8 colores y espejo.
- **Plantillas:** donut, moneda, escudo, galleta, personaje, corazón, bocadillo y rótulo.
- **Exportar:** GIF animado, vídeo (MP4 o WebM según el navegador), PNG y tira de fotogramas, a varios tamaños.
- **Stickers:** PNG o WebP de 512×512 con borde blanco; sticker animado para WhatsApp (WebP animado) y Telegram (WebM de hasta 3 s); kit de emotes para Twitch (28, 56, 112) y Discord (128).
- **Kit de canal:** foto de perfil (800×800), banner de YouTube (2560×1440), cabeceras de X (1500×500) y Twitch (1200×480) y marca de agua (150×150). Fondo con degradado pixelado (radial, lineal o liso), brillo detrás del logo, patrón y nombre del canal.
- **Mis proyectos:** guardar varios dibujos con nombre en el navegador.
- **Compartir para remezclar:** un enlace con el dibujo dentro (solo con la web publicada).
- **Temas** Claro, Oscuro y Pixel (tapete verde, madera y oro), **idioma ESP / ENG**, tutoriales y pantalla de bienvenida.
- **Instalable como app** en Android (Chrome) e iPhone (Safari → Añadir a pantalla de inicio), con uso sin conexión.

## Dónde se guardan los datos

Todo se queda en el navegador de cada usuario (IndexedDB y localStorage). Nada se envía a ningún servidor. Si el usuario borra los datos del navegador, pierde sus proyectos, así que conviene que exporte lo importante. Una copia de seguridad de todos los proyectos en un archivo está pendiente de estudiar.

## Compatibilidad

- Chrome, Edge y Samsung Internet (Android y ordenador): todo funciona.
- Safari (iPhone, iPad y Mac): todo salvo crear WebP. Los botones de WebP se ocultan solos y el PNG sirve en las apps de stickers. El vídeo sale en MP4 o WebM según la versión.
- Firefox: todo salvo algunos formatos de vídeo; el GIF siempre funciona.

## Comprobación automática

En cada subida, GitHub ejecuta `node scripts/comprobar.mjs` (`.github/workflows/comprobar.yml`). Revisa que el JavaScript no tenga errores de sintaxis (también el de dentro de los HTML), que los JSON se puedan leer y que existan los archivos a los que apuntan los HTML, los CSS, el manifest y la lista del service worker. Si algo falla, la subida sale con una ✗ roja y llega un correo. Se puede lanzar a mano antes de subir. Es el mismo script en todas las apps del Lab que lo usan.

## Licencia

El código de Taller de píxeles es software libre: puedes usarlo, estudiarlo, modificarlo y compartirlo bajo los términos de la [GNU General Public License, versión 3 o posterior](LICENSE). Si distribuyes una versión modificada, también debe ser software libre bajo la misma licencia y con su código disponible.

Copyright © 2026 YOUNIVERSES. El nombre, el logotipo y la marca YOUNIVERSES no forman parte de la licencia: no se pueden usar sin permiso (por ejemplo, para presentar como oficial una versión modificada).

Lo de terceros conserva su propia licencia:

- Tipografías de `fuentes/`: Atkinson Hyperlegible, Silkscreen (SIL Open Font License 1.1). El texto de cada licencia, con su autor, está en `fuentes/licencias/`.
