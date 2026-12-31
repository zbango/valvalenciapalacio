# Val Valencia Palacio · Cielo

Segunda edición del portafolio UGC de Val. La portada reacciona al movimiento del puntero y al desplazamiento. El corazón activa el atardecer.

## Ejecutar

Abre `index.html` directamente. También puedes iniciar un servidor local desde la raíz.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visita http://127.0.0.1:8000. No se necesitan dependencias ni claves.

Para entregar un único archivo que funcione sin conexión, ejecuta `python3 exportar.py`. El resultado es `Val.html`. Para la web utiliza los archivos separados, así el navegador carga los videos bajo demanda.

## Editar

- `index.html` incluye la estructura, los textos, el álbum y los enlaces de contacto.
- `style.css` controla la portada, los dos ambientes y las adaptaciones para móvil y movimiento reducido.
- `foil.js` dibuja el corazón y la estrella en WebGL. Incluye una alternativa SVG.
- `app.js` contiene el orden de los trabajos, sus títulos, los servicios y los controles.
- `media/` contiene el reel de 16 segundos, las diez piezas con sus portadas, las fotos, la música y las fuentes con sus licencias.

## Pruebas manuales

1. Activa el sonido, toca el corazón y reproduce el reel. Comprueba que la música de fondo se pausa durante el video y vuelve al cerrarlo.
2. Desliza el carrusel, prueba las flechas y abre las fotos desde la cuadrícula.
3. Elige **Quiero algo así** desde una pieza, completa la solicitud y comprueba que el mensaje conserva el título correcto.
4. Comprueba la portada en móvil, con movimiento reducido y sin WebGL.

La cotización solo prepara texto en el navegador. La persona que consulta decide si quiere enviarlo.

## Material

Las imágenes de Val proceden de su [portafolio de referencia](https://rutaexpress.my.canva.site/portafolio-ugc-val-valencia-palacio/). Esta edición incluye música instrumental original y dos cielos generados para la portada. Para incorporar las voces, sustituye los videos numerados del 0 al 9 por los correspondientes originales con audio, actualiza las duraciones y ajusta el aviso de la galería y las etiquetas de audio. Verifica los permisos de uso antes de lanzar el sitio.

