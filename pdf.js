/* Trámites CPEIS · generador de PDF sin dependencias.
 * Una misma maquetación (lista de operaciones) se pinta en el canvas de vista previa y en el PDF.
 * Letra Courier estándar, A4, medidas en puntos desde la esquina superior izquierda.
 */
'use strict';
const PDF = (() => {
  const A4 = { w: 595.28, h: 841.89 };
  const CW = 0.6;                                    // ancho de carácter de Courier / tamaño
  const EXTRA = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153 };

  /* ---------- Texto ---------- */
  const limpiar = s => String(s ?? '').normalize('NFC').replace(/[‐‑−]/g, '-').replace(/[  \t]/g, ' ');
  function bytesWinAnsi(s) {
    const out = [];
    for (const c of limpiar(s)) {
      const n = c.codePointAt(0);
      if (EXTRA[c]) out.push(EXTRA[c]);
      else if ((n >= 32 && n < 127) || (n >= 161 && n <= 255)) out.push(n);
      else if (n > 0xffff || n === 0xfe0f || n === 0x200d) continue; // emojis: fuera
      else out.push(63);
    }
    return out;
  }
  const visible = s => bytesWinAnsi(s).length;

  /* "texto **negrita**" -> palabras con trozos [{t,b}] */
  function palabras(txt) {
    const res = []; let act = [], b = false;
    limpiar(txt).split('**').forEach((trozo, i) => {
      b = i % 2 === 1;
      trozo.split(/( +)/).forEach(p => {
        if (!p) return;
        if (/^ +$/.test(p)) { if (act.length) res.push(act); act = []; } else act.push({ t: p, b });
      });
    });
    if (act.length) res.push(act);
    return res;
  }

  /* Párrafo justificado. Devuelve la siguiente y. */
  function parrafo(ops, txt, x, y, ancho, tam, interlinea) {
    const cw = tam * CW, pal = palabras(txt).map(p => ({ p, n: p.reduce((a, r) => a + visible(r.t), 0) }));
    const max = Math.floor(ancho / cw + 1e-6);
    const lineas = []; let act = [], n = 0;
    for (const w of pal) {
      if (act.length && n + 1 + w.n > max) { lineas.push(act); act = []; n = 0; }
      n += (act.length ? 1 : 0) + w.n; act.push(w);
    }
    if (act.length) lineas.push(act);
    lineas.forEach((l, i) => {
      const chars = l.reduce((a, w) => a + w.n, 0), ultimo = i === lineas.length - 1;
      const hueco = ultimo || l.length < 2 ? cw : (ancho - chars * cw) / (l.length - 1);
      let cx = x;
      l.forEach(w => { w.p.forEach(r => { ops.push({ k: 't', x: cx, y, s: r.t, b: r.b, tam }); cx += visible(r.t) * cw; }); cx += hueco; });
      y += interlinea;
    });
    return y;
  }

  /* Escrito EXPONE / SOLICITA -> página */
  function escrito({ expone, solicita, lugarFecha, firma }) {
    const M = 56.7, W = A4.w - 2 * M, T = 11, IL = 14.6, ops = [];
    let y = 124;
    ops.push({ k: 't', x: M, y, s: 'EXPONE', b: true, tam: T }); y += 29.2;
    expone.forEach(p => { y = parrafo(ops, p, M, y, W, T, IL) + 4.2; });
    y += 49.6;
    ops.push({ k: 't', x: M, y, s: 'SOLICITA', b: true, tam: T }); y += 28.6;
    solicita.forEach(p => { y = parrafo(ops, p, M, y, W, T, IL) + 4.2; });
    let yf = Math.max(530, y + 50);
    ops.push({ k: 't', x: A4.w - M - visible(lugarFecha) * T * CW, y: yf, s: lugarFecha, tam: T });
    const cx = 437.6;
    if (firma) {
      const e = Math.min(128 / firma.w, 78 / firma.h), w = firma.w * e, h = firma.h * e;
      ops.push({ k: 'i', img: firma, x: cx - w / 2, y: yf + 22 + (78 - h) / 2, w, h });
    }
    ops.push({ k: 't', x: cx - 5 * T * CW / 2, y: yf + 116, s: 'Firma', tam: T });
    return { w: A4.w, h: A4.h, ops };
  }

  /* Foto a página completa (apaisada si la foto lo es) */
  function paginaFoto(img) {
    const ap = img.w > img.h, w = ap ? A4.h : A4.w, h = ap ? A4.w : A4.h, m = 20;
    const e = Math.min((w - 2 * m) / img.w, (h - 2 * m) / img.h), iw = img.w * e, ih = img.h * e;
    return { w, h, ops: [{ k: 'i', img, x: (w - iw) / 2, y: (h - ih) / 2, w: iw, h: ih }] };
  }

  /* ---------- Vista previa ---------- */
  function pintar(canvas, pag, anchoPx) {
    const e = anchoPx / pag.w; canvas.width = Math.round(anchoPx); canvas.height = Math.round(pag.h * e);
    const c = canvas.getContext('2d');
    c.setTransform(e, 0, 0, e, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, pag.w, pag.h); c.fillStyle = '#111';
    pag.ops.forEach(o => {
      if (o.k === 'i') { if (o.img.el) c.drawImage(o.img.el, o.x, o.y, o.w, o.h); return; }
      c.font = `${o.b ? 'bold ' : ''}${o.tam}px "Courier New", Courier, "Liberation Mono", monospace`;
      c.fillText(limpiar(o.s), o.x, o.y);
    });
  }

  /* ---------- Escritura del PDF ---------- */
  function crear(paginas, meta = {}) {
    const enc = new TextEncoder(), partes = [], pos = []; let len = 0;
    const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); len += b.length; };
    const hex = a => '<' + a.map(n => n.toString(16).padStart(2, '0')).join('') + '>';
    const utf16 = s => { const a = [0xfe, 0xff]; for (const ch of String(s)) for (let i = 0; i < ch.length; i++) { const n = ch.charCodeAt(i); a.push(n >> 8, n & 255); } return hex(a); };
    const f = n => (Math.round(n * 100) / 100).toString();
    const objs = []; const nuevo = fn => { objs.push(fn); return objs.length; };
    const obj = (dic, datos) => () => {
      if (datos) { add(`<< ${dic} /Length ${datos.length} >>\nstream\n`); add(datos); add('\nendstream'); } else add(`<< ${dic} >>`);
    };
    const idCat = nuevo(null), idPags = nuevo(null), idInfo = nuevo(null);
    const f1 = nuevo(obj('/Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding'));
    const f2 = nuevo(obj('/Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding'));
    const imgs = new Map();
    const idImg = im => {
      if (!imgs.has(im)) imgs.set(im, nuevo(obj(`/Type /XObject /Subtype /Image /Width ${im.pw || im.w} /Height ${im.ph || im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, im.jpg)));
      return imgs.get(im);
    };
    const kids = paginas.map(p => {
      const usadas = new Set(); let c = '';
      p.ops.forEach(o => {
        if (o.k === 'i') { const id = idImg(o.img); usadas.add(id); c += `q ${f(o.w)} 0 0 ${f(o.h)} ${f(o.x)} ${f(p.h - o.y - o.h)} cm /I${id} Do Q\n`; }
        else c += `BT /${o.b ? 'F2' : 'F1'} ${o.tam} Tf ${f(o.x)} ${f(p.h - o.y)} Td ${hex(bytesWinAnsi(o.s))} Tj ET\n`;
      });
      const cont = nuevo(obj('', enc.encode(c)));
      const xo = [...usadas].map(id => `/I${id} ${id} 0 R`).join(' ');
      return nuevo(obj(`/Type /Page /Parent ${idPags} 0 R /MediaBox [0 0 ${f(p.w)} ${f(p.h)}] /Contents ${cont} 0 R /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${xo ? ` /XObject << ${xo} >>` : ''} >>`));
    });
    const d = meta.fecha || new Date(), z = n => String(n).padStart(2, '0');
    objs[idCat - 1] = obj(`/Type /Catalog /Pages ${idPags} 0 R /Lang (es-ES)`);
    objs[idPags - 1] = obj(`/Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length}`);
    objs[idInfo - 1] = obj(`/Title ${utf16(meta.titulo || 'Documento')} /Producer ${utf16('Trámites CPEIS')} /CreationDate (D:${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())})`);
    add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
    objs.forEach((fn, i) => { pos[i] = len; add(`${i + 1} 0 obj\n`); fn(); add('\nendobj\n'); });
    const x = len;
    add(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join(''));
    add(`trailer\n<< /Size ${objs.length + 1} /Root ${idCat} 0 R /Info ${idInfo} 0 R >>\nstartxref\n${x}\n%%EOF\n`);
    return new Blob(partes, { type: 'application/pdf' });
  }

  return { A4, escrito, paginaFoto, pintar, crear };
})();
