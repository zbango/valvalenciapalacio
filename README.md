# Val Valencia Palacio · Cielo

Edición comercial del portafolio UGC de Val. La portada reacciona al movimiento del puntero y al desplazamiento. El corazón activa el atardecer. La estrella y el rótulo «Pide un deseo» lanzan una lluvia de estrellas fugaces que funciona en ambos cielos. Con movimiento reducido, se muestran destellos fijos durante tres segundos.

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
- `foil.js` modela el corazón y la estrella en 3D con WebGL. Los reflejos cambian con la luz del cielo. Al activar la opción de reducir movimiento, la luz cambia sin giro. Si el dispositivo no admite WebGL, se muestran las imágenes `media/corazon.png` y `media/estrella.png`.
- `app.js` contiene el orden de los trabajos, sus títulos, los servicios y los controles. Las reseñas se recorren con flechas, teclado o gestos sobre el mensaje.
- `media/` contiene el reel de 16 segundos, las diez piezas con sus portadas, las fotos, la música y las fuentes con sus licencias.

## Pruebas manuales

1. Activa el sonido, toca el corazón y reproduce el reel. Comprueba que la música de fondo se pausa durante el video y vuelve al cerrarlo.
2. Desliza el carrusel, prueba las flechas y abre las fotos desde la cuadrícula.
3. Elige **Quiero algo así** desde una pieza, completa la solicitud y comprueba que el mensaje conserva el título correcto.
4. Comprueba la portada en móvil, con movimiento reducido y sin WebGL.
5. Comprueba que las seis capturas se ven completas. Toca una para ampliar, prueba el zoom y recorre las demás con las flechas o deslizando. Comprueba también el ciclo de la última a la primera.
6. En una cotización, modifica el mensaje y comprueba los enlaces de WhatsApp y correo antes de abrirlos.

La cotización prepara texto localmente. Al pulsar WhatsApp o correo, el navegador abre la aplicación elegida con el borrador. El visitante confirma el envío en esa aplicación. El formulario no almacena datos en un servidor. Los enlaces directos del pie y del inicio de la cotización abren cada canal sin un borrador.

La biografía de Val se conserva íntegra y está en `#val`. Las seis reseñas muestran directamente los archivos originales, disponibles en `media/resena-1.jpg` a `media/resena-6.jpg`. La imagen `resena-2.jpg` se interrumpe a mitad de frase en la fuente. Se conserva íntegra y su descripción accesible indica dónde termina. El proceso en `#proceso` es una propuesta de cinco pasos y se puede ajustar con Val. El número usa el prefijo de Colombia (+57) y el teléfono publicado en el portafolio.

## Material

Las imágenes de Val proceden de su [portafolio de referencia](https://rutaexpress.my.canva.site/portafolio-ugc-val-valencia-palacio/). Los diez videos de la galería conservan el audio de las piezas de Canva. El reel y la música de fondo usan la instrumental de Cielo. Los dos cielos se generaron para la portada. Verifica los permisos de uso antes de lanzar el sitio.

