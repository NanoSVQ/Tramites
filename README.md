# Trámites · CPEIS

App web instalable para preparar las comunicaciones habituales de un bombero de parque: incidencias de calendario, traslado y descontaminación de EPI, partes de baja o alta y pasos ante un accidente de trabajo.

**Herramienta personal, no oficial.** Funciona en iPhone y Android, también sin cobertura. Los datos se guardan solo en el móvil de cada usuario: no hay servidor, ni cuentas, ni estadísticas.

## Qué hace

| Trámite | Resultado |
|---|---|
| Incidencia de calendario | Correo redactado, listo para enviar desde tu app de correo |
| Traslado de EPI | Escrito «Expone / Solicita» en PDF con firma, y guía para presentarlo en Mi Oficina 2.0 |
| Descontaminación de EPI | Correo redactado con la lista de equipos y el parque de devolución |
| Baja / Alta IT | PDF del parte a partir de fotos o documentos, y guía para presentarlo |
| Accidente de trabajo | Qué hacer, teléfonos y centros con indicaciones para llegar |

Además: «Mis datos» con firma, modo pruebas, biblioteca de PDF del SIGRID, historial y lista de Upgrades.

## Publicarla en GitHub Pages

1. Sube todos los archivos a la raíz del repositorio.
2. En **Settings › Pages**, elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
3. En un par de minutos estará en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Instalarla en el móvil

- **iPhone:** abre el enlace en Safari › Compartir › «Añadir a pantalla de inicio». Instálala antes de rellenar «Mis datos»: la app instalada no ve lo guardado en Safari.
- **Android:** abre el enlace en Chrome › menú ⋮ › «Instalar aplicación».

## Cambiar teléfonos, correos o centros

Todo está en `config.js`. Los cierres temporales de un centro se ponen en `cierres` y la app avisa desde 7 días antes. Al publicar un cambio, actualiza también `VERSION` (formato AAAAMMDD).

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html`, `styles.css` | Página y estilos |
| `config.js` | Teléfonos, correos, centros y textos que cambian |
| `app.js` | Pantallas y lógica |
| `pdf.js` | Generador de PDF propio |
| `pdf.min.mjs`, `pdf.worker.min.mjs` | Visor de PDF: [PDF.js](https://mozilla.github.io/pdf.js/) 4.10.38, de Mozilla (licencia Apache 2.0) |
| `sw.js`, `manifest.webmanifest`, `*.png` | Instalación y uso sin cobertura |

## Límites conocidos

- Una web no puede adjuntar archivos y rellenar el destinatario a la vez. Si hay adjuntos, hay que pegar el destinatario en el correo.
- La app no sabe si un correo salió o si el portal aceptó una solicitud: «Enviados» recoge lo que marca el usuario.
- No recorta ni endereza las fotos de los partes. Para eso, escanea con Notas o Archivos en el iPhone y añade el documento.

## Privacidad

No subas al repositorio datos personales, firmas, partes médicos ni PDF internos del SIGRID. La página tiene bloqueado por configuración el envío de datos a otros servidores.

## Origen

Idea original de un compañero, que la hizo como app para iPhone. Esta versión está escrita desde cero.
