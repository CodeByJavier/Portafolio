# Jovian Code · Web de negocio

Web para vender páginas web a negocios. La idea: tus webs son **escaparates
de una calle de noche**. Cada tienda tiene su letrero de neón, una marquesina con luz LED y la
web dentro del cristal. Los clientes reales llevan el cartel «Abierto»; las
demos, «Maqueta». Después de la calle se hace de día: el resto de la página
es claro, plano y minimalista (tarjetas blancas, iconos simples).

HTML, CSS y JavaScript sin librerías. Las fuentes van dentro de la web: no
se cargan de Google, así que va más rápida y no hay problemas con el RGPD.

## Qué incluye

- **La calle.** Nueve escaparates (2 clientes reales y 7 maquetas). Los
  letreros se encienden con un parpadeo al verlos. Al pasar el ratón, la web
  se desplaza dentro del cristal, como si te asomaras. En el móvil las tiendas
  van una debajo de otra y la calle se recorre bajando.
- **Logo.** El Júpiter del logo de la cabecera gira despacio: el SVG va
  dentro del HTML (no como imagen) y el CSS desliza sus bandas.
- **El local vacío.** La llamada a la acción tiene forma de local con la
  persiana a medio subir.
- **Cómo funciona.** Cuatro tarjetas con icono.
- **Precios.** Un interruptor «Pago único / Mensual» enseña la Web Básica y la
  Web Completa en esa forma de pago (sin JavaScript se ven las cuatro
  tarjetas). Las mensuales van en azul noche y muestran también lo que suman
  los 12 meses de permanencia. Debajo, tienda online, mantenimiento y la
  explicación del dominio y el alojamiento. Cada precio
  sale sin IVA y, en pequeño, con IVA. Cada botón abre WhatsApp con un
  mensaje ya escrito sobre ese paquete.
- **Programa de recomendación** presentado como un vale recortable.
- **Preguntas frecuentes** con `<details>` nativo.
- Si el sistema tiene activado «reducir movimiento», no hay parpadeos ni
  animaciones. Sin JavaScript, todo se ve encendido.

## Páginas legales (pendiente antes de publicar)

`aviso-legal.html`, `privacidad.html` y `cookies.html` están enlazadas desde el
pie. Los datos que faltan salen **marcados en amarillo**: `[NIF]`,
`[Dirección]` y `[correo]`. Rellénalos cuando te des de alta como autónomo
(busca `class="todo"` en los tres archivos y quita esa etiqueta al rellenar).
No publiques la web definitiva con los huecos.

## Marca e ilustraciones

La marca es **Jovian Code** («jovian» = de Júpiter). El logotipo está en
`assets/img/` como SVG, con el texto ya convertido en trazos (se ve igual
aunque no carguen las fuentes):

- `logo.svg`: logo horizontal para fondo oscuro (el que usa la web).
- `logo-dark.svg`: el mismo para fondo claro.
- `logo-symbol.svg` / `logo-symbol-dark.svg`: solo el símbolo `<Júpiter>`.
- `favicon.svg` y `apple-touch-icon.png` (180 × 180): icono de la pestaña y
  del iPhone, con fondo azul noche para que se vea en pestañas claras.

Las ilustraciones salen de ChatGPT y están preparadas para la web (recortadas
y en WebP):

- `skyline-1100.webp` / `skyline-2140.webp`: la ciudad de la portada.
- `shopfront.webp`: la fachada de todas las tiendas. Se le borró el tubo del
  letrero para dibujarlo con CSS en el color de cada tienda.
- `garage.webp`: el local vacío con la persiana a medio subir.

El letrero, la web del escaparate y el cartel de la puerta se colocan encima
de la fachada con porcentajes medidos sobre el dibujo (ver `.shop__sign`,
`.shop__window` y `.shop__door` en el CSS). Si cambias la ilustración, hay que
volver a medirlos.

`og.jpg` (1200 × 630) es la imagen que se ve al compartir el enlace: logo,
titular y la ciudad.

Falta: la farola nueva (la actual está hecha con CSS).

## Datos que cambiarán

| Qué | Dónde |
|---|---|
| Número de WhatsApp | `js/script.js`, constante `WHATSAPP_NUMBER` (con 34 delante, sin espacios). Cambia todos los botones a la vez. |
| Teléfono visible | `index.html`, al final («o al 627 57 99 75»). |
| Precios | `index.html`: las tarjetas de `#precio`, la línea de la portada, el vale de `#recomienda` y las preguntas del IVA y del plan mensual. |
| Dirección final de la web | `index.html`, etiqueta `og:image`. Tiene que ser la dirección completa. |

## Añadir un escaparate nuevo

1. Haz tres capturas de la web:
   - De escritorio, de 1440 px de ancho, de la portada hacia abajo (unas tres
     pantallas). Guárdala en `.webp` a 720 y a 480 px de ancho: `nombre-720.webp`
     y `nombre-480.webp`.
   - De móvil, a 180 px de ancho: `nombre-movil.webp`.
   - Ponlas en `assets/shots/`.
2. En `index.html`, copia un `<li class="shop">` entero y cambia:
   - el nombre, el enlace y el texto del letrero;
   - los colores de `style="--neon: …; --wall: …"` (neón y pared);
   - las rutas de las imágenes y el número de la tienda.
3. Si es un cliente real, añade la clase `shop--real` y cambia el cartel a
   `<span class="shop__tag shop__tag--open">Abierto</span>`.

## La entrada del interruptor

La primera vez que alguien abre la web ve la calle a oscuras y un interruptor.
Al pulsarlo suena el clic y un zumbido eléctrico, la luz parpadea y aparece
la web (1,5 s). Hay un botón «Saltar» y también vale la tecla Escape.

- **Solo sale la primera vez:** el navegador lo recuerda en `localStorage`
  con la clave `jovian-intro-seen`. Para volver a verla, abre la web en una
  ventana de incógnito.
- **Por qué hay que pulsar:** los navegadores no dejan que una web suene sola
  al abrirse. El clic en el interruptor es lo que da permiso para el sonido.
- **Los sonidos** se generan con código (Web Audio): no hay archivos que
  descargar ni derechos que pagar. Si grabas los tuyos, ponlos en
  `assets/sounds/` y escribe sus rutas en `INTRO_SOUNDS`, al principio de la
  parte de la entrada en `js/script.js`.
- **Seguridad:** si `script.js` no llegara a cargar, la entrada se quita sola
  a los 4 segundos, para que nadie se quede atrapado a oscuras.

## Al cambiar el CSS o el JavaScript

En `index.html`, los archivos se cargan como `css/style.css?v=3` y
`js/script.js?v=3`. Cuando cambies alguno, sube ese número (`?v=4`…). Si no,
los navegadores que ya visitaron la web pueden seguir usando la versión vieja
que tienen guardada y la página se ve rota hasta que pasa la caché.

## Estructura

```
index.html
css/style.css
js/script.js
assets/fonts/   Big Shoulders Display (titulares y neones), Instrument Sans (texto), IBM Plex Mono (precios con IVA y etiquetas)
assets/shots/   capturas de cada web
assets/img/     favicon, silueta de la ciudad y la imagen para compartir
```

## Publicar

Las instrucciones están en [PUBLICAR.md](PUBLICAR.md).
