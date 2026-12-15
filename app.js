/* Trámites CPEIS · aplicación.
 * Todo ocurre en el móvil: no hay servidor. Textos y ajustes en localStorage; PDF y adjuntos en IndexedDB.
 * Comparte dominio (nanosvq.github.io) con otras apps: todas las claves empiezan por «tr.».
 */
'use strict';

/* ========== Utilidades ========== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('No se pudo guardar en el móvil', 'ko'); return false; } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const isoDe = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoy = () => isoDe(new Date());
const fechaDe = iso => { const [y, m, d] = String(iso).split('-').map(Number); return new Date(y, m - 1, d); };
const fCorta = iso => iso ? String(iso).split('-').reverse().join('/') : '';
const fLarga = d => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const esCorreo = s => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(String(s || '').trim());
const mayus = s => String(s || '').trim().toLocaleUpperCase('es');
const trim = s => String(s || '').trim();
const nombreArchivo = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '');
const peso = n => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

let tt;
function toast(msg, tipo = '') {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + tipo;
  clearTimeout(tt); tt = setTimeout(() => { t.className = 'toast'; }, 3200);
}

const TRAZOS = {
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4M12 13v2.600M12 17.600v.1"/>',
  traslado: '<path d="M4 9h14M14.500 5.500 18 9l-3.500 3.500M20 16H6M9.500 12.500 6 16l3.500 3.500"/>',
  burbujas: '<circle cx="9" cy="14" r="4.500"/><circle cx="16.500" cy="8" r="3"/><circle cx="17.500" cy="17.500" r="1.600"/><path d="M6 5.500v3M4.500 7h3"/>',
  tirita: '<rect x="2" y="8" width="20" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M12 10.200v.1M13.800 12v.1M12 13.800v.1M10.200 12v.1"/>',
  botiquin: '<rect x="3" y="7.500" width="18" height="12.500" rx="2.500"/><path d="M8.500 7.500V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.500M12 11v5.500M9.250 13.750h5.500"/>',
  tel: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
  mapa: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  doc: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>',
  foto: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 17 5-4.500 3.500 3L16 12l5 4.500"/>',
  camara: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.200" r="3.500"/>',
  carpeta: '<path d="M3 6.500A1.500 1.500 0 0 1 4.500 5H9l2 2.500h8.500A1.500 1.500 0 0 1 21 9v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18z"/>',
  basura: '<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',
  mas: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  girar: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L19.500 9M19.500 4v5h-5"/>',
  lapiz: '<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  copiar: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2"/><path d="M15.500 8.500V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.500a2 2 0 0 0 2 2h2.500"/>',
  enviar: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',
  compartir: '<path d="M12 15V3.500M8 7l4-3.500L16 7M6 11H5v9.500h14V11h-1"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TRAZOS[n] || ''}</svg>`;

/* ========== Almacén de archivos (IndexedDB) ========== */
const DB = (() => {
  const mem = {}; let p = null;
  const abrir = () => p || (p = new Promise(ok => {
    let r; try { r = indexedDB.open('tramites-cpeis', 1); } catch (e) { return ok(null); }
    r.onupgradeneeded = () => ['docs', 'borradores', 'pdfs'].forEach(s => r.result.createObjectStore(s, { keyPath: 'id' }));
    r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
  }));
  async function op(s, modo, fn, alt) {
    const db = await abrir(); if (!db) { mem[s] = mem[s] || new Map(); return alt(mem[s]); }
    return new Promise((ok, ko) => {
      const t = db.transaction(s, modo), r = fn(t.objectStore(s));
      t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error);
    });
  }
  return {
    get: (s, id) => op(s, 'readonly', o => o.get(id), m => m.get(id)),
    all: s => op(s, 'readonly', o => o.getAll(), m => [...m.values()]),
    put: (s, v) => op(s, 'readwrite', o => o.put(v), m => { m.set(v.id, v); }),
    del: (s, id) => op(s, 'readwrite', o => o.delete(id), m => { m.delete(id); })
  };
})();

/* ========== Estado ========== */
const DATOS0 = { trato: '', nombre: '', ap1: '', ap2: '', sigrid: 'ap1', apodo: '', dni: '', jefeTrato: 'D.', jefe: '', categoria: '', parque: '', turno: '', firma: '', pruebas: false, correoPruebas: '', tel: '', correo: '' };
const AJUSTES0 = { calendario: '', epi: '', portal: '' };
let D = Object.assign({}, DATOS0, load('tr.datos', {}));
let AJ = Object.assign({}, AJUSTES0, load('tr.ajustes', {}));
let ENV = load('tr.enviados', []);
let UP = load('tr.upgrades', []);
let BORR = load('tr.borradores', {});
let ED = null;             // copia en edición de «Mis datos»
const ADJ = {};            // adjuntos del trámite en curso: {tipo: [{id,name,type,buf,rot}]}
let DOCS = [];
let PREP = null;           // archivos ya generados, listos para compartir
const URLS = new Map();    // miniaturas

const correoCal = () => AJ.calendario || CONFIG.correos.calendario;
const correoEpi = () => AJ.epi || CONFIG.correos.epi;
const portal = () => AJ.portal || CONFIG.portal.url;
const esTram = id => CONFIG.tramites.find(t => t.id === id);

/* Quien sale en SIGRID va en mayúsculas; si es un apodo, se añade detrás del nombre */
const apodo = (d = D) => d.sigrid === 'otro' ? mayus(d.apodo) : '';
function nombreCompleto(d = D) { const n = nombrePropio(d), a = apodo(d); return n && a ? `${n} (en SIGRID: ${a})` : n; }
function nombrePropio(d = D) {
  const p = ['nombre', 'ap1', 'ap2'].map(k => k === d.sigrid ? mayus(d[k]) : trim(d[k])).filter(Boolean).join(' ');
  return p ? (d.trato ? d.trato + ' ' : '') + p : '';
}
const turnoTxt = () => { const t = trim(D.turno); return !t ? '' : /^turno/i.test(t) ? t : 'Turno ' + t; };
const faltanDatos = () => [['nombre', 'nombre'], ['ap1', 'apellidos'], ['categoria', 'categoría'], ['parque', 'parque'], ['turno', 'turno'], ['tel', 'teléfono']].filter(([k]) => !trim(D[k])).map(x => x[1]);

/* ---------- Borradores: sobreviven si el móvil cierra la app al abrir la cámara o el correo ---------- */
const NUEVO = {
  calendario: () => ({ texto: '' }),
  traslado: () => ({ origen: mayus(D.parque), destino: '', fecha: hoy() }),
  descontaminacion: () => ({ parque: mayus(D.parque), fecha: hoy(), devolver: 'mismo', destino: '', items: [''] }),
  it: () => ({ tipo: 'Baja', fecha: hoy(), escaner: true })
};
function borrador(t) {
  if (!BORR[t]) BORR[t] = NUEVO[t]();
  const b = BORR[t];
  if ((t === 'traslado' || t === 'descontaminacion') && b.fecha && b.fecha < hoy()) b.fecha = hoy();
  return b;
}
const guardaBorr = () => store('tr.borradores', BORR);
async function cargaAdj(t) { if (!ADJ[t]) { const r = await DB.get('borradores', t).catch(() => null); ADJ[t] = (r && r.files) || []; } return ADJ[t]; }
async function guardaAdj(t) {
  try { if (ADJ[t].length) await DB.put('borradores', { id: t, files: ADJ[t] }); else await DB.del('borradores', t); } catch (e) { /* siguen en memoria */ }
}
async function cierraBorrador(t) {
  (ADJ[t] || []).forEach(sueltaUrl); delete BORR[t]; ADJ[t] = []; PREP = null; guardaBorr(); await guardaAdj(t);
}
const urlDe = a => { const k = a.id; if (!URLS.has(k)) URLS.set(k, URL.createObjectURL(new Blob([a.buf], { type: a.type }))); return URLS.get(k); };
const sueltaUrl = a => { if (URLS.has(a.id)) { URL.revokeObjectURL(URLS.get(a.id)); URLS.delete(a.id); } };
const esFoto = a => /^image\//.test(a.type);

/* ========== Textos ========== */
const raya = '________';
const neg = (v, f = raya) => trim(v) ? `**${trim(v)}**` : f;
function textosTraslado(b) {
  const t = turnoTxt(), func = D.trato === 'Dña.' ? 'funcionaria' : 'funcionario';
  return {
    expone: [
      `A la atención del ${CONFIG.consorcio}.`,
      `Siendo ${func} de dicho Consorcio y parte de la plantilla del parque de ${neg(mayus(D.parque))}, con Jefe de Parque/Zona ${D.jefeTrato && trim(D.jefe) ? D.jefeTrato + ' ' : ''}${neg(D.jefe)}.`,
      `${neg(nombreCompleto())}${trim(D.dni) ? `, con DNI **${mayus(D.dni)}**` : ''}, perteneciente al ${t ? `**${t}**` : 'turno ' + raya}, con categoría de ${neg(D.categoria)} y teléfono de contacto ${neg(D.tel)}.`
    ],
    solicita: [`Se solicita el traslado de EPI del parque ${neg(mayus(b.origen))} al parque ${neg(mayus(b.destino))}, para la próxima guardia del día ${b.fecha ? `**${fCorta(b.fecha)}**` : raya}.`]
  };
}
const aHtml = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function bloqueDatos(parque) {
  return [['Nombre', nombrePropio()], ['Nombre en SIGRID', apodo()], ['DNI', mayus(D.dni)], ['Categoría', trim(D.categoria)], ['Parque', parque === undefined ? mayus(D.parque) : parque], ['Turno', turnoTxt().replace(/^turno\s*/i, '')], ['Teléfono', trim(D.tel)], ['Correo', trim(D.correo)]]
    .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
}
function correoDe(t, b) {
  const quien = nombreCompleto(), p = mayus(D.parque);
  if (t === 'calendario') return {
    para: correoCal(), asunto: ['Incidencia de calendario', quien, p && 'Parque de ' + p, turnoTxt()].filter(Boolean).join(' · '),
    cuerpo: `A la atención de Gestión de calendario:\n\n${trim(b.texto)}\n\nMis datos:\n${bloqueDatos()}\n\nUn saludo.`
  };
  const items = b.items.map(trim).filter(Boolean), pq = mayus(b.parque);
  return {
    para: correoEpi(), asunto: ['Descontaminación de EPI', pq && 'Parque de ' + pq, quien].filter(Boolean).join(' · '),
    cuerpo: `Solicito la recogida y descontaminación de los siguientes EPI:\n\n${items.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nRecogida en el parque: ${pq || raya}\nDevolución: ${b.devolver === 'otro' ? `llevar al parque ${mayus(b.destino) || raya}` : 'al mismo parque'}\nMi siguiente guardia: ${fCorta(b.fecha) || raya}\n\nMis datos:\n${bloqueDatos()}\n\nUn saludo.`
  };
}

/* ========== Imágenes ========== */
const cargaImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('imagen')); i.src = src; });
const aJpg = (cv, q) => new Promise((ok, ko) => cv.toBlob(async b => b ? ok(new Uint8Array(await b.arrayBuffer())) : ko(new Error('jpeg')), 'image/jpeg', q));
/* Iguala la luz del papel: divide cada punto por el brillo de su zona */
function aclarar(cv) {
  const w = cv.width, h = cv.height, c = cv.getContext('2d', { willReadFrequently: true });
  const sw = Math.max(8, Math.round(w / 40)), sh = Math.max(8, Math.round(h / 40));
  const m = document.createElement('canvas'); m.width = sw; m.height = sh;
  const mc = m.getContext('2d'); mc.imageSmoothingQuality = 'high'; mc.drawImage(cv, 0, 0, sw, sh);
  const md = mc.getImageData(0, 0, sw, sh).data; let lum = new Float32Array(sw * sh);
  for (let i = 0; i < lum.length; i++) lum[i] = .299 * md[i * 4] + .587 * md[i * 4 + 1] + .114 * md[i * 4 + 2];
  const pasa = max => { const o = new Float32Array(lum.length);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { let v = 0, n = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= sw || yy >= sh) continue;
        const L = lum[yy * sw + xx]; if (max) v = Math.max(v, L); else { v += L; n++; } }
      o[y * sw + x] = max ? v : v / n; } lum = o; };
  pasa(true); pasa(false);
  const im = c.getImageData(0, 0, w, h), d = im.data;
  for (let y = 0; y < h; y++) {
    const fy = Math.min(sh - 1.001, Math.max(0, (y + .5) / h * sh - .5)), y0 = fy | 0, ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(sw - 1.001, Math.max(0, (x + .5) / w * sw - .5)), x0 = fx | 0, tx = fx - x0, k = y0 * sw + x0;
      const bg = (lum[k] * (1 - tx) + lum[k + 1] * tx) * (1 - ty) + (lum[k + sw] * (1 - tx) + lum[k + sw + 1] * tx) * ty;
      const g = 1.28 / Math.max(45, bg) * 255, i = (y * w + x) * 4;
      d[i] = d[i] * g - 46; d[i + 1] = d[i + 1] * g - 46; d[i + 2] = d[i + 2] * g - 46;
    }
  }
  c.putImageData(im, 0, 0);
}
async function fotoLista(a, { max = 1900, escaner = false, q = .82 } = {}) {
  const img = await cargaImg(urlDe(a)), r = (a.rot || 0) % 4, W = img.naturalWidth, H = img.naturalHeight, e = Math.min(1, max / Math.max(W, H));
  const w = Math.round(W * e), h = Math.round(H * e), cv = document.createElement('canvas');
  cv.width = r % 2 ? h : w; cv.height = r % 2 ? w : h;
  const c = cv.getContext('2d', { willReadFrequently: escaner }); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.translate(cv.width / 2, cv.height / 2); c.rotate(r * Math.PI / 2); c.drawImage(img, -w / 2, -h / 2, w, h); c.setTransform(1, 0, 0, 1, 0, 0);
  if (escaner) aclarar(cv);
  return { w: cv.width, h: cv.height, pw: cv.width, ph: cv.height, el: cv, jpg: await aJpg(cv, q) };
}
let firmaCache = { src: '', img: null };
async function firmaLista() {
  if (!D.firma) return null;
  if (firmaCache.src === D.firma) return firmaCache.img;
  const i = await cargaImg(D.firma), cv = document.createElement('canvas'); cv.width = i.naturalWidth; cv.height = i.naturalHeight;
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(i, 0, 0);
  firmaCache = { src: D.firma, img: { w: cv.width, h: cv.height, pw: cv.width, ph: cv.height, el: cv, jpg: await aJpg(cv, .93) } };
  return firmaCache.img;
}

/* ========== Documentos generados ========== */
async function paginaTraslado(b) {
  const t = textosTraslado(b);
  return PDF.escrito({ expone: t.expone, solicita: t.solicita, lugarFecha: `${CONFIG.ciudadFirma}, a ${fLarga(new Date())}`, firma: await firmaLista() });
}
const archivo = (blob, name, type) => new File([blob], name, { type: type || blob.type || 'application/octet-stream' });
async function preparar(t) {
  const b = borrador(t), adj = await cargaAdj(t), fotos = adj.filter(esFoto), otros = adj.filter(a => !esFoto(a)), files = [];
  if (t === 'calendario' || t === 'descontaminacion') {
    let n = 0;
    for (const a of fotos) { const f = await fotoLista(a, { max: 1700 }); files.push(archivo(new Blob([f.jpg]), `foto_${++n}.jpg`, 'image/jpeg')); }
  } else {
    const pags = t === 'traslado' ? [await paginaTraslado(b)] : [];
    for (const a of fotos) pags.push(PDF.paginaFoto(await fotoLista(a, { escaner: t === 'it' && b.escaner })));
    const base = t === 'traslado' ? nombreArchivo(['Traslado_EPI', mayus(b.origen), mayus(b.destino) && 'a_' + mayus(b.destino), b.fecha].filter(Boolean).join('_')) : `Parte_${nombreArchivo(b.tipo).toLowerCase()}_${b.fecha}`;
    if (pags.length) files.push(archivo(PDF.crear(pags, { titulo: t === 'traslado' ? 'Traslado de EPI' : 'Parte de ' + b.tipo.toLowerCase() }), base + '.pdf', 'application/pdf'));
  }
  otros.forEach(a => files.push(archivo(new Blob([a.buf]), a.name, a.type)));
  return files;
}

/* ========== Piezas de pantalla ========== */
const volver = (h = '#/', t = 'Volver') => `<a class="volver" href="${h}">← ${t}</a>`;
const cabecera = (t, s = '') => `<div class="sec-head"><h1>${t}</h1>${s ? `<p class="lead">${s}</p>` : ''}</div>`;
const campo = (lab, html, err = '') => `<label class="field"><span>${lab}</span>${html}${err ? `<p class="error">${err}</p>` : ''}</label>`;
const fila = (cls, icono, cuerpo, extra = '') => `<${extra.startsWith('href') ? 'a' : 'button type="button"'} class="fila ${cls}" ${extra}>${ic(icono)}<span class="cuerpo">${cuerpo}</span></${extra.startsWith('href') ? 'a' : 'button'}>`;
const telefonos = l => l.map(t => fila('tel', 'tel', `<b>${t.num}</b><small>${esc(t.txt)}</small>`, `href="tel:${t.num.replace(/\s/g, '')}"`)).join('');
const filaDoc = (id, texto) => { const hay = DOCS.some(d => d.id === id);
  return hay ? fila('accion', 'doc', esc(texto), `data-act="doc-abrir" data-id="${id}"`) : `<label class="fila accion">${ic('doc')}<span class="cuerpo">${esc(texto)}<small>Sin añadir. Toca para elegir el PDF descargado del SIGRID.</small></span><input type="file" accept="application/pdf,.pdf" data-file="doc" data-id="${id}"></label>`; };
const banda = () => !D.pruebas ? '' : esCorreo(D.correoPruebas)
  ? `<a class="note info" href="#/datos"><b>Modo pruebas</b> · los correos van solo a ${esc(D.correoPruebas)}</a>`
  : `<a class="note err" href="#/datos"><b>Modo pruebas sin correo válido.</b> «${esc(D.correoPruebas) || 'vacío'}» no es una dirección completa. Toca para corregirla.</a>`;
const avisoDatos = () => { const f = faltanDatos(); return f.length ? `<a class="note info" href="#/datos"><b>Completa «Mis datos».</b> Falta: ${f.join(', ')}. Se escriben una vez y rellenan todos los trámites.</a>` : ''; };

function adjuntos(t, { titulo = 'Adjuntos', camara = false, pie = '' } = {}) {
  const l = ADJ[t] || [];
  return `<h2>${titulo}</h2><div class="card filas">
    ${l.map((a, i) => `<div class="fila">${esFoto(a) ? `<img class="thumb" alt="" src="${urlDe(a)}" style="transform:rotate(${(a.rot || 0) * 90}deg)">` : ic('doc')}
      <span class="cuerpo">${esFoto(a) ? (t === 'it' ? 'Página ' : 'Foto ') + (l.slice(0, i + 1).filter(esFoto).length) : esc(a.name)}<small>${peso(a.buf.byteLength)}</small></span>
      ${esFoto(a) ? `<button type="button" class="icon-btn" data-act="adj-girar" data-id="${a.id}" aria-label="Girar">${ic('girar')}</button>` : ''}
      <button type="button" class="icon-btn rojo" data-act="adj-quitar" data-id="${a.id}" aria-label="Quitar">${ic('basura')}</button></div>`).join('')}
    ${camara ? `<label class="fila accion">${ic('camara')}<span class="cuerpo">Hacer foto del papel</span><input type="file" accept="image/*" capture="environment" data-file="adj"></label>` : ''}
    <label class="fila accion">${ic('foto')}<span class="cuerpo">Añadir foto de la galería</span><input type="file" accept="image/*" multiple data-file="adj"></label>
    <label class="fila accion">${ic('carpeta')}<span class="cuerpo">Añadir documento de Archivos</span><input type="file" accept="application/pdf,image/*,.doc,.docx,.xls,.xlsx,.txt" multiple data-file="adj"></label>
  </div>${pie ? `<p class="hint">${pie}</p>` : ''}`;
}
const pieForm = (t, txt = 'Podrás revisarlo antes de enviar', off = false) => `<div class="pie-form"><button type="button" class="btn" data-act="siguiente" data-t="${t}" ${off ? 'disabled' : ''}>Siguiente</button><p class="hint">${txt}</p></div>`;
const segmento = (attr, ops, val) => `<div class="seg ${ops.length > 3 ? 'cuatro' : ''}">${ops.map(([v, l]) => `<button type="button" ${attr} data-v="${esc(v)}" class="${v === val ? 'on' : ''}" aria-pressed="${v === val}">${l}</button>`).join('')}</div>`;
const parques = () => `<datalist id="parques">${load('tr.parques', []).map(p => `<option value="${esc(p)}">`).join('')}</datalist>`;
const entrada = (b, k, extra = '') => `<input data-b="${k}" value="${esc(b[k])}" autocomplete="off" ${extra}>`;

/* ========== Pantallas ========== */
const V = {};
V.inicio = () => `${banda()}${avisoDatos()}
  <h1 class="sec-head">¿Qué necesitas?</h1>
  <div class="tram">${CONFIG.tramites.map(t => `<a href="#/t/${t.id}"><span class="tile ${t.urgente ? 'urg' : ''}">${ic(t.icono)}</span><span><b>${t.titulo}</b><small>${t.sub}</small></span><span class="flecha"></span></a>`).join('')}</div>`;

V.calendario = () => { const b = borrador('calendario');
  return `${volver()}${cabecera('Incidencia de calendario')}${banda()}
  <div class="card"><p>De lunes a viernes, de 9:00 a 13:00, llama a gestión de calendario y avisa a tu Jefe de Parque o Zona. Además, manda un correo a <b>${esc(correoCal())}</b> explicando la incidencia; tus datos, parque y turno se añaden solos.</p>
    <p><b>Solo si puede dejar un parque inoperativo en las 48 h siguientes</b>, avisa también al Mando de Guardia.</p>
    <p class="hint">Según el procedimiento del SIGRID de 17/09/2024.</p></div>
  <div class="card filas">${telefonos(CONFIG.telefonosCalendario)}${filaDoc('incidencias', 'Procedimiento de notificación de incidencias (SIGRID)')}</div>
  <h2>Incidencia</h2><div class="card"><textarea data-b="texto" aria-label="Incidencia" placeholder="Escribe aquí la incidencia…">${esc(b.texto)}</textarea></div>
  ${adjuntos('calendario')}${pieForm('calendario')}`; };

V.traslado = () => { const b = borrador('traslado'), t = textosTraslado(b);
  return `${volver()}${cabecera('Traslado de EPI')}${avisoDatos()}
  <div class="card"><p>No va por correo. Se presenta en <b>${CONFIG.portal.ruta} › ${CONFIG.portal.generica}</b>, adjuntando este escrito en PDF. Aquí se prepara y después te guío paso a paso.</p></div>
  <h2>Datos del traslado</h2><div class="card">
    ${campo('Del parque', entrada(b, 'origen', 'list="parques" autocapitalize="characters"'))}
    ${campo('Al parque', entrada(b, 'destino', 'list="parques" autocapitalize="characters" placeholder="Parque de destino"'))}
    ${campo('Próxima guardia', `<input type="date" data-b="fecha" value="${b.fecha}" min="${hoy()}">`)}${parques()}</div>
  <h2>Expone</h2><div class="card texto-escrito" id="txExpone">${t.expone.map(p => `<p>${aHtml(p)}</p>`).join('')}</div>
  <p class="hint">Lo que va en negrita sale de <a href="#/datos">Mis datos</a>. Si falta algo, queda una raya para escribirlo a mano.</p>
  <h2>Solicita</h2><div class="card texto-escrito" id="txSolicita">${t.solicita.map(p => `<p>${aHtml(p)}</p>`).join('')}</div>
  ${adjuntos('traslado', { pie: 'Las fotos se añaden como páginas al final del PDF.' })}
  <h2>Firma</h2><div class="card"><div class="firma">${D.firma ? `<img alt="Tu firma" src="${D.firma}">` : 'Sin firma'}</div>${D.firma ? '' : `<div class="row-btns"><a class="btn sec" href="#/datos">Añadir mi firma</a></div>`}</div>
  <h2>Vista previa</h2><button type="button" class="hoja" data-act="ver-pdf" aria-label="Abrir el PDF a pantalla completa"><canvas id="hoja"></canvas></button><p class="hint" style="text-align:center">Toca la hoja para ver el PDF a tamaño completo.</p>
  ${pieForm('traslado', 'Podrás revisarlo antes de presentarlo')}`; };

V.descontaminacion = () => { const b = borrador('descontaminacion');
  return `${volver()}${cabecera('Descontaminación de EPI')}${banda()}
  <div class="card"><p>Se envía un correo a <b>${esc(correoEpi())}</b> con tus datos, el parque y los equipos (tipo y cantidad). No hace falta escrito: vienen a recogerlo al parque.</p></div>
  <h2>Recogida</h2><div class="card">
    ${campo('Parque de recogida', entrada(b, 'parque', 'list="parques" autocapitalize="characters"'))}
    ${campo('Siguiente guardia', `<input type="date" data-b="fecha" value="${b.fecha}" min="${hoy()}">`)}
    <span class="label">Devolución</span>${segmento('data-act="set" data-k="devolver"', [['mismo', 'Al mismo parque'], ['otro', 'A otro parque']], b.devolver)}
    ${b.devolver === 'otro' ? campo('Llevar al parque', entrada(b, 'destino', 'list="parques" autocapitalize="characters" placeholder="Parque de destino"')) : ''}${parques()}</div>
  <h2>EPI a descontaminar</h2><div class="card">
    ${b.items.map((x, i) => `<div class="item-epi"><span>${i + 1}.</span><input data-item="${i}" value="${esc(x)}" aria-label="EPI ${i + 1}" autocomplete="off" placeholder="${i ? 'Tipo y cantidad' : 'Ej.: 1 chaquetón'}"><button type="button" class="icon-btn rojo" data-act="item-quitar" data-i="${i}" aria-label="Quitar EPI ${i + 1}">${ic('basura')}</button></div>`).join('')}
    <div class="row-btns"><button type="button" class="btn sec" data-act="item-mas">${ic('mas')}Añadir otro equipo</button></div></div>
  ${adjuntos('descontaminacion')}${pieForm('descontaminacion')}`; };

V.it = () => { const b = borrador('it'), n = (ADJ.it || []).length, fotos = (ADJ.it || []).some(esFoto);
  return `${volver()}${cabecera('Baja / Alta IT')}
  <div class="card"><p>Se presenta en <b>${CONFIG.portal.ruta} › ${CONFIG.portal.partes}</b>: eliges el tipo de parte y la fecha, y adjuntas el parte. No hace falta escrito.</p><p class="hint">Desde 2023 el parte también le llega a la empresa de forma automática.</p></div>
  <h2>Parte</h2><div class="card">${segmento('data-act="set" data-k="tipo"', [['Baja', 'Baja'], ['Confirmación', 'Confirmación'], ['Alta', 'Alta']], b.tipo)}
    ${campo('Fecha del parte', `<input type="date" data-b="fecha" value="${b.fecha}">`)}</div>
  ${adjuntos('it', { titulo: 'Documento', camara: true, pie: 'Obligatorio. Pon el papel en una mesa con luz y haz la foto desde arriba, sin sombras; puedes añadir varias páginas. En iPhone, si lo escaneas con Notas o Archivos, la hoja sale ya recortada: añádela luego como documento.' })}
  ${fotos ? `<div class="card"><label class="interruptor"><span>Aclarar como un escáner</span><input type="checkbox" role="switch" data-act-chk="escaner" ${b.escaner ? 'checked' : ''}></label></div>` : ''}
  ${pieForm('it', n ? 'Podrás revisarlo antes de presentarlo' : 'Primero haz la foto o añade el documento', !n)}`; };

V.accidente = () => { const h = hoy(), en = (iso, d) => { const x = fechaDe(iso); x.setDate(x.getDate() + d); return isoDe(x); };
  const aviso = c => (c.cierres || []).filter(x => h >= en(x.desde, -7) && h <= x.hasta).map(x => `<p class="note err cierre"><b>${h >= x.desde ? 'Cerrado ahora' : 'Cierra pronto'}:</b> del ${fCorta(x.desde)} al ${fCorta(x.hasta)}, según la web de la mutua.</p>`).join('');
  return `${volver()}${cabecera('Accidente de trabajo')}
  <div class="note err"><p><b>Urgencia vital o grave:</b> llama al 112 o ve al hospital más cercano. Después, tú o un familiar, avisad a Fraternidad-Muprespa.</p></div>
  <div class="card"><p><b>Resto de casos:</b> ve a un centro de Fraternidad-Muprespa o concertado. Si dudas a cuál, llama al teléfono de 24 h.</p>
    <p>Lleva siempre el <b>Volante de Solicitud de Asistencia</b>. Lo rellena la empresa: pídeselo a tu Jefe de Parque.</p>
    <p>Si no fuiste a la Mutua desde el principio, contacta con ellos después de la asistencia.</p></div>
  <div class="card filas">${telefonos(CONFIG.telefonosAccidente)}${filaDoc('accidente', 'Qué hacer en caso de accidente de trabajo')}${filaDoc('volante', 'Volante de solicitud de asistencia (Fraternidad)')}</div>
  <h2>Centros</h2><div class="card filas">${CONFIG.centros.map(c => `<div class="centro"><div><b>${esc(c.nombre)}</b><small class="hor">${esc(c.horario)}</small><small>${esc(c.dir)}</small>${c.nota ? `<small>${esc(c.nota)}</small>` : ''}</div>
    <a class="icon-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.mapa || c.nombre + ', ' + c.dir)}" aria-label="Cómo llegar a ${esc(c.nombre)}">${ic('mapa')}</a>
    <a class="icon-btn lleno" href="tel:${c.tel.replace(/\s/g, '')}" aria-label="Llamar a ${esc(c.nombre)}">${ic('tel')}</a>${aviso(c)}</div>`).join('')}</div>`; };

/* ---------- Revisar ---------- */
V.revisar = t => {
  const b = borrador(t), tr = esTram(t), vuelta = volver('#/t/' + t, 'Corregir');
  if (t === 'calendario' || t === 'descontaminacion') {
    const m = b.mail || (b.mail = correoDe(t, b)), para = D.pruebas ? D.correoPruebas : m.para, n = (ADJ[t] || []).length;
    const malo = !esCorreo(para);
    return `${vuelta}${cabecera('Revisa el correo', tr.titulo)}${banda()}${D.pruebas ? '' : avisoDatos()}
    <div class="card">
      ${campo('Para', `<input type="email" inputmode="email" data-m="para" value="${esc(para)}" ${D.pruebas ? 'disabled' : ''} autocomplete="off" autocapitalize="off" placeholder="correo@dipusevilla.es" class="${para && malo ? 'invalid' : ''}">`)}
      ${D.pruebas ? '' : '<p class="hint">Lo que cambies aquí vale solo para este correo. Si la dirección ha cambiado, guárdala en <a href="#/ajustes">Ajustes</a>.</p>'}
      ${campo('Asunto', `<input data-m="asunto" value="${esc(m.asunto)}" autocomplete="off">`)}
      ${campo('Mensaje', `<textarea class="alto" data-m="cuerpo">${esc(m.cuerpo)}</textarea>`)}</div>
    ${n ? `<h2>Enviar con ${n} adjunto${n > 1 ? 's' : ''}</h2><div class="card"><ol class="pasos">
        <li><b>Copia el destinatario</b><p>Al compartir archivos, el móvil no deja rellenarlo solo.</p><div class="dato"><span id="paraTxt">${esc(para) || '—'}</span><button type="button" class="icon-btn" data-act="copiar-para" aria-label="Copiar destinatario">${ic('copiar')}</button></div></li>
        <li><b>Comparte y elige tu app de correo</b><p>Van el mensaje y los adjuntos. Pega el destinatario en «Para».</p><button type="button" class="btn" data-act="compartir-correo" data-t="${t}" disabled>Preparando adjuntos…</button></li>
        <li><b>Cuando lo hayas enviado</b><p>Queda anotado en Enviados.</p><button type="button" class="btn sec" data-act="hecho" data-t="${t}">Ya lo he enviado</button></li></ol></div>`
    : `<button type="button" class="btn" data-act="abrir-correo" data-t="${t}">${ic('enviar')}Abrir en mi correo</button><p class="hint" style="text-align:center">Se abre tu app de correo con todo escrito. Tú le das a enviar.</p>
      <button type="button" class="btn sec" data-act="hecho" data-t="${t}">Ya lo he enviado</button>`}`;
  }
  const esIT = t === 'it', op = esIT ? CONFIG.portal.partes : CONFIG.portal.generica, avisos = [];
  if (!esIT) {
    const f = faltanDatos(); if (f.length) avisos.push(`Falta en Mis datos: ${f.join(', ')}. Quedará una raya.`);
    if (!trim(D.jefe)) avisos.push('Falta el nombre del Jefe de Parque/Zona. Quedará una raya.');
    if (!trim(b.destino)) avisos.push('Falta el parque de destino. Quedará una raya.');
    if (trim(b.destino) && mayus(b.destino) === mayus(b.origen)) avisos.push('El parque de origen y el de destino son el mismo.');
    if (b.fecha === hoy()) avisos.push('La próxima guardia es hoy. Comprueba que la fecha es correcta.');
    if (!D.firma) avisos.push('El escrito va sin firma.');
  }
  return `${vuelta}${cabecera(esIT ? `Parte de ${b.tipo.toLowerCase()}` : 'Presenta el escrito', esIT ? `Fecha del parte: ${fCorta(b.fecha)}` : tr.titulo)}
    ${D.pruebas ? '<div class="note info"><b>Modo pruebas.</b> Puedes guardar y revisar el PDF, pero no lo presentes en el portal.</div>' : ''}
    ${avisos.length ? `<div class="note info"><b>Antes de presentarlo</b><ul>${avisos.map(a => `<li>${a}</li>`).join('')}</ul></div>` : ''}
    <div class="card"><ol class="pasos">
      <li><b>Guarda el PDF en el móvil</b><p>Elige «Guardar en Archivos» para encontrarlo después.</p><div id="listaPrep" class="hint">Preparando…</div>
        <button type="button" class="btn" data-act="compartir-pdf" disabled>${ic('compartir')}Guardar PDF</button><button type="button" class="btn sec" data-act="ver-prep" disabled>Ver PDF</button></li>
      <li><b>Entra en ${CONFIG.portal.ruta}</b><p>Elige «${op}».</p>${portal() ? `<a class="btn sec" target="_blank" rel="noopener" href="${esc(portal())}">Abrir Mi Oficina 2.0</a>` : ''}</li>
      ${esIT ? `<li><b>Indica el tipo y la fecha</b><p>Tipo: ${esc(b.tipo)} · Fecha: ${fCorta(b.fecha)}</p></li>` : ''}
      <li><b>Adjunta el PDF y envía la solicitud</b><p>Búscalo en Archivos con el nombre de arriba.</p></li>
      <li><b>Anótalo como presentado</b><p>${esIT ? 'Solo se guarda el tipo y la fecha. El documento se borra de la app.' : 'Se guarda una copia del PDF en Enviados.'}</p><button type="button" class="btn sec" data-act="hecho" data-t="${t}">Ya lo he presentado</button></li></ol></div>`;
};

/* ---------- Documentos y enviados ---------- */
let buscaDoc = '';
V.docs = () => { const q = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const huecos = CONFIG.documentos.filter(h => !DOCS.some(d => d.id === h.id)).map(h => ({ ...h, falta: true }));
  const l = [...DOCS, ...huecos].filter(d => q(d.nombre).includes(q(buscaDoc))).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  return `${cabecera('Documentos SIGRID', 'Procedimientos y normas para consultar, también sin cobertura.')}
  <div class="card filas"><label class="fila accion">${ic('mas')}<span class="cuerpo">Añadir PDF descargado del SIGRID</span><input type="file" accept="application/pdf,.pdf" multiple data-file="doc"></label></div>
  <p class="hint">Descarga el PDF desde el SIGRID (se guarda en Archivos › Descargas) y añádelo aquí. Solo se guarda en este móvil.</p>
  <input type="search" id="buscaDoc" placeholder="Buscar documento" aria-label="Buscar documento" value="${esc(buscaDoc)}" autocomplete="off">
  <div class="card filas" id="listaDocs" style="margin-top:14px">${l.map(d => d.falta ? filaDoc(d.id, d.nombre)
    : `<div class="fila accion"><button type="button" class="fila" style="border:0;padding:0" data-act="doc-abrir" data-id="${d.id}">${ic('doc')}<span class="cuerpo">${esc(d.nombre)}<small>${peso(d.buf.byteLength)}</small></span></button><button type="button" class="icon-btn" data-act="doc-nombre" data-id="${d.id}" aria-label="Cambiar nombre">${ic('lapiz')}</button><button type="button" class="icon-btn rojo" data-act="doc-borrar" data-id="${d.id}" aria-label="Borrar">${ic('basura')}</button></div>`).join('') || '<div class="empty">Ningún documento con ese nombre.</div>'}</div>`; };

V.enviados = () => `${cabecera('Enviados', 'Lo que has marcado como enviado o presentado.')}
  ${ENV.length ? `<div class="card filas">${ENV.map(e => `<div class="fila"><button type="button" class="fila" style="border:0;padding:0" data-act="env-ver" data-id="${e.id}">${ic((esTram(e.tipo) || {}).icono || 'doc')}<span class="cuerpo"><b>${esc(e.titulo)}</b><small>${esc(e.detalle)}</small><small>${new Date(e.ts).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}${e.prueba ? ' · prueba' : ''}</small></span></button><button type="button" class="icon-btn rojo" data-act="env-borrar" data-id="${e.id}" aria-label="Borrar del historial">${ic('basura')}</button></div>`).join('')}</div>`
    : '<div class="card empty"><b>Todavía no has enviado nada</b>Cuando termines un trámite, quedará anotado aquí.</div>'}`;

/* ---------- Mis datos, ajustes, upgrades ---------- */
const subMenu = a => `<nav class="seg menu-seg" aria-label="Mis datos y ajustes">${[['datos', 'Mis datos'], ['ajustes', 'Ajustes'], ['upgrades', 'Upgrades']].map(([k, l]) => `<a href="#/${k}" class="${k === a ? 'on' : ''}" ${k === a ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
V.datos = () => { const e = ED || (ED = { ...D }), inp = (k, l, x = '') => campo(l, `<input data-d="${k}" value="${esc(e[k])}" ${x}>`);
  const malP = e.pruebas && !esCorreo(e.correoPruebas), malC = trim(e.correo) && !esCorreo(e.correo);
  return `${subMenu('datos')}${cabecera('Mis datos', 'Se guardan solo en este móvil y rellenan todos los trámites.')}
  <h2>Identificación</h2><div class="card"><span class="label">Tratamiento</span>${segmento('data-act="dato" data-k="trato"', [['', 'Ninguno'], ['D.', 'D.'], ['Dña.', 'Dña.']], e.trato)}
    ${inp('nombre', 'Nombre', 'autocomplete="given-name" autocapitalize="words"')}${inp('ap1', 'Primer apellido', 'autocomplete="off" autocapitalize="words"')}${inp('ap2', 'Segundo apellido', 'autocomplete="off" autocapitalize="words"')}
    <span class="label">¿Cuál sale en el cuadrante de SIGRID?</span>${segmento('data-act="dato" data-k="sigrid"', [['nombre', 'Nombre'], ['ap1', '1er apellido'], ['ap2', '2º apellido'], ['otro', 'Otro']], e.sigrid)}${e.sigrid === 'otro' ? inp('apodo', 'Nombre o apodo en SIGRID', 'autocomplete="off" autocapitalize="characters" placeholder="Tal como sale en el cuadrante"') : ''}<p class="sale" id="saleNombre">${esc(nombreCompleto(e))}</p>
    ${inp('dni', 'DNI <em>(opcional)</em>', 'autocomplete="off" autocapitalize="characters"')}</div>
  <h2>Destino</h2><div class="card">${inp('categoria', 'Categoría', 'autocomplete="off" placeholder="Bombero, Jefe de dotación…"')}${inp('parque', 'Parque', 'autocomplete="off" autocapitalize="words"')}${inp('turno', 'Turno', 'autocomplete="off" placeholder="Turno 2"')}
    <span class="label">Jefe de Parque/Zona</span>${segmento('data-act="dato" data-k="jefeTrato"', [['', 'Ninguno'], ['D.', 'D.'], ['Dña.', 'Dña.']], e.jefeTrato)}${inp('jefe', 'Nombre del Jefe de Parque/Zona', 'autocomplete="off" autocapitalize="words"')}</div>
  <h2>Contacto</h2><div class="card">${inp('tel', 'Teléfono', 'type="tel" autocomplete="tel"')}${inp('correo', 'Correo', `type="email" autocomplete="email" autocapitalize="off" class="${malC ? 'invalid' : ''}"`)}${malC ? '<p class="error">Revisa el correo: falta algo.</p>' : ''}</div>
  <h2>Firma</h2><div class="card"><div class="firma">${e.firma ? `<img alt="Tu firma" src="${e.firma}">` : 'Sin firma'}</div>
    <div class="row-btns"><button type="button" class="btn sec" data-act="firma-dibujar">${e.firma ? 'Volver a firmar' : 'Dibujar'}</button><label class="btn sec accion">Elegir imagen<input type="file" accept="image/png,image/jpeg" data-file="firma"></label>${e.firma ? '<button type="button" class="btn peligro" data-act="firma-quitar">Quitar</button>' : ''}</div>
    <p class="hint">Se pone sola en todos los escritos. Si eliges una imagen, mejor sobre fondo blanco o transparente.</p></div>
  <h2>Pruebas</h2><div class="card"><label class="interruptor"><span>Modo pruebas</span><input type="checkbox" role="switch" data-d-chk="pruebas" ${e.pruebas ? 'checked' : ''}></label>
    ${e.pruebas ? inp('correoPruebas', 'Correo para las pruebas', `type="email" autocapitalize="off" autocomplete="off" class="${malP && e.correoPruebas ? 'invalid' : ''}"`) + `<p class="error" id="errPruebas" ${malP && e.correoPruebas ? '' : 'hidden'}>Dirección incompleta: comprueba que lleva la @.</p>` : ''}
    <p class="hint">Mientras esté activado, los correos van solo a esa dirección y no a los destinatarios reales.</p></div>
  <button type="button" class="btn peligro" data-act="datos-vaciar">${ic('basura')}Borrar todos mis datos</button>
  <div class="guardar"><div class="row-btns"><button type="button" class="btn sec" data-act="datos-cancelar">Cancelar</button><button type="button" class="btn" data-act="datos-guardar" style="min-height:48px">Guardar</button></div></div>`; };

let avisoInstalar = null;
const instalada = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const porDefecto = k => AJ[k] ? `<p class="hint">Cambiado por ti. Por defecto: ${esc(CONFIG.correos[k])}. Para volver a él, deja el campo vacío y guarda.</p>` : '';
V.ajustes = () => { const tema = load('tr.tema', 'auto');
  return `${subMenu('ajustes')}${cabecera('Ajustes')}
  <div class="card"><h2>Instalar en el inicio</h2>${instalada() ? '<p>Abierta como aplicación instalada.</p>' : `<p><b>iPhone:</b> Safari › Compartir › «Añadir a pantalla de inicio».<br><b>Android:</b> menú ⋮ de Chrome › «Instalar aplicación».</p><p class="hint">En iPhone, instálala antes de rellenar Mis datos: la app instalada no ve lo que guardaste en Safari.</p>${avisoInstalar ? '<div class="row-btns"><button type="button" class="btn" data-act="instalar">Instalar en este dispositivo</button></div>' : ''}`}</div>
  <div class="card"><h2>Destinatarios</h2>${campo('Gestión de calendario', `<input type="email" data-aj="calendario" value="${esc(correoCal())}" autocapitalize="off" autocomplete="off" placeholder="${esc(CONFIG.correos.calendario)}">`)}${porDefecto('calendario')}${campo('Limpieza de EPI', `<input type="email" data-aj="epi" value="${esc(correoEpi())}" autocapitalize="off" autocomplete="off" placeholder="${esc(CONFIG.correos.epi)}">`)}${porDefecto('epi')}
    ${campo('Enlace a Mi Oficina 2.0 <em>(opcional)</em>', `<input type="url" inputmode="url" data-aj="portal" value="${esc(portal())}" autocapitalize="off" autocomplete="off" placeholder="https://…">`)}<div class="row-btns"><button type="button" class="btn sec" data-act="aj-guardar">Guardar</button></div></div>
  <div class="card"><h2>Apariencia</h2>${segmento('data-act="tema"', [['auto', 'Automático'], ['claro', 'Claro'], ['noche', 'Noche']], tema)}</div>
  <p class="hint">Versión ${VERSION} · Herramienta no oficial, hecha por compañeros.</p>`; };
V.upgrades = () => `${subMenu('upgrades')}${cabecera('Upgrades', 'Ideas y preguntas para próximas versiones.')}
  <div class="card"><textarea id="upTxt" aria-label="Nueva idea" placeholder="Ej.: añadir permuta de guardias…" style="min-height:90px"></textarea><div class="row-btns"><button type="button" class="btn" data-act="up-mas" style="min-height:48px">Añadir</button><button type="button" class="btn sec" data-act="up-exportar">Exportar TXT</button></div></div>
  ${UP.length ? `<div class="card filas">${UP.map((u, i) => `<div class="fila"><span class="cuerpo">${esc(u.text)}<small>${new Date(u.ts).toLocaleDateString('es-ES')}</small></span><button type="button" class="icon-btn rojo" data-act="up-borrar" data-i="${i}" aria-label="Borrar idea">${ic('basura')}</button></div>`).join('')}</div>` : ''}`;

/* ========== Navegación ========== */
let ruta = { v: 'inicio', t: '' };
function leeRuta() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  if (a === 't' && esTram(b)) return { v: b, t: b };
  if (a === 'revisar' && NUEVO[b]) return { v: 'revisar', t: b };
  return { v: ['docs', 'enviados', 'datos', 'ajustes', 'upgrades'].includes(a) ? a : 'inicio', t: '' };
}
async function navega() {
  const antes = ruta; ruta = leeRuta(); cierraVisor(); if ($('#dlg').open) $('#dlg').close();
  if (ruta.v !== 'datos') ED = null;
  if (NUEVO[ruta.t]) await cargaAdj(ruta.t);
  if (ruta.v === 'revisar' && ruta.t === 'it' && !ADJ.it.length) { location.replace('#/t/it'); return; }
  pinta(); if (antes.v !== ruta.v || antes.t !== ruta.t) { window.scrollTo(0, 0); $('#vista').focus({ preventScroll: true }); }
  if (ruta.v === 'revisar') alistar(ruta.t);
}
function pinta() {
  $('#vista').innerHTML = ruta.v === 'revisar' ? V.revisar(ruta.t) : V[ruta.v]();
  const tab = ['docs', 'enviados'].includes(ruta.v) ? ruta.v : ['datos', 'ajustes', 'upgrades'].includes(ruta.v) ? 'datos' : 'inicio';
  $$('[data-tab]').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#subParque').textContent = (trim(D.parque) || 'CPEIS') + ' · no oficial';
  if (ruta.v === 'traslado') previa();
}
/* Repinta sin perder la posición ni el foco */
function repinta() { const y = scrollY; pinta(); window.scrollTo(0, y); }
let nPrevia = 0;
async function previa() {
  const n = ++nPrevia, b = borrador('traslado'), t = textosTraslado(b);
  $('#txExpone').innerHTML = t.expone.map(p => `<p>${aHtml(p)}</p>`).join(''); $('#txSolicita').innerHTML = t.solicita.map(p => `<p>${aHtml(p)}</p>`).join('');
  const pag = await paginaTraslado(b), cv = $('#hoja'); if (n !== nPrevia || !cv) return;
  PDF.pintar(cv, pag, Math.max(600, cv.parentNode.clientWidth * Math.min(3, devicePixelRatio || 1)));
}
/* Genera los archivos antes de pulsar: iOS solo deja compartir justo después del toque */
async function alistar(t) {
  PREP = null; let files;
  try { files = await preparar(t); } catch (e) { toast('Alguno de los adjuntos no se puede leer. Quítalo y vuelve a añadirlo.', 'ko'); return; }
  if (ruta.v !== 'revisar' || ruta.t !== t) return;
  PREP = { t, files };
  const l = $('#listaPrep'); if (l) l.innerHTML = files.map(f => `<b>${esc(f.name)}</b> · ${peso(f.size)}`).join('<br>');
  $$('[data-act="compartir-pdf"],[data-act="ver-prep"]').forEach(b => { b.disabled = false; });
  const v = $('[data-act="ver-prep"]'); if (v) v.hidden = !files.some(f => f.type === 'application/pdf');
  const c = $('[data-act="compartir-correo"]'); if (c) { c.disabled = false; c.innerHTML = ic('compartir') + 'Compartir correo'; }
}

/* ========== Acciones ========== */
async function copiar(txt, ok = 'Copiado') {
  try { await navigator.clipboard.writeText(txt); toast(ok); } catch (e) {
    const a = document.createElement('textarea'); a.value = txt; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select();
    const r = document.execCommand('copy'); a.remove(); toast(r ? ok : 'No se pudo copiar', r ? '' : 'ko');
  }
}
function descargar(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
async function compartir(files, extra = {}) {
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, ...extra }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; }
  }
  files.forEach(descargar); toast(files.length > 1 ? 'Archivos descargados' : 'Archivo descargado'); return true;
}
function preguntar({ titulo, texto = '', valor, si = 'Aceptar', peligro = false }) {
  const d = $('#dlg');
  d.innerHTML = `<form method="dialog"><h1>${esc(titulo)}</h1>${texto ? `<p>${esc(texto)}</p>` : ''}${valor !== undefined ? `<input id="dlgVal" value="${esc(valor)}" aria-label="${esc(titulo)}">` : ''}<div class="row-btns"><button class="btn sec" value="no" type="button" data-act="dlg-no">Cancelar</button><button class="btn ${peligro ? 'peligro' : ''}" value="si" style="min-height:48px">${esc(si)}</button></div></form>`;
  d.returnValue = ''; d.showModal();
  return new Promise(ok => d.addEventListener('close', () => ok(d.returnValue !== 'si' ? null : valor !== undefined ? trim($('#dlgVal').value) : true), { once: true }));
}
function aprendeParques(...l) {
  const s = new Set(load('tr.parques', [])); l.map(mayus).filter(Boolean).forEach(p => s.add(p)); store('tr.parques', [...s].sort().slice(0, 60));
}
const mailDe = t => { const m = borrador(t).mail; return { para: trim(D.pruebas ? D.correoPruebas : m.para), asunto: (D.pruebas ? '[PRUEBA] ' : '') + m.asunto, cuerpo: m.cuerpo }; };
function destinoOk(t) {
  const m = mailDe(t);
  if (esCorreo(m.para)) return m;
  toast(D.pruebas ? 'El correo de pruebas no es válido' : 'Escribe un destinatario válido', 'ko'); const i = $('[data-m="para"]'); if (i && !i.disabled) { i.classList.add('invalid'); i.focus(); } return null;
}
function siguiente(t) {
  const b = borrador(t);
  if (t === 'calendario' && !trim(b.texto)) { toast('Escribe la incidencia', 'ko'); $('[data-b="texto"]').focus(); return; }
  if (t === 'descontaminacion') {
    if (!b.items.some(trim)) { toast('Añade al menos un equipo', 'ko'); $('[data-item="0"]').focus(); return; }
    if (!trim(b.parque)) { toast('Indica el parque de recogida', 'ko'); $('[data-b="parque"]').focus(); return; }
    if (b.devolver === 'otro' && !trim(b.destino)) { toast('Indica a qué parque hay que llevarlo', 'ko'); $('[data-b="destino"]').focus(); return; }
  }
  delete b.mail; guardaBorr(); aprendeParques(b.origen, b.destino, b.parque);
  location.hash = '#/revisar/' + t;
}
async function hecho(t) {
  const b = borrador(t), tr = esTram(t), id = uid(), e = { id, tipo: t, ts: Date.now(), titulo: tr.titulo, detalle: '', prueba: D.pruebas };
  if (b.mail) { const m = destinoOk(t); if (!m) return; Object.assign(e, m); const n = (ADJ[t] || []).length;
    e.detalle = `Correo a ${m.para}${n ? ` · ${n} adjunto${n > 1 ? 's' : ''}` : ''}`; }
  else if (t === 'it') { e.titulo = 'Parte de ' + b.tipo.toLowerCase(); e.detalle = `Fecha del parte: ${fCorta(b.fecha)} · Mi Oficina 2.0`; }
  else {
    e.detalle = `${mayus(b.origen) || raya} → ${mayus(b.destino) || raya} · guardia del ${fCorta(b.fecha)}`;
    const f = PREP && PREP.t === t && PREP.files[0]; if (f) { try { await DB.put('pdfs', { id, name: f.name, buf: await f.arrayBuffer() }); e.pdf = true; } catch (x) { /* sin copia */ } }
  }
  ENV.unshift(e); ENV.splice(100).forEach(x => { if (x.pdf) DB.del('pdfs', x.id); }); store('tr.enviados', ENV);
  await cierraBorrador(t); location.replace('#/enviados'); toast('Anotado en Enviados');
}
async function leeArchivos(files) { const r = []; for (const f of files) r.push({ id: uid(), name: f.name || 'documento', type: f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : /\.(jpe?g|png|heic|webp)$/i.test(f.name) ? 'image/jpeg' : 'application/octet-stream'), buf: await f.arrayBuffer(), rot: 0 }); return r; }

/* ---------- Firma ---------- */
function firmar() {
  const d = $('#dlg');
  d.innerHTML = `<h1>Firma con el dedo</h1><canvas id="lienzo"></canvas><div class="row-btns"><button type="button" class="btn sec" data-act="dlg-no">Cancelar</button><button type="button" class="btn sec" id="fLimpia">Limpiar</button><button type="button" class="btn" id="fOk" style="min-height:48px">Usar</button></div>`;
  d.showModal();
  const cv = $('#lienzo'), k = Math.max(2, devicePixelRatio || 1), c = cv.getContext('2d'); let pts = [], caja = null, act = null;
  const limpia = () => { cv.width = cv.clientWidth * k; cv.height = cv.clientHeight * k; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#0b0f14'; c.lineWidth = 2.4 * k; caja = null; };
  limpia();
  const p = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.width / r.width, y = (e.clientY - r.top) * cv.height / r.height;
    caja = caja ? [Math.min(caja[0], x), Math.min(caja[1], y), Math.max(caja[2], x), Math.max(caja[3], y)] : [x, y, x, y]; return [x, y]; };
  cv.onpointerdown = e => { e.preventDefault(); if (act !== null) return; act = e.pointerId; try { cv.setPointerCapture(act); } catch (x) { /* ratón */ } pts = [p(e)]; c.beginPath(); c.arc(pts[0][0], pts[0][1], c.lineWidth / 2, 0, 7); c.fill(); };
  cv.onpointermove = e => { if (e.pointerId !== act) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(ev => { pts.push(p(ev)); const n = pts.length; if (n < 3) return;
    const [a, b, q] = pts.slice(-3); c.beginPath(); if (n === 3) c.moveTo(a[0], a[1]); else c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.quadraticCurveTo(b[0], b[1], (b[0] + q[0]) / 2, (b[1] + q[1]) / 2); c.stroke(); }); };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== act) return; act = null; const n = pts.length; if (n < 2) return;
    const a = pts[n - 2], b = pts[n - 1]; c.beginPath(); if (n === 2) c.moveTo(a[0], a[1]); else c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.lineTo(b[0], b[1]); c.stroke(); };
  $('#fLimpia').onclick = limpia;
  $('#fOk').onclick = () => {
    if (!caja || caja[2] - caja[0] < 20 * k) { toast('Firma dentro del recuadro', 'ko'); return; }
    const m = 5 * k, x = Math.max(0, caja[0] - m), y = Math.max(0, caja[1] - m), w = Math.min(cv.width, caja[2] + m) - x, h = Math.min(cv.height, caja[3] + m) - y;
    ED.firma = recorta(cv, x, y, w, h); d.close(); repinta(); toast('Pulsa Guardar para conservarla');
  };
}
function recorta(src, x, y, w, h) { const e = Math.min(1, 700 / Math.max(w, h)), o = document.createElement('canvas'); o.width = Math.max(1, Math.round(w * e)); o.height = Math.max(1, Math.round(h * e)); o.getContext('2d').drawImage(src, x, y, w, h, 0, 0, o.width, o.height); return o.toDataURL('image/png'); }

/* ---------- Visor de PDF ---------- */
let lib = null, visor = null;
async function abreVisor(titulo, buf, nombre) {
  visor = { buf: buf.slice(0), nombre, zoom: 1, n: 0 };
  $('#visorTitulo').textContent = titulo; $('#visorPag').textContent = 'Abriendo…'; $('#visor').hidden = false; document.body.style.overflow = 'hidden';
  const v = visor;
  try {
    if (!lib) { lib = await import(new URL('pdf.min.mjs', document.baseURI).href); lib.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', document.baseURI).href; }
    v.doc = await lib.getDocument({ data: buf.slice(0), isEvalSupported: false }).promise;
    if (visor === v) await pintaVisor();
  } catch (e) { if (visor === v) $('#visorPag').textContent = 'No se puede mostrar aquí. Usa «Compartir» para abrirlo con otra app.'; }
}
async function pintaVisor() {
  const v = visor, n = ++v.n, caja = $('#visorPag'), ancho = Math.min(caja.clientWidth - 24, 900) * v.zoom, dpr = Math.min(devicePixelRatio || 1, 2), frag = document.createDocumentFragment(), cvs = [];
  for (let i = 1; i <= v.doc.numPages; i++) { const pg = await v.doc.getPage(i), b = pg.getViewport({ scale: 1 }), cv = document.createElement('canvas'); cv.style.width = ancho + 'px'; cv.style.height = ancho * b.height / b.width + 'px'; frag.append(cv); cvs.push([pg, b, cv]); }
  if (visor !== v || v.n !== n) return;
  caja.replaceChildren(frag);
  for (const [pg, b, cv] of cvs) { if (visor !== v || v.n !== n) return; const vp = pg.getViewport({ scale: ancho * dpr / b.width }); cv.width = vp.width; cv.height = vp.height; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; }
  caja.dataset.listo = n;
}
function cierraVisor() { if (!visor) return; if (visor.doc) visor.doc.destroy(); visor = null; $('#visor').hidden = true; $('#visorPag').replaceChildren(); document.body.style.overflow = ''; }

/* ========== Eventos ========== */
const ACC = {
  siguiente: b => siguiente(b.dataset.t), hecho: b => hecho(b.dataset.t),
  set: b => { const x = borrador(ruta.t); x[b.dataset.k] = b.dataset.v; guardaBorr(); repinta(); },
  'item-mas': () => { const b = borrador('descontaminacion'); b.items.push(''); guardaBorr(); repinta(); $(`[data-item="${b.items.length - 1}"]`).focus(); },
  'item-quitar': x => { const b = borrador('descontaminacion'); b.items.splice(+x.dataset.i, 1); if (!b.items.length) b.items = ['']; guardaBorr(); repinta(); },
  'adj-quitar': async x => { const l = ADJ[ruta.t], i = l.findIndex(a => a.id === x.dataset.id); if (i < 0) return; sueltaUrl(l[i]); l.splice(i, 1); repinta(); await guardaAdj(ruta.t); },
  'adj-girar': async x => { const a = ADJ[ruta.t].find(y => y.id === x.dataset.id); a.rot = ((a.rot || 0) + 1) % 4; repinta(); await guardaAdj(ruta.t); },
  'ver-pdf': async () => { const f = (await preparar('traslado'))[0]; abreVisor(f.name, await f.arrayBuffer(), f.name); },
  'ver-prep': async () => { const f = PREP && PREP.files.find(y => y.type === 'application/pdf'); if (f) abreVisor(f.name, await f.arrayBuffer(), f.name); },
  'compartir-pdf': () => PREP && compartir(PREP.files),
  'abrir-correo': x => { const m = destinoOk(x.dataset.t); if (!m) return; const a = document.createElement('a');
    a.href = `mailto:${encodeURIComponent(m.para).replace(/%40/g, '@')}?subject=${encodeURIComponent(m.asunto)}&body=${encodeURIComponent(m.cuerpo.replace(/\r?\n/g, '\r\n'))}`;
    a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); },
  'copiar-para': () => { const m = destinoOk(ruta.t); if (m) copiar(m.para, 'Destinatario copiado'); },
  'compartir-correo': x => { const m = destinoOk(x.dataset.t); if (m && PREP) compartir(PREP.files, { title: m.asunto, text: m.cuerpo }); },
  'doc-abrir': x => { const d = DOCS.find(y => y.id === x.dataset.id); if (d) abreVisor(d.nombre, d.buf, nombreArchivo(d.nombre) + '.pdf'); },
  'doc-nombre': async x => { const d = DOCS.find(y => y.id === x.dataset.id), n = await preguntar({ titulo: 'Cambiar nombre', valor: d.nombre, si: 'Guardar' }); if (n) { d.nombre = n; await DB.put('docs', d); repinta(); } },
  'doc-borrar': async x => { const d = DOCS.find(y => y.id === x.dataset.id); if (!await preguntar({ titulo: '¿Borrar este documento?', texto: d.nombre, si: 'Borrar', peligro: true })) return; DOCS = DOCS.filter(y => y !== d); await DB.del('docs', d.id); repinta(); },
  'env-ver': async x => { const e = ENV.find(y => y.id === x.dataset.id);
    if (e.pdf) { const p = await DB.get('pdfs', e.id); if (p) { abreVisor(p.name, p.buf, p.name); return; } }
    const d = $('#dlg'); d.innerHTML = `<h1>${esc(e.titulo)}</h1><p>${esc(e.detalle)}</p>${e.cuerpo ? `<p><b>${esc(e.asunto)}</b></p><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(e.cuerpo)}</p>` : ''}<div class="row-btns"><button type="button" class="btn sec" data-act="dlg-no">Cerrar</button></div>`; d.showModal(); },
  'env-borrar': async x => { const e = ENV.find(y => y.id === x.dataset.id); if (!await preguntar({ titulo: '¿Borrar del historial?', texto: 'Solo se borra la anotación de este móvil. Lo que ya enviaste sigue enviado.', si: 'Borrar', peligro: true })) return; ENV = ENV.filter(y => y !== e); store('tr.enviados', ENV); if (e.pdf) DB.del('pdfs', e.id); repinta(); },
  dato: x => { ED[x.dataset.k] = x.dataset.v; repinta(); if (x.dataset.v === 'otro' && !ED.apodo) $('[data-d="apodo"]').focus(); },
  'firma-dibujar': firmar, 'firma-quitar': () => { ED.firma = ''; repinta(); },
  'datos-vaciar': async () => { if (await preguntar({ titulo: '¿Vaciar todos los campos?', texto: 'No se borra nada hasta que pulses Guardar. Si te equivocas, pulsa Cancelar.', si: 'Vaciar', peligro: true })) { ED = { ...DATOS0 }; repinta(); } },
  'datos-cancelar': () => { ED = null; location.hash = '#/'; },
  'datos-guardar': () => {
    if (ED.pruebas && !esCorreo(ED.correoPruebas)) { toast('Corrige el correo de pruebas', 'ko'); const i = $('[data-d="correoPruebas"]'); i.classList.add('invalid'); i.focus(); return; }
    if (trim(ED.correo) && !esCorreo(ED.correo)) { toast('Corrige tu correo', 'ko'); const i = $('[data-d="correo"]'); i.classList.add('invalid'); i.focus(); return; }
    if (ED.sigrid === 'otro' && !trim(ED.apodo)) { toast('Escribe el nombre que sale en SIGRID', 'ko'); const i = $('[data-d="apodo"]'); i.classList.add('invalid'); i.focus(); return; }
    const antes = mayus(D.parque); Object.keys(ED).forEach(k => { if (typeof ED[k] === 'string' && k !== 'firma') ED[k] = trim(ED[k]); });
    if (!store('tr.datos', ED)) return; D = { ...ED }; ED = null; aprendeParques(D.parque);
    ['traslado', 'descontaminacion'].forEach(t => { const b = BORR[t], k = t === 'traslado' ? 'origen' : 'parque'; if (b && (!trim(b[k]) || mayus(b[k]) === antes)) b[k] = mayus(D.parque); if (b) delete b.mail; }); if (BORR.calendario) delete BORR.calendario.mail; guardaBorr();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    toast('Datos guardados'); location.hash = '#/'; },
  'aj-guardar': () => { const v = {}; $$('[data-aj]').forEach(i => { v[i.dataset.aj] = trim(i.value); });
    for (const k of ['calendario', 'epi']) if (v[k] && !esCorreo(v[k])) { toast('Revisa los correos', 'ko'); $(`[data-aj="${k}"]`).focus(); return; }
    if (v.portal && !/^https:\/\//i.test(v.portal)) { toast('El enlace debe empezar por https://', 'ko'); $('[data-aj="portal"]').focus(); return; }
    AJ = { calendario: v.calendario === CONFIG.correos.calendario ? '' : v.calendario, epi: v.epi === CONFIG.correos.epi ? '' : v.epi, portal: v.portal === CONFIG.portal.url ? '' : v.portal }; store('tr.ajustes', AJ);
    ['calendario', 'descontaminacion'].forEach(t => { if (BORR[t]) delete BORR[t].mail; }); guardaBorr(); repinta(); toast('Ajustes guardados'); },
  tema: x => { store('tr.tema', x.dataset.v); aplicarTema(x.dataset.v); repinta(); },
  instalar: async () => { if (!avisoInstalar) return; avisoInstalar.prompt(); try { await avisoInstalar.userChoice; } catch (e) { /* cerrado */ } avisoInstalar = null; repinta(); },
  'up-mas': () => { const t = trim($('#upTxt').value); if (!t) return; UP.unshift({ text: t, ts: Date.now() }); store('tr.upgrades', UP); repinta(); },
  'up-borrar': x => { UP.splice(+x.dataset.i, 1); store('tr.upgrades', UP); repinta(); },
  'up-exportar': () => { const t = ['TRÁMITES CPEIS · Upgrades', 'Versión: ' + VERSION, 'Exportado: ' + new Date().toLocaleString('es-ES'), '', '=== PROMPT ORIGINAL ===', PROMPT_ORIGINAL, '', `=== UPGRADES (${UP.length}) ===`, ...(UP.length ? UP.map((u, i) => `${i + 1}. [${new Date(u.ts).toLocaleDateString('es-ES')}] ${u.text}`) : ['(ninguno)'])].join('\n');
    compartir([new File([t], `Tramites_upgrades_${hoy()}.txt`, { type: 'text/plain' })]); },
  'dlg-no': () => $('#dlg').close('no'),
  'visor-cerrar': cierraVisor, 'visor-mas': () => { if (visor && visor.doc) { visor.zoom = Math.min(4, visor.zoom * 1.4); pintaVisor(); } }, 'visor-menos': () => { if (visor && visor.doc) { visor.zoom = Math.max(1, visor.zoom / 1.4); pintaVisor(); } },
  'visor-compartir': () => visor && compartir([new File([visor.buf], visor.nombre, { type: 'application/pdf' })])
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && ACC[b.dataset.act]) ACC[b.dataset.act](b); });
document.addEventListener('input', e => {
  const i = e.target, d = i.dataset;
  if (d.b) { borrador(ruta.t)[d.b] = i.value; guardaBorr(); if (ruta.v === 'traslado') previa(); }
  else if (d.item !== undefined) { borrador('descontaminacion').items[+d.item] = i.value; guardaBorr(); }
  else if (d.m) { borrador(ruta.t).mail[d.m] = i.value; guardaBorr(); if (d.m === 'para') { i.classList.remove('invalid'); if ($('#paraTxt')) $('#paraTxt').textContent = i.value || '—'; } }
  else if (d.d) { ED[d.d] = i.value; i.classList.remove('invalid'); if ($('#saleNombre')) $('#saleNombre').textContent = nombreCompleto(ED); if (d.d === 'correoPruebas') $('#errPruebas').hidden = !i.value || esCorreo(i.value); }
  else if (i.id === 'buscaDoc') { buscaDoc = i.value; const t = document.createElement('div'); t.innerHTML = V.docs(); $('#listaDocs').innerHTML = $('#listaDocs', t).innerHTML; }
});
document.addEventListener('change', async e => {
  const i = e.target, d = i.dataset;
  if (d.dChk) { ED[d.dChk] = i.checked; if (i.checked && !esCorreo(ED.correoPruebas)) ED.correoPruebas = ED.correo; repinta(); return; }
  if (d.actChk) { borrador(ruta.t)[d.actChk] = i.checked; guardaBorr(); return; }
  if (!d.file || !i.files.length) return;
  const files = [...i.files], t = ruta.t; i.value = '';
  if (d.file === 'adj') { const l = await leeArchivos(files); await cargaAdj(t);
    for (const a of l) { if (esFoto(a)) { try { await cargaImg(urlDe(a)); } catch (x) { sueltaUrl(a); a.type = 'application/octet-stream'; toast(`«${a.name}» irá como archivo: el navegador no puede abrir esa foto`, 'ko'); } } ADJ[t].push(a); }
    repinta(); await guardaAdj(t); }
  else if (d.file === 'doc') {
    for (const f of files) { if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { toast('Solo se admiten PDF', 'ko'); continue; }
      const id = d.id || uid(), h = CONFIG.documentos.find(x => x.id === id), doc = { id, nombre: h ? h.nombre : f.name.replace(/\.pdf$/i, '').replace(/[_]+/g, ' '), buf: await f.arrayBuffer(), ts: Date.now() };
      try { await DB.put('docs', doc); DOCS = DOCS.filter(x => x.id !== id).concat(doc); toast('Documento añadido'); } catch (x) { toast('No hay espacio para guardarlo', 'ko'); } }
    repinta(); }
  else if (d.file === 'firma') { const u = URL.createObjectURL(files[0]); try { const im = await cargaImg(u); ED.firma = recorta(im, 0, 0, im.naturalWidth, im.naturalHeight); repinta(); } catch (x) { toast('No se puede leer esa imagen', 'ko'); } URL.revokeObjectURL(u); }
});
const pintaRed = () => { const e = $('#estadoRed'), on = navigator.onLine !== false; e.textContent = on ? 'En línea' : 'Sin conexión'; e.classList.toggle('off', !on); };
window.addEventListener('online', pintaRed); window.addEventListener('offline', pintaRed); pintaRed();
window.addEventListener('hashchange', navega);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); avisoInstalar = e; if (ruta.v === 'ajustes') repinta(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => aplicarTema(load('tr.tema', 'auto')));

(async () => {
  try { DOCS = await DB.all('docs'); } catch (e) { DOCS = []; }
  await navega();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
