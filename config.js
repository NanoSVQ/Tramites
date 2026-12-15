/* Trámites CPEIS · datos que cambian con el tiempo.
 * Para corregir un teléfono, un correo o un centro basta con editar este archivo.
 * No pongas aquí datos personales: los de cada usuario se guardan solo en su móvil.
 */
'use strict';
const VERSION = '20261215';

const CONFIG = {
  consorcio: 'Consorcio de Bomberos de la provincia de Sevilla',
  ciudadFirma: 'Sevilla',

  correos: {
    // Direcciones por defecto. Cada usuario puede cambiarlas en Ajustes sin tocar este archivo.
    calendario: 'incidenciascalendario@dipusevilla.es',
    epi: 'limpiezaepi@dipusevilla.es'
  },

  portal: {
    url: '',                                   // opcional: enlace directo a Mi Oficina 2.0
    ruta: 'Portal Provincial › Mi Oficina 2.0',
    generica: '13. Solicitud genérica de incidencias de personal',
    partes: '7. Presentación Partes Baja/Alta'
  },

  tramites: [
    { id: 'calendario', icono: 'calendario', titulo: 'Incidencia de calendario', sub: 'Comunicar un error o cambio en tu calendario' },
    { id: 'traslado', icono: 'traslado', titulo: 'Traslado de EPI', sub: 'Mover un equipo a otro parque' },
    { id: 'descontaminacion', icono: 'burbujas', titulo: 'Descontaminación de EPI', sub: 'Recogida y limpieza tras una intervención' },
    { id: 'it', icono: 'tirita', titulo: 'Baja / Alta IT', sub: 'Parte de baja, confirmación o alta' },
    { id: 'accidente', icono: 'botiquin', titulo: 'Accidente de trabajo', sub: 'Qué hacer, a quién llamar y dónde ir', urgente: true }
  ],

  telefonosCalendario: [
    { num: '649 091 853', txt: 'Gestión de calendario (L-V 9:00 a 13:00)' },
    { num: '085', txt: 'COEPS (desde la provincia de Sevilla)' },
    { num: '955 123 818', txt: 'COEPS (desde fuera de la provincia)' }
  ],

  telefonosAccidente: [
    { num: '112', txt: 'Emergencias' },
    { num: '900 269 269', txt: 'Fraternidad-Muprespa (24 h)' },
    { num: '954 935 900', txt: 'Fraternidad-Muprespa Sevilla (L-V 8-20 h)' }
  ],

  /* Direcciones y teléfonos contrastados el 15/12/2026 con fraternidad.com y quironsalud.com.
   * cierres: avisa en pantalla desde 7 días antes y mientras dure el cierre (fechas AAAA-MM-DD, ambas incluidas). */
  centros: [
    { nombre: 'Fraternidad-Muprespa Sevilla', horario: 'L-V 8-20 h', dir: 'Avda. Ramón y Cajal 35, 41005 Sevilla', tel: '954 935 900' },
    { nombre: 'Fraternidad-Muprespa Alcalá de Guadaíra', horario: 'L-V 8-15 h', dir: 'Ctra. Sevilla-Málaga km 6,3, Pol. Ind. La Red, 41500 Alcalá de Guadaíra', tel: '955 631 970',
      nota: 'Centro compartido con MC Mutual.', cierres: [{ desde: '2026-12-18', hasta: '2027-01-08' }] },
    { nombre: 'Fraternidad-Muprespa Osuna', horario: 'L-V 8-15 h', dir: 'Avda. de la Constitución 52-54, 41640 Osuna', tel: '954 810 900' },
    { nombre: 'Hospital Quirónsalud Sagrado Corazón', horario: 'Urgencias 24 h', dir: 'C/ Rafael Salgado 3, 41013 Sevilla', tel: '954 937 676',
      mapa: 'Urgencias Hospital Quirónsalud Sagrado Corazón, Avda. Manuel Siurot 47, 41013 Sevilla', nota: 'Entrada de Urgencias por Avda. Manuel Siurot 47-49.' },
    { nombre: 'Hospital Quirónsalud Infanta Luisa', horario: 'Urgencias 24 h', dir: 'C/ San Jacinto 87, 41010 Sevilla (Triana)', tel: '954 330 100' },
    { nombre: 'Hospital de Día Quirónsalud Ave María', horario: 'Confirma el horario por teléfono', dir: 'Avda. de la Palmera 53, 41013 Sevilla', tel: '954 937 676',
      nota: 'Es un hospital de día, no un servicio de urgencias.' }
  ],

  /* Huecos con nombre para los PDF del SIGRID. Los archivos los añade cada usuario en su móvil. */
  documentos: [
    { id: 'vehiculos', nombre: 'Normas de utilización de vehículos de traslado' },
    { id: 'incidencias', nombre: 'Procedimiento de notificación de incidencias de gestión de personal' },
    { id: 'accidente', nombre: 'Qué hacer en caso de accidente de trabajo' },
    { id: 'volante', nombre: 'Volante de solicitud de asistencia sanitaria (Fraternidad)' }
  ]
};

const PROMPT_ORIGINAL = `Un compañero ha creado una App que genera documentos para comunicaciones con el servicio de bomberos. Lo ha creado de forma que teniendo la app TestFlight, con un link, ya puedes tenerlo en el inicio del celular. Me gustaría transformarla en un repositorio de GitHub.

[Decisión] El código de TestFlight no es accesible: se reconstruye desde cero a partir de 11 capturas y un vídeo de la app.

[Decisión] Misma estructura y estética que Control vehicular, Check-list y Libro de incidencias: web instalable (PWA) en HTML + CSS + JS, publicada en GitHub Pages. Los datos se quedan en el móvil.

[Cambios del 15/12/2026] Cabecera con el logotipo, igual que en Libro de incidencias. Correo de gestión de calendario por defecto, modificable en Ajustes. Opción «Otro» para quien sale en el cuadrante de SIGRID con un apodo.`;

/* Aplica el tema antes de pintar (evita parpadeo) */
function aplicarTema(t) {
  let real = t || 'auto';
  if (real === 'auto') real = matchMedia('(prefers-color-scheme: dark)').matches ? 'noche' : 'claro';
  document.documentElement.setAttribute('data-tema', real);
}
(function () {
  let t = 'auto';
  try { t = JSON.parse(localStorage.getItem('tr.tema')) || 'auto'; } catch (e) { /* sin almacenamiento */ }
  aplicarTema(t);
})();
