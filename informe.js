/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#1d5039', az2: '#4f7664', na: '#856b41', na2: '#755e39', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#edf1ef';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'PERELLÓ';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZAAAACTCAIAAAAvPtiBAAB/s0lEQVR42ux9d7xdVZX/d629T7nltfQQSEInEHoXpUkTsStjw66DHcvY26ioY6/j6Ixj/YkVCyiiiChFpHdIqAnp7dVbzjl7r/X749x73301LyFA4rz9OZ9HeO/cc/fZ5btX/S5SVUy36Tbdptuu0Hh6CKbbdJtu04A13abbdJtu04A13abbdJsGrOk23abbdJsGrOk23abbdJsGrOk23abbztMUePwjDuwT9TYyDZHTbbpNt10CsKQNsCBgANwCY2rcoQoRze8kImIyU3o4Tc/idJtuO1xecuq9c0SG2TAzjxSmhHLpQ9o2Ik9NZHlMSt4TA1jc7DEPd3AkzpAqAcxQVVURURURgIkAgKT1zqQj3pCGh2n490qydZzT7b9/7OjrWNhsv7/t+aRbV8+n+z/d/yer/0JghaqoKhMbViKlRoepsW8JPPodniDNiR6PSPetYamMuSUfCAUYICADPMQNAxuN/MiIuaTR3zBitmSy0dTtuh9j7p/wbJngfp30/un+T/f/Sev/qC1pAB0pXHDbDSxjnsy7soQ1PFjDCiAEcCAHda1fbVmzZmCgb+OmjQMDA/V61WUuzeqSOQaICJCREtaIl6R2wGpOQNt5NeGEkW7//WPfUWmqC3pU/8e9f7r/0/1/kvoPrwqAjLFBaNgUCqXOzs7Zs2d3dnZ3dXUFUYQwAhgIAMsa5kIZxgDbrmTDyodHG8OgUGq4D7zA1RCIG1i/ds2DD95/z/J7lyVJsnnTJucS53xj2NXnMMQQUjBR25yN1gpHSIjKAIRllKxLE5xILNtz/9gFJ7RtJzDrZPdP93+6/09u/9vkptx8xWwMlIsdpfnz5u+5z97z5i/ec69DbXEGQgZZBlQBfiLUQnqck58FEIgHEYikb9Pyu++45cbrVjxy79DgBssSBIGxxjRsdg2AVtH836wNA/w4OnxzDsbtfwMqaQItcowtYFvvH2tZ0KlMFsnY/o+/8Kb7P93/J6n/Mo4owOK9qDoV8V5VvQY9PXvstse+hx5+7L4HLA16ZkEEbGHCbTcUbZtWuB2ANeUABQXgIFUYbFm57B/X/uXO224c2LxJknq5owRyzJpLUl5HdEO18fv8ZOBcKxypXk8CWNImD+czMZEUnSuq23r/2KEQmuKgS9tzJrx/uv/T/X9S+z9yrzE1rS5CogByactlnDpPJrBx4eAjjj36uBPn73s4ACACbEOjorFKqYwBL94mzNpWwJJxcLHttYe7pQIINH30/luvvuoPd915s5GkYBAYZsB7LyJERMYAUJX2HvsmYOXfQsSj7IIN0boBWDLxhG1NJNbtuX/soSfbcERMKtJP93+6/092/0kBkhwWVBTDlilhIiZSUVVVJWOMEuqZT5TCqGPv/Q4+9bRnLNjvcGgIMMBgBngCwGqXe/hxAqyxX9MALCEwkIiSSMgMeEgyuPbh313683vuuRmUMsSoGFBDy1MeYSwfNX/NLuWKoUys+u0kjafcNaHp/k/3f2fv/+j+iOZ7s12MUNGGrZ3YqwqxgqH2yCOPfdqJp/cs3BeIYQog9gwD06Z2SRuS5FEBTwZgOQWJDwhgQrr55r9d+Zc/XdK7ZW0UU2ucDag1HNzo6IjYM0EbugPUHDkhqNCuhVY0SjneWffMdP+n+z9Rf2i83+cd8EoYGT4mBCirh7XFU8967nEnno6wlDiiMAqD4pMFWJhIJcxcFgSMtHfT+od/+v++s2blg0ZdV0exWqu1PjAKsFpS4ijRVNXn/84RPR+UnRawMLE3dxyRe7r/0/3f6ftPE+GXQqkFWIqx8a5qVQInnIjbY899X3zea2bsvic0BodtkPTEAdbETQHyQHbvjZf/+uIfVYY2FgKISw1bEZPHN6iobcb3s4InjthtqoRMRMMoJjt1Cs42mEyn+z/d/52+/zwCI8ZsdxJR345WDW1RrUpQKHVU6kMDtWq5e+ZLX/6afQ8+Dt4gLLbFwbY/0U55AHYMYAnAkARp/xW/+cmf//wba9Iw8CDHKoCFhIAVgoqKCDOzacC2sVYJtWq1WkussTaw1oTFYlFyiNcWYDFGBYjummaInRlyp/s/3f9xhDuRLMvE+SzLvPeWOI5j531HRyl1A16zPHayIYgoQ20e/q4sAniQ83zWGc858Tnn+kyFg8CETf+hacOpxzesoW0ExXnJAhtDh37+rS/ce9v1YQRQKq4OctqI/WwAlmEmYi9exBGHmScn2tnZOXf+/Pnzd+/u7p43d35nT3e53JkLU0JopD8rC+28gMUTjmz7ibTznvPT/Z/u/ySyVZIkfb1969ev7+/tXXbPfevXr0vTDKiXimI4E/HOeQMiJigD3AheJQCIi0XvpZb4JYccc+6rzqegx0viBYEtNMOSeFv39TYClo7QdFU9EWr1od/+/Hu3/+Xi7liJjAoJCUiEBI2IOM5jeUvFUn9/X5Y5G3Ut3v+oJUuPPuCgA3tmzkAQQjU3cEEVQg01upH53LSA7XJNJzVRTPd/uv87df9p5L8JLluzcsUjj6x4YNktK5ddL2mfyzIbBM3Q75Zo1sgxJCZAnLq+SnrgcWe96vVvMVQCSEFQFmI045f4cQQsgjQlxrTWbzj72U9/8PerLtu9w7CrBUFUS7KcYkGaMQlCUFjPXKklPTNnHX7UUYcd+bS5ex0NRNWhvmK5nCUJM5MxzAywasNgleNWc9Zop1162xZFM93/6f7v3P0fxSQDVe+deAniqNmPoY0rbr/ztutuuenm3s0bo8CQCkNIBSQtUUvUFQpRllUztpvq9ugTTn3h818aRB3GlhTWK7VIax43wGoH/awK1C//+ff+9Pufz5vV41MPACQ8HMlpAaT1WqFc6q8lHHccc8IpTzvtjPKsPQCjMArDYIUfIf02LFYMQKDaFOp25jisbTUusE73f7r/O2n/iSgXFEgVoiTiMycEG4ZkjDQCkpBiIIQZ6F1503VXX3vlFfWBzQVDDMemLYuuwWgnngEbbtgy+JSnnnnueW8EF4QitUFuydqmDMRtA6y2oFWPtO+vl/7sqst/3Vnw6lwmkRIT0kZUesMCZwO2/YNDBx1+1GnPeu6MvQ9Uh7pyIegA4OE8BCALI4BHHn6VO08pv9qAzO/kkvv2idrT/Z/u/07Vf21sQwXUgg1I1BORgRVIphmIGUZBgiyGqB/a+OjDf7v89zf//W9dnUXxVZBrGnGoCRjCATvRWhY/5eRnnPXclyLsAAIPsG6bGWs7je6abnrgvhv/339/LdQsMhDnBBYQZddQA2GhoSBMUnru81505GlngCKo9cImakWRIYWrIhuU5OH1a+56YNmqVavS/lqWpkmSeOe0LUdHdecFrG06JFmn+z/d/523/15EVa0xcRgFQTB31ux5s2Yv2We/fffcq4tLBgDIQx00c4lRKQQWcJD63ddf+9uLf5IkW4w6kLDCIM/sEYBtGCbek4n7a+61b3z73vsdzvEsccI23Daw3h7A0nr/hvu++bVPVzavKceh1MUlaViIQaLkhESIVUNBqBq/5YIPzNpjb9hAM6WoM03TMAwF8MCmau/fb/3Hn6+75u+33Two6UBSS9PUDdUDMoG1RJzTHk4D1nT/p/v/hPWfiNgY8T5zDt4XopgVpajQVSwdf8TRJx73lJNOOLEr6jSAA7xLLSNgTmv9YWA2rn7o61/+lPohVhgVQ55VCKJCZCzbsObSxFO5e/ab3/yezrl7QWMEdkeGNYyh/xKIwPd95xufXHbvDR0RWGF8iFx0ZFFyjkE2Hqy5hYsOePXr3lbonC+eOC4oCAgIqAGrN2+46JJfXH71lQ8+8oCDxp1lBRwDgBXQhLOyVZsj7+SrbdqG8n+v/7LV9blT91+09aW1SkW97LXn3qc85aTznvsve83ZjQCXJVFgDZDVKkFE0IFvfukzD9x3T0chsvBWHcEB8BKASQieuFLL9trroPPf9VFIgKgE2gZWPvOxj31sq9p1myXJA9l9N/ztij/9qrNEQEoQwJAygxQkRAI7lPp9Dzjs1W94a9y9m0/VFLoBZEAGrcJ976IfffBTH73i+qtrSEvdnXVxZI0SlMDaJEumsYr6VDwktPPvFoz/drvMbp/u/2OwUNEu1/+GUkcQAkdhaWb3+r7NN9xy858uv7zm0kMOPUyNENhJGoVlQMB68IEHrlq1etOmDZaISPLobyJWkBKIqFQob16/obsYz1+8F2wE2oaIpW2RsBRAioF1X/j0BweH1lhTJ00AJglZQoNAAM/ImGcvWPy6N73Dhj0cdTVHN6iieu1tN33tW9+89d67KA7jjpID1et1GJNDbyPHUBsSFul2ANaTIGHpdq0d2mmElOn+P7kS1s7cf6WGd14ANkyG81+GNhjc0udqyeEHHviR977/2MWHV11/gW1DDWSp9q//zje/tmH1gxHEIiVtxmOCAWs4rgxVu3s6L3jfR3nWPqBYpryHp7zDRQEHTS//w6/6etdZRrFQAlr6p6goYHO71atf97awYx5HXUAIiKivoPKjX/z0re99x83L7zTdRS3YwVrV+SxxLgyDlpSbo9V0m27TbSdsRCQiSVIbqg5qwXTMn3Hnw/ed98bXfufSH1pbiLhkTAC2QFgoz3jV695owrKoyYPaCQIIK7OCRMOA+nrXX/vXP4HqgBORKQom40lYDT1Qhsm3FFAP6R9Y/8gX/+OjBvXG1zfoxEDKlDFxPCj2Le/6wJzF+4EDcAA2dXgH/tL/fOVb3/tuPKMzY2SN4AwZVsWb8WPt1Ii8PRLWjmo89e/dvgyvnccMNN3/naD/vK3r/Inpv4xMb9Y2hoaMHAAWNgqqZS97zgs/9KZ3xeB6tb8UF4kZUl/70L3f+spni5SQr+XkM63cnTz4KWX7ugs+MH/vQzOJmcM2tVkmIoi3W5NmufEMIpC/8srfEdJhTTH/7jxSlKmWZM950Yvn7LMEwmmqYaSJqzsbffzrn/nxxT8vzOxKST2PU8djXPlW/qllrV397ab7/3+t/y3JJo+TZG0YtgCwoR/+7KJq/8CF7/9IodhBsICC4/l7HXj2Oc//w8UXFcIIkjV3+zCtHkGuufqPL9p7/4DjPHJgqxrfeDeMzIFhQJyHJNWN6+664zZu+2PeXSH2sImn/Q4+9MjTzoCIsrVxBGOsLXzhO1+56Fe/mDlrlg3DUaMs0+rfdJtuu6JuqCBlI9zwklkTd3f8+LcXf/7bX6/DD6RDgHGA9/6Ypz9jnwMPTT0rtbhlpE1OlGV337V53UoVpyPqZPBjsmExAyq33vj3gc0bqY1DXVXz8HQhdiZ6xvPOhVjYEnFYU/Hg71/yk29977tRqZiIq6S11lfy9JxPt+m2KzdWsMIoWKGEWpaWZvd852f/7/u/uojDqAap1hMTFNTpmc95QYogT4cea4DasmndLddfSzyc0qfbLGEN/4k5R0QCssqtN15XCokhrGBhFiYi8ZJlrlJLjnrqyV0L90FYdmkGcGDimx++60v/9bWos+QtV8Upj6gWycRMOas9j9FDZSQSy0ju+kmu6TbdHtM2fBwO03+29ZlHIIEbm5eIiYijIAtgOuLPf/M/b73/Xg8IW6AgHM1cvP8xJ52ypW8gDMMxwy2dcXjvnbdpdZB8RlMYpSlMjwqy2qrly7dsWNvdWR6uNWSMYcOGrTVsg5NOPyupOyjbsJhCE7ivfPMbAy5BFDhSaZVVfUwTP92m23TbKZoQPI/4XyFkjJpkX/rm1xxggjBVMWERMMedePKMWXPSNB37nFIh2rhq5b133A5WnsIe5ynAg0DlzltuZvHVob5hLnrvicgaO1StHn/CCR0zZ0sQg001zQzoRz//yZXXXWNLccqaQR2Nb7FqoPU2aM8y+prS+TbRiTfR6Tcttf0TbrHtkMq3ZX1O9fnjPXNXWm+kDWzKuIFZRNyin++YPfOG22+96Le/iCkAMWDqwMz5Cw8/8ohqtSokZKk1DoCIS12aLLv7LrDBFCK/p8YlnVaWL7uN2DOPKBGYuswTm0LnsU99OjQsBKVUwWGwerD357+9OC4XlcnrsGxFClIYGe2U3X7ha0TBte0R5lvlpltq+XT7P6YDTkkJGrVItmup/PNYbttfvzU4+S/FuWJH+bs//tGqoV4AiUiMItBxzPFPt8UeUKBMYNJG9DwDKMThIw/ejeoWiN8qZk3FGu/Wrbpvy5aVpo3pJv8rkRmsufl7HdozZx8SiwZnKC798+XLVzwUxzEcbG6ZawsNDQTWD4uRQpC2ZeCVvJIKja46wdS6htcMQYmbFxqfJZBha8kYqIqIV3WtE8xDnGZOMw+nBAWMYWIyzTFsyaXbLP1NtyepGWZVceLJsBMv4mu1KivUe1ZY4sAYa421JgistYbIqMLABMYEHBgYVs7Xmwks2DQWUrNSShzHJrCpy9I09VlGitDa0NqcPsUwszUcGDJsDFtrgiC0JiAyIqqKIAgBNsxg0ypJ31xdu6QUT4pAELRJHqRg5cCzG6r5NFu7Zf0vL/ttk+lTkWYzdz9w3qKDq03WPBputhAF/VtWrXzgtmY+8WRjMnEclrawTtavW6k+JTLaqD7WCKUiIrDZc98DbWkmhOCdNcEW1K+45i+2HCVOMmQILZqpNq2fqiIMkdYhNew9aImXw6NDOQ6ykABGVQGVnMhBGW2qtOEATMw5CRlUHRujoi0xiokMGLDeS4PWVNVDiUl1Osp+V21eRLyYwEqazS537jZnXq1W7evtS5Iky7I0rWdZJlBmNtYa5qGhoTiOvTG11Pk0i+O4o1SO4ziMo/VbNjnnwjjyzcVgBGmlGtpg/z32FOeGevtdmtb6q/Us1Ybhpk1IB+VlkZk5DMPQ2mKhaK0ddJVKvW7CCK0a6bu4LE8KoyNO9Fx/6u7sSlM3mPb/8W9XvPoFL+qAQaYIC0Bx7wMOffjBm9s0LgaQ1JMoYkK6dtVDCw96Sv7bSSB8q3nSAmDFww97EeYwcw4jgl9tEAQHLlnqXWJsES4T2Nvuvu2W2282xRiAy8ZhYiciZmMYRO0UX4288Bw4KK+RrW1CZ87oBxDIjKD2axyDqpoX+fAi4n1OR6NMxEzNwP+89DYTGTbMHATMzMQkqp79KJ8rTauHu0hTFWOtS7O9d9vjoq99e0bUOZRVKvXaxo0bBytDfX19Q0ND1Wp1qFIbGBisVCs5M2+pVOro6Fgwb8GMzq7dZs3t6e6Oy/Gt99z1bx/9YMU7sdCmQjC7Z9Z/f+0/d+ucm/labbAyMDCwcfOmgaHBjX29tTSpDA0lSVIdqkA5T4OdN29eT0/33Lnzenp6embNLJZLt99390c+feGmoX5PbQX5dDyL8S6lOY7gClYRoK9SAVAslR54YPlNt9985uFPU18jENL60qVLr74yVtSpKRE19i+T9+7BBx88dtjQQ9sMWKpoEQGuX79exLNhOAyLS4RqkvTMnbNo8SKyMUTUGge59h/XV2rVUjEKw4BcOlq8AlSVFMngUAOIFFBmJmbTEhPZ5O7SfDZVVTxydiwl0UxVtT38rPGPrq6uuNRVKhWjKJo5a5Y1hgNLRBBtgZHLslq9Xq1U6vX6xvUbklqtniTKFJSLfuSpl3/FmKiL6bYTApYCwobTNF2zdk1xj7Aj6OgKeuZ3zGvGY7OFAUiadJoEo1APD8CCQjBAAnfyYU9Zuv+Sv912k3KIpujkknTt6jVzO2dEJuzsLs7tnr3fwn2aeogKPMAMJhADDDZgAB6iUIEQ7EkHPeXQg5Zeef21/8RSPBErIcmcARVLxaFK9aprrz7p8OMja6AeYTxn4cIZM2ZuWvNAMYxAAgKUbRQQjKpWK5WG1DLphpsQsETUMEE1qwxt2bKlXC5WK3VjR+hr3rvZs+aqKkFrtVpUKjngxltu6pw5wzMyFRMGCskVNAJUfLVa22PB7qc+7aR6/2C9WqvX66paryWZeOec936oWskyl6apc1kQxJVKRUDlcod6ieO4XC6X4kJogxk9PTN7ZhSK0cwZM2b2zOju7g5tMGfOnFKhUCqWLFsLY2AF6uHy9dSm7Dbe4ZG1KzdsXHvbbbfffNftN9x7e+9gpaO7wxpTTdIoiupZqqJ2Wk/c+W3AuYOJsKF3y6sueHN3T/fsuXO7O7vOPv0ZZx19SgC2zfLhTXm/UZTJgpvZZwoowa7uW3Pfgw8IC7MqqQCOsH6w7+0ffE+5UCrG8YH7HXDqSSefetyJIdjCWBEjuRnCtBhHcokpJ+dUD1han/QtX/ZArkI+GQfgNucqbj9shYGK1Ov1OC7ced89FaQxh1mlGkQRrJ07f8HqlcuLrXgsEiirqjFm48aN9cpA3FGYXO2zE+NlQxGrVIdcLigxc7PsFis8GMozZ81ktgotlEoCfnTzo6s3rNc8RkMFTKOoe/beb9//+sY359IMgyRGQCBtVvjyUIUM1SuZd957L+Kd5LEbURSpl0Kh0FkqF7hgQRk8QQkkzVrXCjEgA6OQXHP08AyEMM3qOyMFKNAB8xfvN3/hCYcc46A3P3zPry+/5NLf/75arRVLRWVjjYWB+unIhl1H1CLU1A9sWv/AutXi/WV/uuI15770I298t6oSjbt72TT3sAAJ3NXXXrdh08bCrI5EGrVRlMDWVlw61FdX1XsfeuCSP172rDOe8e/v/XARbJBvCoPxJANSQDTx6a133P7wyke4q5BrPAz5pzQ45F4sMOdC7OpNG1auWz1z3j5BsQhVQHu6uw0Pj5OosqiQD4Igy7L+vv64Y+4oC/pUAYsbh5EMDAwkSVIMLBuWVgZjE9R2m787TKPYtAAPPrpi4+ZNtrMk460O51yaZsuXL6M9914czlE4gRA4F9QDGIKJ4k6FNkHH5oqpbcrbCvUi6n3Iho1xUA/JIAAsjEBSZAwYGGmccuShpLl6Se3Ha24izZxngxKFR+554NLz93/Oac/8yrf+8/pbbyp0d4oHG54OxdqlrO/eOg2YgmIRhk2Gn/zy52efeNqRS5Ya4nEApVlHDwQPeOjV//i7qorznEtDClWBwrAxNmCiYrnss+zXv7/09NPOOOXIpxJzw7Y6QVquCSMG/nbdtYn4GCyEtrJS8s96bEAhhI19vQ+uWnnYvH2ITG7umjt3vg2C0bPmxQS2nmabNm+Yu8d+QKNE/DYb3fMaENVKJcsyBMS5lNxmmSaiWbNm5fOVSerZbtqyORHP44GjEExgH3nk4X97z3tmdHTtPmN2yGafPfc65KClp556esSGQU0bPBkYgBUKMDWMDg3iCEsGgQEwUKs+uPrhu1c8uHLtmjWrVw8NDIo4Bnp6eubPmbt0ydK99t57/qy5FjA0XE3INCPcICpQSw24tZkvBtEJ+xx+8Oe+8dXvffP7P/l/USHyXn1O8DhtgN8VmmFDRog5E8nXrxN/2x23H3vQ4VvfZkBfOrh8xYMUGbbGe98yzYDgoRDJCM6nURCKodvuuOPkI0/MZfzc4DCR8WCgPnT7vXcHxfiJzPZvD37M45GUniC6gdZmSV22qXdzBh96gQmg1N3TbdhCARJpQxJVIbKDAwMNoVS3I6wBEMmMwcZN60UEMCK5vu/bpDDT3d2dq3RErNAHV67wUIHXpjlcMewSMGxKpbIAmwb7V65fw4pr77jF/PoXS37+s09++KNH7r4klVrI0cgxl6aQ0wqmQOYysuH1y25747velsDn05B7CYmImUk0CsJ5M2cfsnTpC8953vGHHOPhAhhWJc8gYkYOqwwiAbxGJs5LvhZh3/2qtyycv+AzX/xcpp7KoSdlIE3TKAhb3ZqGsJ2wCUEst/QNZuNF2BCDGJ6bbGsj6krR8H/7KoMb+rf40DhDqmQU0nbMZ3klc+cbXyQ+ABnAgFlo5GZt229kKpXBTVs20zjS+g6X34e5geNSsVqpsmGtZwVjklp9c3UwKMaFcgFAlmVsGs6BVpD6DoEqAwI1zvjMuVWrVnsITK4daVf3TCIj8Aw0fGokICWyzqdpmjZiOdlsD2C1DX0eACVbGyZqBVuOG2aShywYkBCizjKAUMkI7nnw/ne8590Xf+eHMwsdPMEXSFOvlYYvQTIjqUFUKg+vFhoWABm0pm/TA5f97oorrzz1aadc8MY37ztnkSdnmXJ5tfFWTTBFw9EkABKpv+DMc4ph9OFPfcILUnEwHIYhpkFql9BHmrhBREwUhgHgWXn8M4aGbSb1LM2gYhrOxFHPzDXEfI0xmSAMqYlWtDWOAaUGtxwr+AnRBCtDlSCwAbhSGzz3Jf9ywnHH//Gaq/563TVrNq51IlEUxmGhlibY0SxPI7inmLxzDQYt0TygSLkR2dGYo4b1R8QPZ9pNUqlwKvUqpPGIsXOijex2ghl7VrRslqNVVqhXEYGKksArunq6H3p05W9+f+nrX/AKGXGqbb0571tfIerybyQirxCrXXN7jPCv/3jp3fff88mPfOyw/Q42TEahDXLCJj1hy8anTCRFjmtIzzj51NXr137hf75Z7OqopwlZVpJp2WoXanmITKFQbPO35Kt0/AO8Vq3lQroXMRPado2KElGxUNjJ310SNzAwdMyBB1/w2n+NERx/0BHpv779L9f/9cq//fX2e+5cs3EDB8YzHAGA1R2/sJnZeR/AqmTElIeaGw4gbrQc04Y2CqatypATCHiCpjtjKiDCbVBFOlqhHTmazMTGGGbDxlSzxEThVX+/toK6bteizJthY9gwGyLO2Wzq3lV9fcb8Oau3bHzbB9976wN3JUBGY8G1/S04gIlgChS+8sUvO+no4+r9gwUbGp4OyNolWxRFU7wzqyeqzbSHiRZ5U4qf+mNVVUVJ9QmLbiegEEZG0Wmjj7z7fWVEyNIiqAP2eced+dn3fPx7//nt00882TweIDUyy1K8RyOkkRoGnQk+BZKca2/yLvHWlMH8/QUQEp7kWayj4anV9dYvZaTZL+dazYvUi6FV69f21yq6g/QuJZAxShDDA0ktKBcGktoHP/nva2tbPEwClzt3cvqxYcDSXNf2FhQCZYRvPO81JQpqg0PqGwlQBmRG4OSINg0QO5F6qOpFvHOUJ2u10lEn2AmFYkG9t2RYt8IF4r3E8U4tYRlF/6bNb3r16w7cc1+CxEFoBKGC4GOYOcUZr/yXl5PzobWWWVUej/WcI7tHbl/XRsy4aI7gql7V5xsq/5ln3anqJGrqNkoNylDWYb2XdQznGU0tkZ3asr2FoJZrLkvE7UD9voWPypSqiKEHV638r+9+pw4fIzITvXuTUsIoAuC4Aw8/4YijWobJViLYNK/DLgFY0gijm5SHSDH1U1JUQaKYeh1yFRVRbcucfdwbK3o3bT7hqGNf+9JXhOCmWQdQsCpBCgiXLN7vmEMOr2zuC5U64uLjYehoiKujB5dHkqxMKCdtL2BNPNfDxqNtAb6x6KkAM1eSWurddkhSMvIaK+IZNiICprhUvOzKKx7esqoOSeEnlD8VUIawEQ5hT33aSaSYvIDjdNuljFtt1z9pm9Mz833veneMIELggAxwBM/5nlVACgif+8xnFTiIwNlQ9fE+gKUl8UzhrscGWFvBHX6MD2nILMxpmjnZwXHluTWNmPK0ZxsGG3o3X3HVX0Kw99kIjXXCtesPPvCgYrEYFmJgWrCabmP22E7ghWkX+VkReLzmJS8/bNFBFsMCTu5nbxW8MpCnP/WkPXfbXaqJ2XVW9U5hSCaAcwKHPOh4BwqlTdYhYgUkE0+Rue6G61LUYxMQNdOyWUECbl6GGheTh86ZN69jRvfm3i1mmoBmuo0vBegIT9MTqfZSw2KV14OwxFpLjzzw4Ne/4DwLEYiHt82KxwQYkIFlUVXXgfjs08+sVquBDf45Aaulfw0rg49Nrh4Vt/X4UyNIXCysWrWqWq0MR2BtbW12Frt7enpaIhvGeA+m2/89zNpZGI3bTcZpmqqXjjB+95vfFgJBE6Ta1V8PODjm0FI8hGSPPRdFUZS5bFcZevuY5m0Hbdrxg7ymjnrtotoUvmvzpk2bNm2au7Bn+POTfjCCDcOQiFinEwt31aYToMsuHavCCgPKM1mU0NndNbip98PvfO9BC/exzWAzGTkCBqYOB+hVt1/z44t/evtdd9g48oZEd42lbbcqfbWojf1YtNIJ537qtp6cJKulnD3egkutViuB+vr6sLANqCbFrDqyJEmQe4im23TbmVqeY+sJQujv7Tv7lKe/5KwXkiZEtoVW2pQGPTCI2m//dNnFl1165/J7K/VKsViMgzBLEgT2SXwLbgv2pEk3o92mx8nWhJF2nCLdloojtP21KGikrDX5Y6IocvWatWGDk2ZrzcAK6nlIKgBqgdZ0yNUuuLH/2V6KiAVOJIMQ0x5z5r319efnQEWG8phCB3h4wG6q913821//9rLfP7L60TprVCpEYVkUiXMw5klUaWlMCOe2S1iPQZLImUVbKV28k5Wk9146OkrFcrmxirduxvL9lf71G9aH1pJMS1jTDU3P+JNfwlxVhSiIIyeuf/OWd77v3xfOmidIYxOnyBQgWAu+d90jv//T5b/49a96B/rVclCMu4txLam3J8/tXPVWdEKlx/5fWF85T04DgMR3z5zV09Mt4hucO82hkTELkAEPffjhRzZu3GQ6CnkZonZZctc1vY8qH7ADnzmda/mENSEk3gWeKoODL3zWc888/pQCWL1LOFEyCnPjfbf85g+//8NVf94y2B+WimFPuVarW8uVwUGfuigO8mW/C1WHsv9Hpla9J2JrAueyrmK5VCp7CIOHo5yHMasld7FAHOjBlY9kaUo+Mo/DvHJb3tKOelT7gn6yoHBUwoPQLtDznfyAaVEwjyj9QLDWhDYY6h/I4GKEBVMU4A83/eXi3/7mb3+/rupTtabQ3ekZNfWekYnPMtfT1ZXWq7vcOD9OgLWt8awMHWVn4Cl/dhyteFiC0EY9HnFqLYVkspo/fJ+DOrkgkkLbACsv2gNpRKtAAaTwCcxv/vLHoBh3dJSrQ5WW7aB9prWN3yZPjlUveXmxibKxmCj/wpxsRFRbuvNU5JRRRyIpSIY5UVrRIdxm7BhGAaa81FJ77H4bZHDrzsYrGCaiLHMi3pKJotClyaj3yiNd8isXVEPXHMT8KzFZqgBpkx2p6dmgJpkRPUmhutrIf1MM8w+p6kSRN6PGo/1/iInz4k2PBa0ybgBWK+Squd4C7xHa8B833vSJL3723Re8409/+vWVV/3lr9dcw6ENioViVBAg9S7LXBAEQRCoqi1EQ0mtScLazt4lW1lq0xLWlGHuMT6bBOxFtJ4ed+RRCnjVYLy58FCn9YhiD5fB37ji7hvvvJ2tydnl28//sVPZ2JOiRESGrDHtCzmnGPQi7eqnz7cDbdvyzUEYrcJlgAFNwoyad4xBOdUqNbnJhm/I6QyJSJmITOOL1EMl86qihNAGAOr1uiFt3jK+ntKqiysEVZW84lGjSAARkTGGmYjYew8vCm1x59NjDu57ohftE7WlG9ZhEVX4ZsE65kBErLEg/d0f/3Dzbbdu2LDBqfTMnZ2RZN6nzuULIDCWtAHBlJeOleGu7yrj/U+oEnJbsne+YcBgG3hBNU0OPfiQ4489DkBowmHDXrO4hgIEZgoqWrMUBoi/+93vGmZRrVdr1trW3tY2jpqWO9YwG2vV+SRJnHNJm+0s36vGGGutMSZ/Qr6Zc8xqWfQnBJ22lyIigmEFuBGJk6fAo1nCcWwxWiIiJkN59VhVUQ9tlL2ixjoWVUucpWmWZT7N2j8IIKWMrQmCQFll4siVFrNS3k8wGeV83FQ1yzIREZGcg5iZLTEzx022Fsnxa5oscaQEGkhTkMu91QwmIiJVEufr9cSnGQOPrl4VBAGA3r5egZJtbHC2JjBhLi3mJYgbiwqjt8A/LWDtKll1OWQYwx4qafaSF53bE3Vyew4QNVkIoQRykBC2Sirwv7/m8r9e/be4q6OepdbacZWaPIjMCkjBTiqbN0dR1F0qFzqi7u7u1m1BEFQqlYGBgWq1Wu0fyNHHM2w5Vp7SWmkBmVEAyop6tQrAsslxQZly0q72qWmywSqgyVC9tUzDQtwsTTtiTgc3b54/Z95e+y2eN2/enDlz4jguFouFOK5Uq3+75upb7rwjLAWJS8fam3KPMEYaWfKtUR0cbHWpp2dGXIg7yh2FYiGwQa1WrQwM1qu1TRs3NrYTISwVlcEjactU5f9yjUjTzB4mRaUyRM3oyGKxoxSGHXNmFMKou6e7XCpD1HvH1mZZVkuTLE03b9kyNDRUGah4FY5DMsZY49FczcrDmmD7v/85AKtdftkZMItGlFcatr/kpqRGBBlRwYa9G9Y985TTn3f6s7klWY0DEiTQCpxBvHz9g5/72pfDQsF5b4whIkucesfEznkPeOdDG7gklXoaF8u7z5t/yAEHHnrQgfPnztt7zz2LUdxZ7nTqmShCNJQNicjQUGVwcPDRRx99eOUjd9151wOPPnLvmhWJQRzHQRiSYec9jDrvDHis/YubsbUGdPRhR8zsmVGrVMT5TVs2D1aGqkl9sDJUr9dbEpequjQLgiAIwyCwe8yfO2vWzK6ubrV8w+23Vuq1QhDUqrXAWGNNdbBywL77vfA15xx16OELFy4sUKFhuIEq1CJ4zllnv/R1r167eSNFreJYkGYIj6qSVwDGmMCY/qF+Ei1E4V57LDrkpKUL5+92yJIDuzu75s2dF8dxgQsCYXCKNMkSn7q+jZtWrVp117J7H16z6o4Hlj2w5lHPMIEtFMuVoSEbBBgekMmpYqawKHUCc9NO1lzmiSiOYyIKgmBoYLA+WAmJ95qz28L5C444+NA9Fy3aY8HuCxYsCNhEURQEUYTIwaWaRhQRyCGt1msuyzZs2PDIIyvWbtpw0z133Hv/8pVrV2fQQqlMxjjNgjhqFt2QMYQKuisA1tZ8Oq1oVB4TMdGeaahPUs6dYRYSL168RGyNYuPK1U895vgL3//hoC1loVXqREQ8nOUwQZbBV+E29m6+4H3v2TLQz9ZKy5CvChFxCIwxHvU0SarJcYcfefLxJzzl6GMPX3xQhqSAwDdYZ6Eqxca68R02AjBzZoeZufuhiw/w8E5dAvnj9df86eqrbrrt1jXr13pC56wZSVYvxIUsSccVaZkordXf+973P/eUZzGUIQGsh3OQalYfHBqs1+pDQ1XnXJIkWZZFUVQIo0KxEIXRgvkLQoQGJoV+5aff+vq3vtlZ7ugIY1dPpJq+9sUv/ddXvqYzKMQIPISh0lTNFKJIYmGXpMZaT6Mpz/PqA1EUVQeH6mnVkTlyyUEnHf/U4487Zsle+5dQyFAPwEXENa1ZCgzIgxQSICgHIQU6r9B5wMK9Tn3qSQ60ORu89Z67/njVlddcf92qjeujjlIYhuK98x7/l1oURaLqvHdJWknS+TNmP/WUM556zHHHHX5kR6HUzWVABN4icMgEIDAgTrKIOIAqxMJ0xl2IefeO2UfsfWAGfTVoELV/3Hzjn/76lz9ffXVfZSgshOSEdirz+sRGzClJWK2SDVO8c0e4F2SsGZ62nvbX2NheRC3bIFJ4X0t94p93+jmf/MjHOigKGg/NLd9NLwkjQFDNalEQe9C999/9wU987JFVj5Y6O5w0jcGicaHgKr5UKG7YsKEclc446dTnn33OU444JgIXEYRAjAjwDCPqARAZVVHAEjNZAB6+llXECxu2xhQ5OOf4U047/mkr16/55e8v+emvfznYP8jFoJYmhmiUMSs3ZjuRSq12x913HXLgQXN6Zs4KuwzIwpQQdAXRbj3d6GmMHYFaFWQ9xMNHiBIkThLPVCwVPbRUKNT7Bm0mn/7QR5956pkWzKAMzoBlhO2bVfy6Vasr/QO2GHq41txI27CntTp5OeGY48495zlnH39SmaNEE4IhCMHm6rYSGVgCPLwB530DEDBrw6bmdwu6Zx563CmHHLXiJet+c91ffvjLn65cuXLGzJk7cj/sCk1UkySpVipHLj30hU8/66yTnj53xqwS4jrqFux8LctcGAY1nxaCIkAJfABT5GIdaaYuIMOKzKfIC6AxBWALsohPO/Jppx150p3n3v/by3//89/8cmioGneU3JORTph7ls2U4cJOjhktX/tUBCUZs7t2qDNmODHKsBEg8LACI3BjLBtGUe0dTGr1ud0z9t5z39ef95ozn3KqASzItNEDteTd3KCZBFRH8qOLf/Kt736n5tLOmTOyLMuhSi07Qt/gAImuWfnosUcc9a43X/C0JUdn8CHYuXpgFBCfpoiMQcBk6sjqPrntjtsfeWSFEubOm7vkgCW7d+9GARUCzgMuBCpJvSsq7j938Tteff4LnvPcb3/vfy/50++jYpwDpapqmztcCMzUPbPn4l//6sorriiH8f5773PsUcecccqp82fMCQAjsBxYsECdT52IqOZWcwasIQEbaIjo/mXLLXFWT2ITfO1znz/+kCMi2MzV1QaZy8q2mIkDoNycRqbly5b1DwwU4hl5XStPw0kV+UTMnzPvX1/zurNOOCOClsG+WouKMUCZZIbZQ2tIHbQv7V2xYsX99y9PkmTu3Hl777333Llzy4gNKGiArMYKqN1vzu5veO5555x99v/+7//+5tJLyXCrgM1OE0AkoB3oKOT2XZNUa7vNmfuat7/rOWc8Yzd02eZqjWFFhYwNTTzoq0EQDSG7/d47rrr2mlWrVm3etKlYKs6ePfuk45963OFHdhbzSlT5wOa04BISGfChu+9/0Gv3f8E553zrf//nymuvIUOen5yBbReJlCY7UOzjNYvb+SkZKVvJBLNqGTwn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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#edf1ef', 'ANTES', p.a], [C.na, '#f3f0ec', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#f3f0ec'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#edf1ef'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#edf1ef']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
