// Entrenador de la tabla periódica · corrector (sin DOM: se prueba con node herramientas/probar-motor.js)
// Resultado: { r: 'ok' | 'amb' | 'bad' | 'pista', tit, linea, nota }
// ok: correcto (sin tilde también, enseñando la grafía) · amb: casi (mayúscula del símbolo, una letra)
// bad: es otro elemento o no existe · pista: ha contestado otra cosa (el nombre en vez del símbolo): no cuenta
(function (raiz) {
  'use strict';
  var E = raiz.ELEMENTOS;

  function sinTildes(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function norm(s) { return sinTildes(String(s).toLowerCase()).replace(/\s+/g, ' ').trim(); }
  function nombres(Z) { var e = E[Z - 1]; return [e.n].concat(e.alt || []); }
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
  // Artículo: todos los elementos son masculinos menos la plata
  var FEM = { 47: 1 };
  function art(Z) { return FEM[Z] ? 'la' : 'el'; }
  function el(Z) { return art(Z) + ' ' + nom(Z); }
  function El(Z) { var a = el(Z); return a[0].toUpperCase() + a.slice(1); }
  function del(Z) { return FEM[Z] ? 'de la ' + nom(Z) : 'del ' + nom(Z); }
  function sim(Z) { return E[Z - 1].s; }
  var esc = function (s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };

  // Idea errónea típica: inventar el símbolo con las letras del nombre en castellano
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
    return 'Los símbolos no siempre salen del nombre en castellano: muchos vienen del latín o del griego. <b>' + e.s + '</b> viene de <i>' + e.so + '</i>.';
  }
  // Pide el símbolo del elemento Z
  function simbolo(txt, Z) {
    var t = String(txt).trim(), s = sim(Z);
    if (!t) return { r: 'pista', tit: 'Escribe un símbolo', linea: 'Una o dos letras: la primera en mayúscula.' };
    if (t === s) return { r: 'ok', tit: '¡Correcto!', linea: '<b>' + s + '</b> es ' + el(Z) + '.' };
    if (t.toLowerCase() === s.toLowerCase()) {
      return { r: 'amb', tit: 'Casi: cuidado con la mayúscula', linea: 'Se escribe <b>' + s + '</b>: la primera letra en mayúscula' + (s.length > 1 ? ' y la segunda en minúscula' : '') + '.',
        nota: s.length > 1 && t === t.toUpperCase() ? 'Con las dos en mayúscula serían dos elementos: <b>' + t + '</b> se leería como ' + t.split('').map(function (l) { var z = porSimbolo(l, true); return z ? l + ' (' + nom(z) + ')' : l; }).join(' y ') + '.' : '' };
    }
    var z = porSimbolo(t, true), lat = inventado(t, Z) && E[Z - 1].so ? notaLatin(Z) : '';
    if (z) return { r: 'bad', tit: 'No: ese es otro elemento', linea: '<b>' + esc(t) + '</b> es ' + el(z) + '. ' + El(Z) + ' es <b>' + s + '</b>.', nota: lat, otro: z };
    z = porSimbolo(t, false);
    if (z) return { r: 'bad', tit: 'No', linea: 'Escrito bien, <b>' + sim(z) + '</b> es ' + el(z) + '. ' + El(Z) + ' es <b>' + s + '</b>.', nota: lat, otro: z };
    z = porNombre(t);
    if (z === Z) return { r: 'pista', tit: 'Ese es su nombre', linea: 'Ahora escribe su <b>símbolo</b>: una o dos letras.' };
    if (z) return { r: 'pista', tit: 'Has escrito un nombre', linea: 'Aquí se pide el <b>símbolo</b>, una o dos letras.' };
    return { r: 'bad', tit: 'No existe ese símbolo', linea: El(Z) + ' es <b>' + s + '</b>.', nota: lat };
  }

  // Pide el nombre del elemento Z
  function nombre(txt, Z) {
    var t = String(txt).trim(), n = norm(t);
    if (!n) return { r: 'pista', tit: 'Escribe un nombre', linea: 'Por ejemplo: hierro.' };
    var buenos = nombres(Z), i;
    for (i = 0; i < buenos.length; i++) {
      if (norm(buenos[i]) === n) {
        var exacto = t.toLowerCase().replace(/\s+/g, ' ') === buenos[i];
        var r = { r: 'ok', tit: '¡Correcto!', linea: '<b>' + sim(Z) + '</b> es el <b>' + buenos[i] + '</b>.' };
        if (i > 0) r.nota = 'También se llama <b>' + nom(Z) + '</b>; los dos nombres valen.';
        else if (!exacto && sinTildes(buenos[i]) !== buenos[i]) r.nota = 'Se escribe <b>' + buenos[i] + '</b>, con tilde.';
        return r;
      }
    }
    if (porSimbolo(t, false) === Z && t.length <= 3) return { r: 'pista', tit: 'Ese es su símbolo', linea: 'Ahora escribe su <b>nombre</b>.' };
    var z = porNombre(t);
    if (z) return { r: 'bad', tit: 'No: ese es otro elemento', linea: El(z) + ' es <b>' + sim(z) + '</b>. <b>' + sim(Z) + '</b> es ' + art(Z) + ' <b>' + nom(Z) + '</b>.', otro: z };
    for (i = 0; i < buenos.length; i++) {
      var b = norm(buenos[i]);
      if (b.length >= 5 && distancia(n, b) === 1) return { r: 'amb', tit: 'Casi: revisa cómo se escribe', linea: 'Se escribe <b>' + buenos[i] + '</b>.' };
    }
    return { r: 'bad', tit: 'No', linea: '<b>' + sim(Z) + '</b> es ' + art(Z) + ' <b>' + nom(Z) + '</b>.' };
  }

  // Vale el símbolo o el nombre («¿Qué elemento es?», «¿Quién soy?»)
  function cualquiera(txt, Z) {
    var t = String(txt).trim();
    if (!t) return { r: 'pista', tit: 'Escribe el símbolo o el nombre', linea: 'Cualquiera de los dos vale.' };
    if ((t.length <= 3 && porSimbolo(t, false) || t.length <= 2) && !porNombre(t)) return simbolo(t, Z);
    return nombre(t, Z);
  }

  raiz.MOTOR = { art: art, el: el, El: El, del: del, simbolo: simbolo, nombre: nombre, cualquiera: cualquiera, norm: norm, porNombre: porNombre, porSimbolo: porSimbolo };
})(typeof window !== 'undefined' ? window : globalThis);
