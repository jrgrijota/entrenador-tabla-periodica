// Entrenador de la tabla periódica · Hoja imprimible (tabla muda con casillas numeradas + listas)
// Mismo código → misma hoja con los elementos marcados. Modelos A y B con distintos elementos.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var TP = window.TP, E = window.ELEMENTOS, A = window.APP, tr = window.tr;
  var LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  // sec: todo (tabla muda + listas) · tabla (solo la tabla muda, para el examen) · listas (solo símbolos y nombres)
  var op = { n: 24, ab: true, sol: true, ref: true, codigo: '', sec: 'todo' };
  var SECS = [['todo', tr('Todo')], ['tabla', tr('Solo tabla muda')], ['listas', tr('Solo listas')]];
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('n')) op.n = Math.max(12, Math.min(36, Math.round(+q.get('n') / 6) * 6 || 24));
    if (['todo', 'tabla', 'listas'].indexOf(q.get('sec')) >= 0) op.sec = q.get('sec');
    if (/^[A-Z]{4}$/i.test(q.get('codigo') || '')) op.codigo = q.get('codigo').toUpperCase();
  })();
  function nuevoCodigo() { var s = ''; for (var i = 0; i < 4; i++) s += LETRAS[Math.floor(Math.random() * LETRAS.length)]; return s; }
  if (!op.codigo) op.codigo = nuevoCodigo();

  function azar(semilla) { // mulberry32
    var h = 1779033703; for (var i = 0; i < semilla.length; i++) { h = Math.imul(h ^ semilla.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    var a = h >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function barajar(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  // Reparte los elementos: casillas, símbolos y nombres; A y B sin repetir si hay bastantes
  function modelos() {
    var r = azar(op.codigo + ':' + A.elegidos().join('.')), el = A.elegidos(), k = op.n / 3;
    var lista = barajar(el, r), res = [];
    for (var m = 0; m < (op.ab ? 2 : 1); m++) {
      var desde = lista.length >= 2 * op.n ? m * op.n : 0, base = desde ? lista.slice(desde) : barajar(el, r);
      var usa = base.slice(0, Math.min(op.n, base.length)), L = usa.length, nc, ns;
      if (op.sec === 'tabla') { nc = L; ns = 0; }
      else if (op.sec === 'listas') { nc = 0; ns = Math.ceil(L / 2); }
      else { nc = usa.length >= op.n ? k : Math.max(1, Math.floor(L / 3)); ns = nc; }
      var cas = usa.slice(0, nc).sort(function (a, b) { return a - b; }), sim = usa.slice(nc, nc + ns), nom = usa.slice(nc + ns, op.sec === 'todo' ? nc + 2 * ns : L);
      var pedidos = {}; usa.forEach(function (z) { pedidos[z] = 1; });
      var refs = op.ref && cas.length ? [1, 2, 3, 11, 19, 6, 8, 10, 18, 26, 29, 36].filter(function (z) { return !pedidos[z]; }).slice(0, 8) : [];
      res.push({ letra: 'AB'[m], cas: cas, sim: sim, nom: nom, refs: refs });
    }
    return res;
  }

  function tablaMuda(mo, conSol) {
    var num = {}; mo.cas.forEach(function (z, i) { num[z] = i + 1; });
    var h = '<div class="tm">';
    for (var g = 1; g <= 18; g++) h += '<span class="tm-g" style="grid-area:1/' + (g + 1) + '">' + g + '</span>';
    for (var p = 1; p <= 7; p++) h += '<span class="tm-p" style="grid-area:' + (p + 1) + '/1">' + p + '</span>';
    for (var z = 1; z <= 118; z++) {
      var ps = TP.pos(z), cls = 'tm-c', txt = '';
      if (num[z]) { cls += ' pide'; txt = '<small>' + num[z] + '</small>' + (conSol ? '<b>' + E[z - 1].s + '</b>' : ''); }
      else if (mo.refs.indexOf(z) >= 0) { cls += ' ref'; txt = '<b>' + E[z - 1].s + '</b>'; }
      h += '<span class="' + cls + '" style="grid-area:' + (ps[0] + 1) + '/' + (ps[1] + 1) + '">' + txt + '</span>';
    }
    return h + '</div>';
  }
  function cabecera(mo, tit) {
    return '<div class="a4-cab"><div><b>' + tit + '</b><span>' + tr('Entrenador de la tabla periódica') + ' · simulaciencia.es</span></div><div class="a4-cod">' + (op.ab ? tr('Modelo {m}', { m: mo.letra }) + ' · ' : '') + tr('código {c}', { c: op.codigo }) + '</div></div>';
  }
  function pagina(mo) {
    var h = '<div class="a4">' + cabecera(mo, tr('La tabla periódica')) + '<div class="a4-alumno"><span>' + tr('Nombre:') + '</span><span>' + tr('Curso:') + '</span><span>' + tr('Fecha:') + '</span></div>';
    var k = 0;
    if (mo.cas.length) {
      h += '<h3>' + (++k) + '. ' + tr('Escribe en cada casilla numerada el símbolo de su elemento y, en la lista, su nombre.') + '</h3>' + tablaMuda(mo, false);
      h += '<ol class="a4-lista cols3">' + mo.cas.map(function (z, i) { return '<li><span class="n">' + (i + 1) + '.</span><span class="linea"></span></li>'; }).join('') + '</ol>';
    }
    if (mo.sim.length) h += '<h3>' + (++k) + '. ' + tr('Escribe el símbolo de estos elementos.') + '</h3><ol class="a4-lista cols4">' + mo.sim.map(function (z, i) { return '<li><span class="n">' + (i + 1) + '.</span>' + E[z - 1].n + ' <span class="linea corta"></span></li>'; }).join('') + '</ol>';
    if (mo.nom.length) h += '<h3>' + (++k) + '. ' + tr('Escribe el nombre de estos elementos.') + '</h3><ol class="a4-lista cols4">' + mo.nom.map(function (z, i) { return '<li><span class="n">' + (i + 1) + '.</span><b>' + E[z - 1].s + '</b> <span class="linea"></span></li>'; }).join('') + '</ol>';
    return h + '</div>';
  }
  function soluciones(ms) {
    var h = '<div class="a4 sol">' + cabecera(ms[0], tr('Soluciones'));
    ms.forEach(function (mo) {
      var k = 0;
      h += '<div class="sol-mod">' + (op.ab ? '<h3>' + tr('Modelo {m}', { m: mo.letra }) + '</h3>' : '') + (mo.cas.length ? tablaMuda(mo, true) : '') +
        (mo.cas.length ? '<p><b>' + (++k) + '.</b> ' + mo.cas.map(function (z, i) { return (i + 1) + '. ' + E[z - 1].s + ' ' + E[z - 1].n; }).join(' · ') + '</p>' : '') +
        (mo.sim.length ? '<p><b>' + (++k) + '.</b> ' + mo.sim.map(function (z, i) { return (i + 1) + '. ' + E[z - 1].s; }).join(' · ') + '</p>' : '') +
        (mo.nom.length ? '<p><b>' + (++k) + '.</b> ' + mo.nom.map(function (z, i) { return (i + 1) + '. ' + E[z - 1].n + (E[z - 1].alt ? ' (' + tr('o') + ' ' + E[z - 1].alt[0] + ')' : ''); }).join(' · ') + '</p>' : '') + '</div>';
    });
    return h + '<p class="nota-sol">' + tr('Sin tilde, dad el nombre por bueno y corregid la grafía. En el símbolo, la mayúscula cuenta: Co es el cobalto; CO, el monóxido de carbono.') + '</p></div>';
  }

  function pintar() {
    $('h-n').textContent = op.n;
    $('h-reparto').textContent = op.sec === 'tabla' ? tr('{n} casillas en la tabla muda', { n: op.n }) : op.sec === 'listas' ? tr('{n} símbolos + {n} nombres', { n: op.n / 2 }) : tr('{n} casillas + {n} símbolos + {n} nombres', { n: op.n / 3 });
    $('h-seg').innerHTML = SECS.map(function (x) { return '<button type="button" role="radio" aria-checked="' + (op.sec === x[0]) + '" data-s="' + x[0] + '"' + (op.sec === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('');
    $('h-seg').querySelectorAll('button').forEach(function (b) { b.onclick = function () { op.sec = b.dataset.s; pintar(); }; });
    $('h-ref').disabled = op.sec === 'listas';
    $('h-codigo').value = op.codigo;
    [['h-ab', 'ab'], ['h-sol', 'sol'], ['h-ref', 'ref']].forEach(function (x) { $(x[0]).setAttribute('aria-checked', String(op[x[1]])); });
    var ms = modelos(), h = ms.map(pagina).join('');
    if (op.sol) h += soluciones(ms);
    var aviso = A.elegidos().length < op.n ? '<p class="hoja-aviso">' + tr(op.ab ? 'Con {k} elementos marcados no da para {n} ejercicios distintos: la hoja tiene menos y A y B repiten elementos.' : 'Con {k} elementos marcados no da para {n} ejercicios distintos: la hoja tiene menos.', { k: A.elegidos().length, n: op.n }) + '</p>' : '';
    $('h-paginas').innerHTML = aviso + h;
  }
  $('h-menos').onclick = function () { op.n = Math.max(12, op.n - 6); pintar(); };
  $('h-mas').onclick = function () { op.n = Math.min(36, op.n + 6); pintar(); };
  [['h-ab', 'ab'], ['h-sol', 'sol'], ['h-ref', 'ref']].forEach(function (x) { $(x[0]).onclick = function () { op[x[1]] = !op[x[1]]; pintar(); }; });
  $('h-dado').onclick = function () { op.codigo = nuevoCodigo(); pintar(); };
  $('h-codigo').oninput = function () { var v = $('h-codigo').value.toUpperCase().replace(/[^A-Z]/g, ''); if (v.length === 4) { op.codigo = v; pintar(); } };
  $('h-imprimir').onclick = function () { window.print(); };
  $('h-enlace').onclick = function () {
    var u = window.ENLACE_CLASE().replace(/&modo=\w+/, '') + '&modo=hoja&codigo=' + op.codigo + '&n=' + op.n + (op.sec !== 'todo' ? '&sec=' + op.sec : '');
    if (navigator.clipboard) navigator.clipboard.writeText(u);
    $('h-enlace').textContent = tr('¡Copiado!'); setTimeout(function () { $('h-enlace').textContent = tr('Copiar enlace'); }, 1800);
  };
  window.HOJA = { pintar: pintar };
  if (document.body.classList.contains('en-hoja')) pintar();
})();
