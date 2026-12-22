// Entrenador de la tabla periódica · corrector (sin DOM: se prueba con node herramientas/probar-motor.js)
// Resultado: { r: 'ok' | 'amb' | 'bad' | 'pista', tit, linea, nota }
// ok: correcto (sin tilde también, enseñando la grafía) · amb: casi (mayúscula del símbolo, una letra)
// bad: es otro elemento o no existe · pista: ha contestado otra cosa (el nombre en vez del símbolo): no cuenta
(function (raiz) {
  'use strict';
  var E = raiz.ELEMENTOS, L = raiz.LENGUA, tr = raiz.tr;
  var art = L.art, el = L.el, El = L.El, elB = L.elB, del = L.del;

  function sinTildes(s) { return s.normalize('NFD').replace(/[\u0300-\u036f·]/g, ''); }
  function norm(s) { return sinTildes(String(s).toLowerCase()).replace(/\s+/g, ' ').trim(); }
  function nombres(Z) { var e = E[Z - 1]; return [e.n].concat(e.alt || [], e.eq || []); } // eq: formas equivalentes (en euskera, sin artículo)
  function porNombre(t) {
    var n = norm(t); if (!n) return 0;
    for (var z = 1; z <= 118; z++) if (nombres(z).some(function (x) { return norm(x) === n; })) return z;
    return 0;
  }
  function porSimbolo(t, exacto) {
    t = String(t).trim();
    for (var z = 1; z <= 118; z++) if (exacto ? E[z - 1].s === t : E[z - 1].s.toLowerCase() === t.toLowerCase()) return z;
    return 0;
  }
  function distancia(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function nom(Z) { return E[Z - 1].n; }
  function sim(Z) { return E[Z - 1].s; }
  var esc = function (s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };

  // Idea errónea típica: inventar el símbolo con las letras del nombre en su idioma
  // (So para sodio, Po para potasio, Hi para hierro, Pl para plata). Solo si el símbolo real
  // no sale así: entonces se explica que viene del latín o del griego.
  function inventado(t, Z) {
    var n = sinTildes(nom(Z)).toLowerCase(), s = sim(Z), a = sinTildes(t).toLowerCase();
    if (!a || a.length > 2 || a[0] !== n[0]) return false;
    if (a.length === 2 && n.indexOf(a[1], 1) < 0) return false;
    var sl = s.toLowerCase();
    return sl[0] !== n[0] || (sl.length === 2 && n.indexOf(sl[1], 1) < 0);
  }
  function notaLatin(Z) {
    var e = E[Z - 1];
    return tr('Los símbolos no siempre salen del nombre en castellano: muchos vienen del latín o del griego. <b>{s}</b> viene de <i>{so}</i>.', { s: e.s, so: e.so });
  }
  // Pide el símbolo del elemento Z
  function simbolo(txt, Z) {
    var t = String(txt).trim(), s = sim(Z);
    if (!t) return { r: 'pista', tit: tr('Escribe un símbolo'), linea: tr('Una o dos letras: la primera en mayúscula.') };
    if (t === s) return { r: 'ok', tit: tr('¡Correcto!'), linea: tr('<b>{s}</b> es {el}.', { s: s, el: el(Z) }) };
    if (t.toLowerCase() === s.toLowerCase()) {
      return { r: 'amb', tit: tr('Casi: cuidado con la mayúscula'), linea: tr(s.length > 1 ? 'Se escribe <b>{s}</b>: la primera letra en mayúscula y la segunda en minúscula.' : 'Se escribe <b>{s}</b>: la primera letra en mayúscula.', { s: s }),
        nota: s.length > 1 && t === t.toUpperCase() ? tr('Con las dos en mayúscula serían dos elementos: <b>{t}</b> se leería como {x}.', { t: t, x: t.split('').map(function (l) { var z = porSimbolo(l, true); return z ? l + ' (' + nom(z) + ')' : l; }).join(' ' + tr('y') + ' ') }) : '' };
    }
    var z = porSimbolo(t, true), lat = inventado(t, Z) && E[Z - 1].so ? notaLatin(Z) : '';
    if (z) return { r: 'bad', tit: tr('No: ese es otro elemento'), linea: tr('<b>{t}</b> es {el}. {El} es <b>{s}</b>.', { t: esc(t), el: el(z), El: El(Z), s: s }), nota: lat, otro: z };
    z = porSimbolo(t, false);
    if (z) return { r: 'bad', tit: tr('No'), linea: tr('Escrito bien, <b>{t}</b> es {el}. {El} es <b>{s}</b>.', { t: sim(z), el: el(z), El: El(Z), s: s }), nota: lat, otro: z };
    z = porNombre(t);
    if (z === Z) return { r: 'pista', tit: tr('Ese es su nombre'), linea: tr('Ahora escribe su <b>símbolo</b>: una o dos letras.') };
    if (z) return { r: 'pista', tit: tr('Has escrito un nombre'), linea: tr('Aquí se pide el <b>símbolo</b>, una o dos letras.') };
    return { r: 'bad', tit: tr('No existe ese símbolo'), linea: tr('{El} es <b>{s}</b>.', { El: El(Z), s: s }), nota: lat };
  }

  // Pide el nombre del elemento Z
  function nombre(txt, Z) {
    var t = String(txt).trim(), n = norm(t);
    if (!n) return { r: 'pista', tit: tr('Escribe un nombre'), linea: tr('Por ejemplo: {n}.', { n: nom(Z === 26 ? 29 : 26) }) };
    var buenos = nombres(Z), i, eq = E[Z - 1].eq || [];
    for (i = 0; i < buenos.length; i++) {
      if (norm(buenos[i]) === n) {
        if (eq.indexOf(buenos[i]) >= 0) i = 0;
        var exacto = t.toLowerCase().replace(/\s+/g, ' ') === buenos[i] || eq.indexOf(t.toLowerCase()) >= 0;
        var r = { r: 'ok', tit: tr('¡Correcto!'), linea: tr('<b>{s}</b> es {el}.', { s: sim(Z), el: elB(Z, buenos[i]) }) };
        if (i > 0) r.nota = tr('También se llama <b>{n}</b>; los dos nombres valen.', { n: nom(Z) });
        else if (!exacto && sinTildes(buenos[i]) !== buenos[i]) r.nota = tr('Se escribe <b>{n}</b>, con tilde.', { n: buenos[i] });
        return r;
      }
    }
    if (porSimbolo(t, false) === Z && t.length <= 3) return { r: 'pista', tit: tr('Ese es su símbolo'), linea: tr('Ahora escribe su <b>nombre</b>.') };
    var z = porNombre(t);
    if (z) return { r: 'bad', tit: tr('No: ese es otro elemento'), linea: tr('{El} es <b>{t}</b>. <b>{s}</b> es {el}.', { El: El(z), t: sim(z), s: sim(Z), el: elB(Z) }), otro: z };
    for (i = 0; i < buenos.length; i++) {
      var b = norm(buenos[i]);
      if (b.length >= 5 && distancia(n, b) === 1) return { r: 'amb', tit: tr('Casi: revisa cómo se escribe'), linea: tr('Se escribe <b>{s}</b>.', { s: eq.indexOf(buenos[i]) >= 0 ? nom(Z) : buenos[i] }) };
    }
    return { r: 'bad', tit: tr('No'), linea: tr('<b>{s}</b> es {el}.', { s: sim(Z), el: elB(Z) }) };
  }

  // Vale el símbolo o el nombre («¿Qué elemento es?», «¿Quién soy?»)
  function cualquiera(txt, Z) {
    var t = String(txt).trim();
    if (!t) return { r: 'pista', tit: tr('Escribe el símbolo o el nombre'), linea: tr('Cualquiera de los dos vale.') };
    if ((t.length <= 3 && porSimbolo(t, false) || t.length <= 2) && !porNombre(t)) return simbolo(t, Z);
    return nombre(t, Z);
  }

  raiz.MOTOR = { art: art, el: el, El: El, elB: elB, del: del, simbolo: simbolo, nombre: nombre, cualquiera: cualquiera, norm: norm, porNombre: porNombre, porSimbolo: porSimbolo };
})(typeof window !== 'undefined' ? window : globalThis);
