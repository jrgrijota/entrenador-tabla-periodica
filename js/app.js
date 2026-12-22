// Entrenador de la tabla periódica · la aplicación (Practicar, Reto y Clase; la Hoja está en hoja.js)
(function () {
  'use strict';
  var E = window.ELEMENTOS, TP = window.TP, M = window.MOTOR, tr = window.tr, LANG = window.LENGUA.lang;
  var $ = function (id) { return document.getElementById(id); };
  var CLAVE = 'entrenador-tabla-periodica';
  var MOVIL = function () { return window.innerWidth <= 760; };
  var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Tipos de ejercicio ----------
  var TIPOS = [
    { id: 'simbolo', n: tr('Escribe el símbolo'), d: tr('Te doy el nombre'), p: tr('SÍMBOLO') },
    { id: 'nombre', n: tr('Escribe el nombre'), d: tr('Te doy el símbolo'), p: tr('NOMBRE') },
    { id: 'donde', n: tr('¿Dónde está?'), d: tr('Toca su casilla'), p: tr('¿DÓNDE ESTÁ?') },
    { id: 'cual', n: tr('¿Qué elemento es?'), d: tr('Se ilumina su casilla'), p: tr('¿QUÉ ELEMENTO ES?') },
    { id: 'familia', n: tr('¿De qué familia es?'), d: tr('Elige su familia'), p: tr('FAMILIA') },
    { id: 'metal', n: tr('¿Metal o no metal?'), d: tr('La escalera de la tabla'), p: tr('¿METAL O NO METAL?') },
    { id: 'quien', n: tr('¿Quién soy?'), d: tr('Adivinanzas con pistas'), p: tr('¿QUIÉN SOY?') },
  ];
  var TIPO = {}; TIPOS.forEach(function (t) { TIPO[t.id] = t; });

  // ---------- Elementos: preajustes ----------
  function zs(l) { return l.map(function (s) { return M.porSimbolo(s, true); }); }
  var PRESETS = [
    { id: 'basicos', n: tr('Los básicos'), l: function () { return zs(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Pb', 'Sn', 'Br', 'I']); } },
    { id: 'formular', n: tr('Para formular'), l: function () { return zs(['H', 'Li', 'Na', 'K', 'Rb', 'Cs', 'Be', 'Mg', 'Ca', 'Sr', 'Ba', 'B', 'Al', 'C', 'Si', 'Sn', 'Pb', 'N', 'P', 'As', 'Sb', 'O', 'S', 'Se', 'Te', 'F', 'Cl', 'Br', 'I', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Cd', 'Pt']); } },
    { id: 'principales', n: tr('Grupos 1, 2 y 13-18'), l: function () { var r = []; for (var z = 1; z <= 86; z++) { var g = TP.grupo(z); if (g && (g <= 2 || g >= 13)) r.push(z); } return r; } },
    { id: 'todos', n: tr('Todos (118)'), l: function () { var r = []; for (var z = 1; z <= 118; z++) r.push(z); return r; } },
  ];

  // ---------- Estado ----------
  var cfg = { tipos: { simbolo: 1, nombre: 1, donde: 1, cual: 1, familia: 1, metal: 1 }, el: {}, capas: true };
  // n: sabe quién es (símbolo y nombre) · p: sabe dónde está (posición, familia, metal) · reto: mejor reto
  var prog = { n: {}, p: {}, racha: 0, mejor: 0 };
  var IDENT = { simbolo: 1, nombre: 1, cual: 1, quien: 1 }, LUGAR = { donde: 1, cual: 1, familia: 1, metal: 1 };
  function guardar() { try { localStorage.setItem(CLAVE + '-cfg', JSON.stringify({ tipos: cfg.tipos, el: Object.keys(cfg.el).map(Number), capas: cfg.capas })); localStorage.setItem(CLAVE + '-progreso', JSON.stringify(prog)); } catch (e) { /* nada */ } }
  function ponerPreset(id) { cfg.el = {}; PRESETS.filter(function (p) { return p.id === id; })[0].l().forEach(function (z) { cfg.el[z] = 1; }); }
  (function cargar() {
    var c = null, p = null;
    try { c = JSON.parse(localStorage.getItem(CLAVE + '-cfg')); p = JSON.parse(localStorage.getItem(CLAVE + '-progreso')); } catch (e) { /* nada */ }
    ponerPreset('basicos');
    if (c) { if (c.tipos) cfg.tipos = c.tipos; if (c.el && c.el.length) { cfg.el = {}; c.el.forEach(function (z) { cfg.el[z] = 1; }); } cfg.capas = c.capas !== false; }
    if (p && p.n) { prog = p; prog.p = prog.p || {}; }
    // Lo que manda el enlace de clase
    var q = new URLSearchParams(location.search);
    if (q.get('tipos')) { cfg.tipos = {}; q.get('tipos').split(',').forEach(function (t) { if (TIPO[t]) cfg.tipos[t] = 1; }); }
    if (q.get('el')) {
      var v = q.get('el');
      if (PRESETS.some(function (x) { return x.id === v; })) ponerPreset(v);
      else { var nuevo = {}; v.split(',').forEach(function (s) { var z = M.porSimbolo(s, true); if (z) nuevo[z] = 1; }); if (Object.keys(nuevo).length) cfg.el = nuevo; }
    }
    if (q.get('capas')) cfg.capas = q.get('capas') !== '0';
    if (!Object.keys(cfg.tipos).length) cfg.tipos = { simbolo: 1, nombre: 1 };
  })();
  function elegidos() { return Object.keys(cfg.el).map(Number).sort(function (a, b) { return a - b; }); }
  function nivel(z) { return prog.n[z] || 0; }
  function dominado(z) { return nivel(z) >= 3; }
  function nivelP(z) { return prog.p[z] || 0; }
  function sabeDonde(z) { return nivelP(z) >= 2; }
  function hayF() { return elegidos().some(function (z) { return TP.pos(z)[0] > 7; }); }

  // ---------- Modo ----------
  var modo = 'practicar';
  var reto = null;     // { i, fallos, aciertos, t0, lista }
  var clase = { equipos: [0, 0, 0, 0], n: 4, tapado: true, reloj: null };
  var ej = null;       // ejercicio en curso: { z, tipo, hecho, elegida }
  var recientes = [], repaso = [], cuenta = 0;

  // ---------- Tabla grande ----------
  var tabla = TP.crear($('tabla'), { onToca: tocarCasilla });
  var mini = TP.crear($('mini-tabla'), { etiquetas: false, hueco: false });

  function pintarTabla() {
    var mostrarFam = !(ej && !ej.hecho && ej.tipo === 'familia');
    for (var z = 1; z <= 118; z++) {
      var c = tabla.celdas[z], b = c.firstChild, en = !!cfg.el[z], lv = nivel(z), fam = TP.familia(z);
      c.className = 'c';
      c.style.removeProperty('--fc');
      var ver = en && dominado(z) && modo !== 'clase';
      if (en && modo !== 'clase' && sabeDonde(z)) c.classList.add('pos');
      if (!en) c.classList.add('fuera');
      else if (ver) { c.classList.add('dom'); if (mostrarFam) c.style.setProperty('--fc', TP.FAM[fam].c); else c.classList.add('neutra'); }
      else c.classList.add('lv' + Math.min(lv, 2));
      b.textContent = ver ? E[z - 1].s : '';
      c.setAttribute('aria-label', (ver ? E[z - 1].s + ', ' + E[z - 1].n + ', ' : '') + TP.lugar(z) + (en ? '' : ', ' + tr('no sale')));
      c.disabled = false;
    }
    if (ej) {
      var d = tabla.celdas[ej.z];
      if (!ej.hecho && (ej.tipo === 'cual' || ej.tipo === 'familia' || ej.tipo === 'metal')) { d.classList.add('diana'); d.firstChild.textContent = ej.tipo === 'cual' ? '?' : E[ej.z - 1].s; d.setAttribute('aria-label', tr('casilla iluminada') + ', ' + TP.lugar(ej.z)); }
      if (ej.hecho) { d.classList.add('sol', ej.res === 'ok' ? 'bien' : ej.res === 'amb' ? 'casi' : 'mal'); d.style.setProperty('--fc', TP.FAM[TP.familia(ej.z)].c); d.firstChild.textContent = E[ej.z - 1].s; }
      if (ej.elegida && ej.elegida !== ej.z) { var t = tabla.celdas[ej.elegida]; t.classList.add(ej.hecho ? 'tocada-mal' : 'tocada'); if (!ej.hecho && MOVIL()) t.firstChild.textContent = ''; }
    }
  }
  function pintarMini() {
    for (var z = 1; z <= 118; z++) {
      var c = mini.celdas[z]; c.className = 'c' + (cfg.el[z] ? ' en' : '') + (cfg.el[z] && dominado(z) ? ' dom' : '');
      if (cfg.el[z] && dominado(z)) c.style.setProperty('--fc', TP.FAM[TP.familia(z)].c); else c.style.removeProperty('--fc');
      c.disabled = true;
    }
    var l = elegidos(), d = l.filter(dominado).length;
    $('el-cuenta').innerHTML = tr('<b>{p}</b> ({n}) · {d} dominados', { p: nombrePreset(), n: l.length, d: d });
  }
  function nombrePreset() {
    var l = elegidos().join(',');
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].l().sort(function (a, b) { return a - b; }).join(',') === l) return PRESETS[i].n;
    return tr('Tu selección');
  }

  // Tamaño de las casillas: que la tabla quepa en lo que queda bajo la tarjeta
  function medir() {
    var m = $('marco-tabla');
    if (m.hidden) return;
    var w = m.clientWidth, h = m.clientHeight, et = MOVIL() ? 0 : 1;
    var gap = MOVIL() ? 2 : 3, lab = et ? 24 : 0;
    var cw = (w - lab - 18 * gap) / 18;
    var sinF = !hayF() && modo !== 'hoja';
    $('tabla').classList.toggle('sin-f', sinF);
    var filas = sinF ? 7.6 : 9.05;
    var ch = MOVIL() ? cw : (h - (et ? 22 : 0) - (sinF ? 8 : 9) * gap - 10) / filas;
    var c = Math.max(16, Math.min(cw, ch, modo === 'clase' ? 92 : 64));
    $('tabla').style.setProperty('--c', c.toFixed(1) + 'px');
    $('tabla').style.setProperty('--g', gap + 'px');
    $('tabla').classList.toggle('sin-et', !et);
    $('tabla').classList.toggle('movil', !!MOVIL());
    $('tabla').classList.toggle('chica', c < 40);
  }
  window.addEventListener('resize', function () { medir(); colocarPorque(); cerrarLupa(); if (ej && ej.hecho && ej.tipo === 'metal') tabla.escalera(); });
  if (window.ResizeObserver) new ResizeObserver(function () { medir(); }).observe($('marco-tabla'));

  // ---------- Elegir el siguiente ejercicio ----------
  function azar(n) { return Math.floor(Math.random() * n); }
  function siguiente() {
    var l = elegidos(), tipos = Object.keys(cfg.tipos).filter(function (t) { return cfg.tipos[t]; });
    if (!l.length) { ponerPreset('basicos'); l = elegidos(); }
    cuenta++;
    var z = 0, tipo = null;
    // Lo fallado vuelve al cabo de unos ejercicios
    for (var i = 0; i < repaso.length; i++) if (repaso[i].en <= cuenta && cfg.el[repaso[i].z]) { z = repaso[i].z; tipo = cfg.tipos[repaso[i].tipo] ? repaso[i].tipo : null; repaso.splice(i, 1); break; }
    if (!z) {
      var pesos = l.map(function (x) { var p = Math.pow(5 - nivel(x), 2); return recientes.indexOf(x) >= 0 ? 0 : p; });
      var tot = pesos.reduce(function (a, b) { return a + b; }, 0);
      if (!tot) z = l[azar(l.length)];
      else { var r = Math.random() * tot; for (i = 0; i < l.length; i++) { r -= pesos[i]; if (r <= 0) { z = l[i]; break; } } if (!z) z = l[l.length - 1]; }
    }
    var posibles = tipos.filter(function (t) { return !(t === 'quien' && z >= 104) && !(t === 'metal' && (z === 84 || z === 85 || z >= 104)); });
    if (!tipo || posibles.indexOf(tipo) < 0) tipo = posibles.length ? posibles[azar(posibles.length)] : 'simbolo';
    recientes.push(z); if (recientes.length > Math.min(5, l.length - 1)) recientes.shift();
    ej = { z: z, tipo: tipo, hecho: false, elegida: 0, pistas: pistasQuien(z) };
    mostrarEjercicio();
  }

  function pistasQuien(z) {
    var e = E[z - 1], f = TP.familia(z), p = TP.periodo(z), l = [];
    l.push(tr('Me usan para: {u}.', { u: e.u }));
    if (e.est) l.push(tr(e.est === 'gas' ? 'A temperatura ambiente soy un gas.' : e.est === 'líquido' ? 'A temperatura ambiente soy un líquido.' : 'A temperatura ambiente soy un sólido.'));
    if (z === 1) l.push(tr('Estoy arriba a la izquierda, solo, en el periodo 1.'));
    else l.push(tr('Soy de los {f} y estoy en el periodo {p}.', { f: TP.FAM[f].n.toLowerCase(), p: p }));
    return l;
  }

  // ---------- Pintar el ejercicio ----------
  var art = function (z) { return M.el(z); };
  function mostrarEjercicio() {
    var t = TIPO[ej.tipo], e = E[ej.z - 1];
    $('p-tipo').textContent = t.p;
    $('contador').textContent = modo === 'reto' ? '' : tr('Ejercicio {n}', { n: cuenta });
    $('p-reto').hidden = modo !== 'reto';
    if (modo === 'reto') $('p-reto').textContent = tr('Reto · {n} de 10', { n: reto.i + 1 });
    var en = $('enunciado'), r = $('respuesta'), inp = $('entrada'), fb = $('familias-bot');
    en.className = 'enunciado'; r.className = 'respuesta'; inp.value = ''; inp.disabled = false;
    r.hidden = false; fb.hidden = true;
    $('banda').className = 'banda'; $('banda').innerHTML = '';
    var tap = modo === 'clase' && clase.tapado;
    if (ej.tipo === 'simbolo') { en.innerHTML = tr('<span class="peq">Símbolo {de}</span>{esp}{n}', window.LENGUA.deArt(ej.z)); inp.placeholder = tr('Su símbolo'); }
    else if (ej.tipo === 'nombre') { en.innerHTML = tr('<span class="peq">¿Cómo se llama</span> {s}<span class="peq">?</span>', { s: '<span class="simb">' + e.s + '</span>' }); inp.placeholder = tr('Su nombre'); }
    else if (ej.tipo === 'donde') { en.innerHTML = tr('<span class="peq">¿Dónde está</span> {el}<span class="peq">?</span>', { el: art(ej.z) }); r.hidden = true; }
    else if (ej.tipo === 'cual') { en.className = 'enunciado largo'; en.innerHTML = tr('¿Qué elemento hay en la casilla <span class="dorada">dorada</span>?'); inp.placeholder = tr('Símbolo o nombre'); }
    else if (ej.tipo === 'familia') { en.innerHTML = tr('<span class="peq">¿De qué familia es</span> {el}<span class="peq">?</span>', { el: art(ej.z) }); r.hidden = true; fb.hidden = false; pintarFamilias(); }
    else if (ej.tipo === 'metal') { en.innerHTML = tr('<span class="peq">¿Qué es</span> {el}<span class="peq">?</span>', { el: art(ej.z) }); r.hidden = true; fb.hidden = false; pintarMetal(); }
    else if (ej.tipo === 'quien') { en.className = 'enunciado quien'; en.innerHTML = '<span class="peq">' + tr('¿Quién soy?') + '</span><span class="pistas">' + ej.pistas.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span>'; inp.placeholder = tr('Símbolo o nombre'); }
    if (ej.tipo === 'donde' && modo !== 'clase') { $('banda').className = 'banda guia'; $('banda').innerHTML = '<span class="txt"><span class="linea">' + tr(MOVIL() ? 'Toca su casilla en la tabla y luego «Confirmar».' : 'Toca su casilla en la tabla. También con el teclado: Tab, flechas e Intro.') + '</span></span>'; }
    if (modo === 'clase') { r.hidden = true; fb.hidden = ej.tipo !== 'familia' && ej.tipo !== 'metal'; }
    cerrarLupa();
    botonPrincipal();
    limpiarPorque();
    tabla.sinFlecha();
    $('tabla').classList.toggle('modo-donde', ej.tipo === 'donde' && !(modo === 'clase'));
    pintarTabla();
    if (!r.hidden && !MOVIL()) setTimeout(function () { inp.focus(); }, 30);
    if (ej.tipo === 'donde' && !MOVIL() && modo !== 'clase') setTimeout(function () { tabla.enfocar(ej.elegida || 1); }, 30);
    $('tarjeta').classList.toggle('tapado', tap);
  }
  function pintarFamilias() {
    var fb = $('familias-bot'), usadas = {};
    elegidos().forEach(function (z) { usadas[TP.familia(z)] = 1; });
    usadas[TP.familia(ej.z)] = 1;
    fb.innerHTML = TP.ORDEN_FAM.filter(function (f) { return usadas[f] || f === 'h'; }).filter(function (f) { return f !== 'h' || usadas.h; })
      .map(function (f) { return '<button type="button" class="fam-b" data-f="' + f + '" style="--fc:' + TP.FAM[f].c + '"><i></i>' + TP.FAM[f].n + '</button>'; }).join('');
    fb.querySelectorAll('.fam-b').forEach(function (b) { b.onclick = function () { if (ej.hecho || modo === 'clase') return; ej.famElegida = b.dataset.f; fb.querySelectorAll('.fam-b').forEach(function (x) { x.classList.toggle('on', x === b); }); comprobar(); }; });
  }
  function pintarMetal() {
    var fb = $('familias-bot');
    fb.innerHTML = [['metal', tr('Metal'), '#9fb3c8'], ['no metal', tr('No metal'), '#86d94f'], ['semimetal', tr('Semimetal'), '#e0b084']].map(function (x) {
      return '<button type="button" class="fam-b met" data-f="' + x[0] + '" style="--fc:' + x[2] + '"><i></i>' + x[1] + '</button>';
    }).join('');
    fb.querySelectorAll('.fam-b').forEach(function (b) { b.onclick = function () { if (ej.hecho || modo === 'clase') return; ej.famElegida = b.dataset.f; fb.querySelectorAll('.fam-b').forEach(function (x) { x.classList.toggle('on', x === b); }); comprobar(); }; });
  }
  function botonPrincipal() {
    var b = $('btn-principal');
    var ns = $('btn-nose');
    ns.hidden = modo === 'clase' || !ej || ej.hecho;
    if (modo === 'clase') { b.hidden = true; return; }
    b.hidden = false;
    if (ej && ej.hecho) { b.innerHTML = tr(modo === 'reto' && reto.i >= 9 ? 'Ver resultado' : 'Siguiente →') + ' <span class="tecla-k">↵</span>'; b.disabled = false; return; }
    if (ej && (ej.tipo === 'familia' || ej.tipo === 'metal')) { b.hidden = true; return; }
    if (ej && ej.tipo === 'donde') { b.innerHTML = tr(MOVIL() ? 'Confirmar' : 'Toca su casilla'); b.disabled = !(MOVIL() && ej.elegida); b.hidden = !MOVIL(); return; }
    b.innerHTML = tr('Comprobar') + ' <span class="tecla-k">↵</span>'; b.disabled = false;
  }

  // ---------- Tocar la tabla ----------
  function tocarCasilla(z) {
    if (!ej || ej.hecho || ej.tipo !== 'donde' || modo === 'clase') return;
    ej.elegida = z;
    if (MOVIL()) {
      // Dos toques en el móvil: el primero elige, el segundo (o «Confirmar») comprueba
      if (ej.prev === z) { comprobar(); return; }
      ej.prev = z;
      pintarTabla(); botonPrincipal(); abrirLupa(z);
      var p = TP.pos(z), txt = p[0] > 7 ? tr(p[0] === 9 ? 'fila de los lantánidos' : 'fila de los actínidos') : tr('grupo {g}, periodo {p}', { g: p[1], p: p[0] });
      $('banda').className = 'banda pista'; $('banda').innerHTML = '<span class="txt"><span class="linea">' + tr('Has elegido: <b>{x}</b>. Toca otra vez o «Confirmar».', { x: txt }) + '</span></span>';
      return;
    }
    comprobar();
  }

  // ---------- Comprobar ----------
  function comprobar(noLoSe) {
    if (!ej || ej.hecho) return;
    var z = ej.z, res;
    cerrarLupa();
    if (noLoSe) { res = { r: 'bad', tit: tr('Era esto'), linea: solucion(z, ej.tipo) + '. ' + tr('Volverá a salir dentro de unos ejercicios.') }; ej.elegida = 0; }
    else if (ej.tipo === 'simbolo') res = M.simbolo($('entrada').value, z);
    else if (ej.tipo === 'nombre') res = M.nombre($('entrada').value, z);
    else if (ej.tipo === 'cual' || ej.tipo === 'quien') res = M.cualquiera($('entrada').value, z);
    else if (ej.tipo === 'donde') res = corregirDonde();
    else if (ej.tipo === 'familia') res = corregirFamilia();
    else if (ej.tipo === 'metal') res = corregirMetal();
    if (!res) return;
    if (res.r === 'pista') { banda(res); $('entrada').focus(); return; }
    ej.hecho = true; ej.res = res.r;
    var bordeAntes = sabeDonde(z);
    if (res.r === 'ok') {
      if (IDENT[ej.tipo]) prog.n[z] = Math.min(4, nivel(z) + 1);
      if (LUGAR[ej.tipo]) prog.p[z] = Math.min(4, nivelP(z) + 1);
      prog.racha++; prog.mejor = Math.max(prog.mejor, prog.racha);
    } else if (res.r === 'bad') {
      if (IDENT[ej.tipo]) prog.n[z] = Math.max(0, nivel(z) - 1);
      if (LUGAR[ej.tipo]) prog.p[z] = Math.max(0, nivelP(z) - 1);
      prog.racha = 0; repaso.push({ z: z, tipo: ej.tipo, en: cuenta + 3 + azar(3) });
    }
    if (reto) { if (res.r === 'ok') reto.aciertos++; else reto.fallos.push({ z: z, tipo: ej.tipo, r: res.r }); }
    var antes = ej.domAntes;
    guardar();
    banda(res);
    $('respuesta').classList.add(res.r);
    $('entrada').disabled = true;
    pintarTabla(); pintarMini(); pintarRacha();
    if (ej.tipo === 'donde' && ej.elegida && ej.elegida !== z) tabla.flecha(ej.elegida, z);
    porque(res);
    celebrar(z, antes);
    if (!bordeAntes && sabeDonde(z) && !prog.avisoBorde && modo !== 'clase') {
      prog.avisoBorde = 1; guardar();
      $('banda').insertAdjacentHTML('beforeend', '<span class="festejo borde">' + tr('¡Ya sabes dónde está {el}! Su casilla lleva borde blanco.', { el: M.el(z) }) + '</span>');
    }
    botonPrincipal();
    if (!MOVIL()) $('btn-principal').focus();
  }
  function corregirDonde() {
    var z = ej.z, t = ej.elegida;
    if (!t) return null;
    if (t === z) return { r: 'ok', tit: tr('¡Ahí está!'), linea: '<b>' + E[z - 1].s + '</b>, ' + M.el(z) + ': ' + donde(z) + '.' };
    var a = TP.pos(t), b = TP.pos(z), msj;
    if (a[0] > 7 || b[0] > 7) msj = tr('Has tocado {el}. {El} está en {d}.', { el: M.el(t), El: M.El(z), d: donde(z) });
    else {
      var df = b[0] - a[0], dg = b[1] - a[1], partes = [];
      if (df) partes.push(tr(df === 1 ? '1 fila más abajo' : df === -1 ? '1 fila más arriba' : df > 0 ? '{n} filas más abajo' : '{n} filas más arriba', { n: Math.abs(df) }));
      if (dg) partes.push(tr(dg === 1 ? '1 columna a la derecha' : dg === -1 ? '1 columna a la izquierda' : dg > 0 ? '{n} columnas a la derecha' : '{n} columnas a la izquierda', { n: Math.abs(dg) }));
      msj = tr('Has tocado el grupo {g}, periodo {p}. Está {x}: {d}.', { g: a[1], p: a[0], x: partes.join(' ' + tr('y') + ' '), d: donde(z) });
    }
    return { r: 'bad', tit: tr('No, está en otra casilla'), linea: msj };
  }
  function corregirMetal() {
    var z = ej.z, t = TP.tipoMetal(z), el = ej.famElegida;
    if (!el) return null;
    var exp = tr({ metal: 'a la izquierda de la escalera', 'no metal': 'a la derecha de la escalera', semimetal: 'pegado a la escalera' }[t]);
    if (z === 1) exp = tr('a la izquierda, pero es la excepción');
    if (el === t) return { r: 'ok', tit: tr('¡Correcto!'), linea: tr('{El} es <b>{t}</b>: está {x}.', { El: M.El(z), t: tr(t), x: exp }) };
    return { r: 'bad', tit: tr('No'), linea: tr('{El} es <b>{t}</b>: está {x}.', { El: M.El(z), t: tr(t), x: exp }) };
  }
  // La solución de cada ejercicio (Clase y «No lo sé»)
  function solucion(z, tipo) {
    var e = E[z - 1];
    var corta = '<b>' + e.s + '</b>, ' + M.el(z);
    if (tipo === 'nombre') return tr('<b>{s}</b> es {el}', { s: e.s, el: M.elB(z) });
    if (tipo === 'donde') return tr('{El} está en <b>{d}</b>', { El: M.El(z), d: donde(z) });
    if (tipo === 'familia') return TP.familia(z) === 'h' ? tr('El hidrógeno <b>no es de ninguna familia</b>: va aparte') : tr('{El} es de los <b>{f}</b>', { El: M.El(z), f: TP.FAM[TP.familia(z)].n.toLowerCase() });
    if (tipo === 'metal') return tr('{El} es <b>{t}</b>', { El: M.El(z), t: tr(TP.tipoMetal(z)) });
    return corta;
  }
  function donde(z) { var p = TP.pos(z); return p[0] > 7 ? tr(p[0] === 9 ? 'la fila de los lantánidos (periodo {p})' : 'la fila de los actínidos (periodo {p})', { p: TP.periodo(z) }) : tr('grupo {g}, periodo {p}', { g: p[1], p: p[0] }); }
  function corregirFamilia() {
    var z = ej.z, f = TP.familia(z), el = ej.famElegida;
    if (!el) return null;
    if (el === f) return { r: 'ok', tit: tr('¡Correcto!'), linea: f === 'h' ? tr('El hidrógeno <b>no es de ninguna familia</b>: va aparte') + '.' : tr('{El} es de los <b>{f}</b>', { El: M.El(z), f: TP.FAM[f].n.toLowerCase() }) + '.' };
    if (f === 'h') return { r: 'bad', tit: tr('No: el hidrógeno va aparte'), linea: tr('Está en el grupo 1 por su único electrón, pero no es un metal: no es alcalino ni de ninguna familia.') };
    return { r: 'bad', tit: tr('No'), linea: tr('{El} es de los <b>{f}</b>', { El: M.El(z), f: TP.FAM[f].n.toLowerCase() }) + ' (' + TP.FAM[f].otros + ').' };
  }

  function banda(res) {
    var b = $('banda'), ic = { ok: '✓', amb: '!', bad: '✗', pista: 'i' }[res.r];
    b.className = 'banda ' + res.r;
    b.innerHTML = '<span class="ic" aria-hidden="true">' + ic + '</span><span class="txt"><span class="tit">' + res.tit + '</span><span class="linea">' + res.linea + '</span>' + (res.nota ? '<span class="nota">' + res.nota + '</span>' : '') + '</span>';
  }

  // ---------- Ver por qué (en el hueco de la tabla; en el móvil, debajo) ----------
  var porqueHTML = '';
  function limpiarPorque() {
    porqueHTML = '';
    tabla.hueco.innerHTML = huecoReposo();
    tabla.hueco.className = 'hueco reposo';
    $('porque-m').hidden = true; $('porque-m').innerHTML = '';
  }
  function huecoReposo() {
    if (modo === 'clase') return '';
    var l = elegidos(), d = l.filter(dominado).length;
    return '<div class="reposo-n"><b>' + d + '</b><span>' + tr('de {n}', { n: l.length }) + '</span></div><div class="reposo-t"><b>' + tr('Tu tabla') + '</b><span>' + tr('Se colorea al acertar tres veces su símbolo o su nombre; el borde blanco, cuando ya sabes dónde está.') + '</span><div class="barra-dom"><i style="width:' + (l.length ? Math.round(100 * d / l.length) : 0) + '%"></i></div></div>';
  }
  function colocarPorque() {
    if (!porqueHTML) return;
    if (MOVIL() || modo === 'clase') { $('porque-m').hidden = false; $('porque-m').innerHTML = porqueHTML; tabla.hueco.innerHTML = ''; }
    else { $('porque-m').hidden = true; tabla.hueco.innerHTML = porqueHTML; tabla.hueco.className = 'hueco lleno'; }
  }
  function atomo(z) {
    // Capas (una por periodo) y, en los grupos principales, los electrones de la última
    var p = z === 46 ? 4 : TP.periodo(z), v = TP.ultimaCapa(z), R = 54, s = '<svg class="atomo" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="7" fill="#ff9b54"/>';
    for (var i = 1; i <= p; i++) { var r = 7 + i * (R - 7) / p; s += '<circle r="' + r.toFixed(1) + '" fill="none" stroke="' + (i === p ? 'var(--oro)' : '#5f8db3') + '" stroke-width="' + (i === p ? 2.2 : 1.4) + '"/>'; }
    if (v) for (var k = 0; k < v; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / v; s += '<circle cx="' + (R * Math.cos(a)).toFixed(1) + '" cy="' + (R * Math.sin(a)).toFixed(1) + '" r="4.6" fill="#58b9ff" stroke="#071a2b" stroke-width="1.2"/>'; }
    return s + '</svg>';
  }
  function porque(res) {
    var z = ej.z, e = E[z - 1], f = TP.familia(z), g = TP.grupo(z), p = TP.periodo(z), pos = TP.pos(z), fam = TP.FAM[f];
    var cab = '<div class="pq-cab"><span class="pq-sim" style="--fc:' + fam.c + '"><small>' + z + '</small>' + e.s + '</span><span class="pq-nom"><b>' + e.n + '</b><span>' + (g ? tr('grupo {g}', { g: g }) + ' · ' : '') + tr('periodo {p}', { p: p }) + ' · ' + (f === 'h' ? tr('no metal, va aparte') : fam.n.toLowerCase()) + '</span></span></div>';
    var L = [], dib = '';
    if (ej.tipo === 'simbolo' || ej.tipo === 'nombre' || ej.tipo === 'cual' || ej.tipo === 'quien') {
      if (e.so) L.push(tr('<b>{s}</b> viene de <i>{so}</i>.', { s: e.s, so: e.so }));
      else L.push(tr(e.s.length === 1 ? '<b>{s}</b> sale de su nombre: la inicial de «{n}».' : '<b>{s}</b> sale de su nombre: la inicial de «{n}» y otra de sus letras.', { s: e.s, n: e.n }));
      var par = TP.parecidos(z, cfg.el).slice(0, 4);
      if (ej.tipo === 'cual' || ej.tipo === 'quien') { /* sin confusiones: la posición va debajo */ }
      else if (par.length) L.push(tr('No lo confundas:') + ' ' + par.map(function (x) { return '<b>' + E[x - 1].s + '</b> ' + E[x - 1].n; }).join(' · ') + '.');
      else L.push(tr('Primera letra en mayúscula; si hay segunda, en minúscula.'));
    }
    var corto = ej.tipo === 'cual' || ej.tipo === 'quien';
    if (ej.tipo === 'metal') {
      var tm = TP.tipoMetal(z);
      if (z === 1) L.push(tr('<b>La excepción:</b> está arriba a la izquierda por su único electrón, pero es un gas y no metal. Por eso va rodeado aparte.'));
      else if (tm === 'metal') L.push(tr('<b>Metal</b>: a la izquierda y debajo de la escalera dorada, como tres de cada cuatro elementos. Brillan, conducen la electricidad y el calor y se pueden estirar en hilos y láminas.') + (z === 80 ? ' ' + tr('El mercurio es el único líquido.') : ''));
      else if (tm === 'no metal') L.push(tr('<b>No metal</b>: a la derecha y encima de la escalera. No brillan y casi todos conducen mal; muchos son gases.') + (z === 6 ? ' ' + tr('El grafito, una forma del carbono, sí conduce.') : ''));
      else L.push(tr('<b>Semimetal</b>: pegado a la escalera. Brilla como un metal pero conduce a medias; el silicio de los chips es el más famoso.'));
      L.push(tr('Aquí cuentan como semimetales B, Si, Ge, As, Sb y Te. La frontera es difusa: hay libros que añaden el polonio o el astato.'));
    }
    var pd = z === 46 ? ' ' + tr('(excepción: el paladio solo tiene 4 capas ocupadas; su 5.ª está vacía, 4d¹⁰)') : '';
    if (ej.tipo === 'metal') { /* la escalera ya lo explica */ }
    else if (corto && pos[0] <= 7) {
      var vv = TP.ultimaCapa(z);
      L.push(cfg.capas ? tr('<b>Periodo {p}</b>: {c} · <b>grupo {g}</b>: {x}.', { p: p, g: g, c: tr(p === 1 ? '1 capa' : '{n} capas', { n: p }) + pd, x: z === 2 ? tr('capa llena') : vv ? tr(vv === 1 ? '1 electrón en la última' : '{n} electrones en la última', { n: vv }) : tr('metal de transición') }) : tr('Fila (periodo) {p}, columna (grupo) {g}.', { p: p, g: g }));
    } else if (ej.tipo === 'donde' || corto) {
      if (pos[0] > 7) L.push(tr(p === 6 ? 'Su sitio real está en el periodo 6, entre el bario y el hafnio; esta fila va aparte para que la tabla no tenga 32 columnas.' : 'Su sitio real está en el periodo 7, entre el radio y el rutherfordio; esta fila va aparte para que la tabla no tenga 32 columnas.'));
      else if (cfg.capas) {
        var v = TP.ultimaCapa(z);
        if (z === 46) L.push(tr('<b>Periodo 5</b>, aunque es una excepción: sus electrones solo ocupan 4 capas (4d¹⁰) y la 5.ª queda vacía. Su sitio lo marcan sus vecinos.'));
        else L.push(tr(p === 1 ? '<b>Periodo 1</b>: sus electrones ocupan 1 capa.' : '<b>Periodo {p}</b>: sus electrones ocupan {p} capas.', { p: p }));
        if (z === 2) L.push(tr('<b>Grupo 18</b> aunque tiene 2 electrones: su única capa está llena, como la de los gases nobles.'));
        else if (v) L.push(tr(v === 1 ? '<b>Grupo {g}</b>: 1 electrón en la última capa.' : g >= 13 ? '<b>Grupo {g}</b>: {v} electrones en la última capa (grupo {g} → {g} − 10 = {v}).' : '<b>Grupo {g}</b>: {v} electrones en la última capa.', { g: g, v: v }));
        else L.push(tr('<b>Grupo {g}</b>, metal de transición: se va llenando una capa interior; la última suele tener 2 electrones.', { g: g }));
        dib = atomo(z);
      } else {
        var arr = TP.zEn(pos[0] - 1, pos[1]), aba = TP.zEn(pos[0] + 1, pos[1]), izq = TP.zEn(pos[0], pos[1] - 1), der = TP.zEn(pos[0], pos[1] + 1);
        L.push(tr('Fila (periodo) {p}, columna (grupo) {g}.', { p: p, g: g }));
        var v2 = [];
        if (arr && arr !== z) v2.push(tr('encima, el <b>{s}</b>', { s: E[arr - 1].s })); if (aba && pos[0] < 7) v2.push(tr('debajo, el <b>{s}</b>', { s: E[aba - 1].s }));
        if (izq) v2.push(tr('a su izquierda, el <b>{s}</b>', { s: E[izq - 1].s })); else if (der) v2.push(tr('a su derecha, el <b>{s}</b>', { s: E[der - 1].s }));
        if (v2.length) L.push(tr('Vecinos: {x}.', { x: v2.join('; ') }));
      }
    }
    if (ej.tipo === 'familia' || ej.tipo === 'donde' && !cfg.capas) {
      if (ej.tipo === 'metal') { /* nada */ }
      else if (f === 'h') L.push(tr('<b>La excepción:</b> está en el grupo 1 por su único electrón, pero es un gas, no un metal.'));
      else if (g && TP.GRUPO_TXT[g]) { var gt = TP.GRUPO_TXT[g]; L.push('<span class="sello-fam ' + gt.sello + '">' + TP.SELLO[gt.sello] + '</span> ' + gt.tit); if (ej.tipo === 'familia' && gt.sello !== 'poco') L.push(tr('Misma fórmula en todo el grupo: {f}.', { f: gt.form })); }
      else if (f === 'tra') L.push(tr('Grupos 3 a 12: todos son metales y buenos conductores; casi todos son duros (el mercurio es líquido) y muchos forman compuestos de colores.'));
      else if (f === 'lan') L.push(tr('Se parecen tanto entre sí que costó un siglo separarlos. Imanes, pantallas y láseres.'));
      else if (f === 'act') L.push(tr('Todos son radiactivos; del neptunio en adelante casi todos se fabrican en laboratorio.'));
    }
    if (ej.tipo === 'metal') setTimeout(function () { if (ej && ej.hecho && ej.tipo === 'metal') tabla.escalera(); }, 30);
    porqueHTML = '<div class="pq ' + res.r + '">' + cab + '<div class="pq-cuerpo">' + (dib ? '<div class="pq-dib">' + dib + '</div>' : '') + '<ul>' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>';
    colocarPorque();
  }

  // Al dominar todos los elementos marcados de una familia
  function celebrar(z) {
    if (!dominado(z) || modo === 'clase') return;
    var f = TP.familia(z), l = elegidos().filter(function (x) { return TP.familia(x) === f; });
    if (l.length < 2 || !l.every(dominado) || (prog.fam || {})[f]) return;
    prog.fam = prog.fam || {}; prog.fam[f] = 1; guardar();
    var b = $('banda');
    b.insertAdjacentHTML('beforeend', '<span class="festejo" style="--fc:' + TP.FAM[f].c + '">' + tr('¡{f} completos!', { f: TP.FAM[f].n }) + '</span>');
    if (!reducido) l.forEach(function (x, i) { var c = tabla.celdas[x]; setTimeout(function () { c.classList.add('destello'); setTimeout(function () { c.classList.remove('destello'); }, 700); }, i * 60); });
  }

  function pintarRacha() { $('racha').textContent = prog.racha; $('mejor').textContent = prog.mejor; $('racha-chip-n').textContent = prog.racha; }

  // ---------- Botón principal e Intro ----------
  $('btn-principal').onclick = function () {
    if (!ej) return;
    if (ej.hecho) { if (modo === 'reto') { reto.i++; if (reto.i >= 10) return finReto(); } siguiente(); return; }
    comprobar();
  };
  $('entrada').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('btn-principal').click(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !ej || !ej.hecho || modo === 'clase' || document.querySelector('dialog[open]')) return;
    if (e.target === $('btn-principal') || e.target === $('entrada')) return;
    if (e.target.closest && (e.target.closest('.lado') || e.target.closest('header'))) return;
    e.preventDefault(); $('btn-principal').click();
  });

  $('btn-nose').onclick = function () { comprobar(true); };

  // ---------- Lupa del móvil: al primer toque, la casilla y sus vecinas en grande ----------
  function cerrarLupa() { var l = $('lupa'); if (l) { l.hidden = true; l.innerHTML = ''; } }
  function abrirLupa(z) {
    var l = $('lupa'), p = TP.pos(z), h = '';
    for (var df = -1; df <= 1; df++) {
      var fila = [-1, 0, 1].map(function (dg) { var f = p[0] + df; return (f >= 1 && f <= 10 && f !== 8) ? TP.zEn(f, p[1] + dg) : null; });
      if (!fila.some(Boolean)) continue; // fila vacía (el hueco de la tabla o fuera): no ocupa sitio
      for (var dg = 0; dg < 3; dg++) {
      var n = fila[dg];
      if (!n) { h += '<span class="lp-v"></span>'; continue; }
      var c = tabla.celdas[n];
      h += '<button type="button" class="lp-c ' + c.className.replace(/\b(c|tocada|tocada-mal)\b/g, '') + (n === z ? ' elegida' : '') + '" data-z="' + n + '" style="' + (c.getAttribute('style') || '').replace(/grid-area:[^;]+;?/, '') + '" aria-label="' + TP.lugar(n) + '">' + c.textContent + '<small>' + (TP.pos(n)[0] > 7 ? '' : 'G' + TP.pos(n)[1] + ' · P' + TP.pos(n)[0]) + '</small></button>';
    }
    }
    l.innerHTML = '<div class="lp-rej">' + h + '</div><p>' + tr('Toca otra para cambiar; la del centro otra vez para confirmar.') + '</p><button type="button" class="lp-x" aria-label="' + tr('Cerrar la lupa') + '">✕</button>';
    l.hidden = false;
    var r = l.getBoundingClientRect();
    if (r.bottom > window.innerHeight) window.scrollBy({ top: r.bottom - window.innerHeight + 10, behavior: reducido ? 'auto' : 'smooth' });
    l.querySelectorAll('.lp-c').forEach(function (b) { b.onclick = function () { tocarCasilla(+b.dataset.z); }; });
    l.querySelector('.lp-x').onclick = cerrarLupa;
  }

  // ---------- Reto ----------
  function empezarReto() { reto = { i: 0, aciertos: 0, fallos: [], t0: Date.now() }; cuenta = 0; siguiente(); relojReto(); }
  var relojR = null;
  function relojReto() {
    clearInterval(relojR);
    relojR = setInterval(function () { if (!reto || modo !== 'reto') return clearInterval(relojR); $('contador').textContent = tiempo(Date.now() - reto.t0); }, 500);
  }
  function tiempo(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function finReto() {
    clearInterval(relojR);
    var t = Date.now() - reto.t0, a = reto.aciertos, rec = prog.reto, nuevo = !rec || a > rec.a || (a === rec.a && t < rec.t);
    if (nuevo) { prog.reto = { a: a, t: t }; guardar(); }
    ej = null; pintarTabla(); limpiarPorque();
    $('p-tipo').textContent = tr('RETO TERMINADO'); $('p-reto').hidden = true; $('contador').textContent = '';
    $('enunciado').innerHTML = tr('{a} de 10 <span class="peq">en {t}</span>', { a: a, t: tiempo(t) });
    $('respuesta').hidden = true; $('familias-bot').hidden = true;
    var b = $('banda');
    b.className = 'banda ' + (a >= 8 ? 'ok' : a >= 5 ? 'amb' : 'bad');
    b.innerHTML = '<span class="ic" aria-hidden="true">' + (a >= 8 ? '★' : a >= 5 ? '!' : '↺') + '</span><span class="txt"><span class="tit">' + tr(a === 10 ? '¡Perfecto!' : a >= 8 ? '¡Muy bien!' : a >= 5 ? 'Vas bien' : 'Sigue practicando') + '</span>' +
      (reto.fallos.length ? '<span class="linea">' + tr('Repasa:') + ' ' + reto.fallos.filter(function (f, i, l) { return l.findIndex(function (g) { return g.z === f.z; }) === i; }).map(function (f) { return '<b>' + E[f.z - 1].s + '</b> ' + E[f.z - 1].n; }).join(' · ') + '</span>' : '<span class="linea">' + tr('Sin un solo fallo.') + '</span>') +
      '<span class="nota">' + (nuevo ? (rec ? tr('<b>¡Nuevo récord!</b> Antes: {a} de 10 en {t}.', { a: rec.a, t: tiempo(rec.t) }) : tr('Tu primer reto: ya tienes marca que batir.')) : tr('Tu mejor reto: {a} de 10 en {t}. Cuentan primero los aciertos; a igualdad, el tiempo.', { a: rec.a, t: tiempo(rec.t) })) + '</span></span>';
    reto.fallos.forEach(function (f) { tabla.celdas[f.z].classList.add('repasa'); });
    $('btn-principal').hidden = false; $('btn-principal').innerHTML = tr('Otro reto'); $('btn-principal').onclick = function () { $('btn-principal').onclick = principalNormal; empezarReto(); };
  }
  var principalNormal = $('btn-principal').onclick;

  // ---------- Clase ----------
  function pintarEquipos() {
    var eq = $('equipos'), colores = ['#ff6b6b', '#58b9ff', '#86d94f', '#ffd84a', '#a97cff', '#ff9f43'];
    eq.innerHTML = clase.equipos.slice(0, clase.n).map(function (p, i) {
      return '<div class="equipo" style="--ec:' + colores[i] + '"><span class="n">' + tr('Equipo {n}', { n: i + 1 }) + '</span><b class="p">' + p + '</b><button type="button" class="mas" data-i="' + i + '" aria-label="' + tr('Un punto al equipo {n}', { n: i + 1 }) + '">+1</button><button type="button" class="menos" data-i="' + i + '" aria-label="' + tr('Quitar un punto al equipo {n}', { n: i + 1 }) + '">−</button></div>';
    }).join('');
    eq.querySelectorAll('.mas').forEach(function (b) { b.onclick = function () { clase.equipos[+b.dataset.i]++; pintarEquipos(); }; });
    eq.querySelectorAll('.menos').forEach(function (b) { b.onclick = function () { var i = +b.dataset.i; clase.equipos[i] = Math.max(0, clase.equipos[i] - 1); pintarEquipos(); }; });
    $('eq-n').textContent = clase.n;
    ajustarBarra();
  }
  // Si los equipos no caben a lo ancho (cada uno necesita unos 150 px), van en su propia fila
  function ajustarBarra() {
    var bc = $('barra-clase'); if (bc.hidden) return;
    document.body.classList.remove('clase-2f');
    var libre = bc.clientWidth - bc.querySelector('.reloj').offsetWidth - bc.querySelector('.num-equipos').offsetWidth - bc.querySelector('.controles-profe').offsetWidth - 48;
    document.body.classList.toggle('clase-2f', libre / clase.n < 128);
    medir();
  }
  window.addEventListener('resize', function () { if (modo === 'clase') ajustarBarra(); });
  $('eq-menos').onclick = function () { clase.n = Math.max(2, clase.n - 1); pintarEquipos(); };
  $('eq-mas').onclick = function () { clase.n = Math.min(6, clase.n + 1); while (clase.equipos.length < clase.n) clase.equipos.push(0); pintarEquipos(); };
  $('c-destapar').onclick = function () {
    if (!ej || ej.hecho) return;
    clase.tapado = false; pararReloj();
    var z = ej.z;
    ej.hecho = true; ej.res = 'ok'; ej.elegida = 0;
    $('centro').classList.add('destapado');
    banda({ r: 'ok', tit: tr('Solución'), linea: solucion(z, ej.tipo) + '.' });
    $('tarjeta').classList.remove('tapado');
    pintarTabla(); porque({ r: 'ok' });
  };
  $('c-siguiente').onclick = function () { clase.tapado = true; pararReloj(); $('centro').classList.remove('destapado'); siguiente(); setTimeout(medir, 0); };
  // Cuenta atrás de 30 s: un toque empieza, otro pausa y otro sigue; al acabar, «¡Tiempo!» y
  // un toque vuelve a empezar. Destapar y Siguiente la ponen otra vez a 30.
  var relojC = null, resto = 30;
  function pintarReloj(txt) {
    $('c-seg').textContent = Math.ceil(resto); $('c-arco').style.strokeDashoffset = (238.8 * (1 - resto / 30)).toFixed(1);
    $('c-estado').textContent = tr(txt);
  }
  function pararReloj() { clearInterval(relojC); relojC = null; resto = 30; $('c-reloj').classList.remove('corre', 'fin', 'pausa'); pintarReloj('Toca para empezar'); }
  $('c-reloj').onclick = function () {
    var r = $('c-reloj');
    if (relojC) { clearInterval(relojC); relojC = null; r.classList.remove('corre'); r.classList.add('pausa'); pintarReloj('En pausa · toca para seguir'); return; }
    if (resto <= 0) pararReloj();
    r.classList.remove('pausa', 'fin'); r.classList.add('corre');
    var t0 = Date.now(), desde = resto;
    pintarReloj('Toca para pausar');
    relojC = setInterval(function () {
      resto = Math.max(0, desde - (Date.now() - t0) / 1000);
      pintarReloj('Toca para pausar');
      if (resto <= 0) { clearInterval(relojC); relojC = null; r.classList.remove('corre'); r.classList.add('fin'); pintarReloj('¡Tiempo! · toca para repetir'); }
    }, 100);
  };
  $('c-reiniciar').onclick = function () {
    var b = $('c-reiniciar');
    if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = tr('¿Seguro?'); setTimeout(function () { b.dataset.seguro = ''; b.textContent = tr('Puntos a 0'); }, 3000); return; }
    b.dataset.seguro = ''; b.textContent = tr('Puntos a 0');
    clase.equipos = clase.equipos.map(function () { return 0; }); pintarEquipos();
  };


  // ---------- Cambiar de modo ----------
  function ponerModo(m) {
    if (MOVIL() && (m === 'clase' || m === 'hoja')) m = 'practicar';
    modo = m;
    document.querySelectorAll('.pestanas button').forEach(function (b) { var on = b.dataset.m === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    document.body.classList.toggle('en-clase', m === 'clase');
    $('centro').classList.remove('destapado'); cerrarLupa();
    if (m !== 'clase') document.body.classList.remove('clase-2f');
    document.body.classList.toggle('en-hoja', m === 'hoja');
    document.body.classList.toggle('en-reto', m === 'reto');
    $('barra-clase').hidden = m !== 'clase';
    $('hoja-vista').hidden = m !== 'hoja';
    $('tarjeta').hidden = m === 'hoja'; $('marco-tabla').hidden = m === 'hoja';
    $('btn-principal').onclick = principalNormal;
    clearInterval(relojR); reto = null;
    if (m === 'hoja') { ej = null; limpiarPorque(); $('porque-m').hidden = true; if (window.HOJA) window.HOJA.pintar(); return; }
    medir();
    if (m === 'reto') empezarReto();
    else { if (m === 'clase') { clase.tapado = true; pintarEquipos(); } cuenta = 0; siguiente(); }
    setTimeout(medir, 0);
  }
  document.querySelectorAll('.pestanas button').forEach(function (b) { b.onclick = function () { ponerModo(b.dataset.m); }; });

  // ---------- Lateral: tipos de ejercicio ----------
  function pintarTipos() {
    $('tipos').innerHTML = TIPOS.map(function (t) {
      var on = !!cfg.tipos[t.id];
      return '<button type="button" class="familia' + (on ? '' : ' off') + '" data-t="' + t.id + '" role="checkbox" aria-checked="' + on + '"><span class="check" aria-hidden="true">✓</span><span class="nombre">' + t.n + '<small>' + t.d + '</small></span></button>';
    }).join('');
    $('tipos').querySelectorAll('.familia').forEach(function (b) {
      b.onclick = function () {
        var t = b.dataset.t;
        if (cfg.tipos[t]) { if (Object.keys(cfg.tipos).filter(function (k) { return cfg.tipos[k]; }).length === 1) return; delete cfg.tipos[t]; } else cfg.tipos[t] = 1;
        guardar(); pintarTipos();
        if (modo === 'practicar' && ej && !ej.hecho && !cfg.tipos[ej.tipo]) siguiente();
      };
    });
  }

  // ---------- Elegir elementos ----------
  var tpEl = TP.crear($('tp-el'), { hueco: false, onToca: function (z) { if (borrador[z]) delete borrador[z]; else borrador[z] = 1; pintarEl(); } });
  var borrador = {};
  $('presets').innerHTML = PRESETS.map(function (p) { return '<button type="button" class="preset" data-p="' + p.id + '">' + p.n + '</button>'; }).join('') + '<button type="button" class="preset" data-p="ninguno">' + tr('Ninguno') + '</button>';
  $('presets').querySelectorAll('.preset').forEach(function (b) {
    b.onclick = function () { borrador = {}; if (b.dataset.p !== 'ninguno') PRESETS.filter(function (p) { return p.id === b.dataset.p; })[0].l().forEach(function (z) { borrador[z] = 1; }); pintarEl(); };
  });
  $('tp-el').addEventListener('click', function (e) {
    var g = e.target.closest('.et-g'), p = e.target.closest('.et-p'); if (!g && !p) return;
    var l = [];
    for (var z = 1; z <= 118; z++) { var ps = TP.pos(z); if (g ? ps[0] <= 7 && ps[1] === +g.dataset.g : (ps[0] === +p.dataset.p || ps[0] - 3 === +p.dataset.p)) l.push(z); }
    var todos = l.every(function (z) { return borrador[z]; });
    l.forEach(function (z) { if (todos) delete borrador[z]; else borrador[z] = 1; });
    pintarEl();
  });
  function pintarEl() {
    for (var z = 1; z <= 118; z++) {
      var c = tpEl.celdas[z]; c.className = 'c ' + (borrador[z] ? 'en' : 'no');
      c.style.setProperty('--fc', TP.FAM[TP.familia(z)].c);
      c.firstChild.textContent = E[z - 1].s;
      c.setAttribute('aria-pressed', String(!!borrador[z])); c.setAttribute('aria-label', E[z - 1].n);
    }
    var n = Object.keys(borrador).length;
    $('el-total').innerHTML = tr(!n ? '<b>Marca al menos uno.</b>' : n === 1 ? 'Puede salir <b>1</b> elemento.' : 'Pueden salir <b>{n}</b> elementos.', { n: n });
    $('el-aplicar').disabled = !n;
    var l = Object.keys(borrador).map(Number).sort(function (a, b) { return a - b; }).join(',');
    $('presets').querySelectorAll('.preset').forEach(function (b) { var p = PRESETS.filter(function (x) { return x.id === b.dataset.p; })[0]; b.classList.toggle('on', !!p && p.l().sort(function (a, b) { return a - b; }).join(',') === l); });
  }
  function abrirEl() { borrador = {}; Object.keys(cfg.el).forEach(function (z) { borrador[z] = 1; }); pintarEl(); if ($('ajustes').open) $('ajustes').close(); $('panel-el').showModal(); }
  $('el-cambiar').onclick = abrirEl; $('aj-elementos').onclick = abrirEl;
  $('el-cerrar').onclick = $('el-cancelar').onclick = function () { $('panel-el').close(); };
  $('el-aplicar').onclick = function () {
    cfg.el = {}; Object.keys(borrador).forEach(function (z) { cfg.el[z] = 1; });
    guardar(); $('panel-el').close(); pintarMini(); medir();
    if (modo === 'hoja') { if (window.HOJA) window.HOJA.pintar(); } else if (modo !== 'reto') siguiente(); else pintarTabla();
  };

  // ---------- Ajustes ----------
  function enlaceClase() {
    var u = location.origin + location.pathname, q = [];
    q.push('tipos=' + Object.keys(cfg.tipos).filter(function (t) { return cfg.tipos[t]; }).join(','));
    var l = elegidos().join(','), pre = PRESETS.filter(function (p) { return p.l().sort(function (a, b) { return a - b; }).join(',') === l; })[0];
    q.push('el=' + (pre ? pre.id : elegidos().map(function (z) { return E[z - 1].s; }).join(',')));
    if (!cfg.capas) q.push('capas=0');
    if (modo === 'reto' || modo === 'clase') q.push('modo=' + modo);
    if (LANG !== 'es') q.push('lang=' + LANG);
    return u + '?' + q.join('&');
  }
  window.ENLACE_CLASE = enlaceClase;
  $('btn-ajustes').onclick = function () { $('aj-capas').checked = cfg.capas; $('aj-enlace').value = enlaceClase(); $('ajustes').showModal(); };
  $('aj-capas').onchange = function () { cfg.capas = $('aj-capas').checked; guardar(); $('aj-enlace').value = enlaceClase(); };
  $('aj-copiar').onclick = function () { var v = $('aj-enlace').value; if (navigator.clipboard) navigator.clipboard.writeText(v); $('aj-copiar').textContent = tr('¡Copiado!'); setTimeout(function () { $('aj-copiar').textContent = tr('Copiar'); }, 1800); };
  $('aj-borrar').onclick = function () {
    if ($('aj-borrar').dataset.seguro !== '1') { $('aj-borrar').dataset.seguro = '1'; $('aj-borrar').textContent = tr('Pulsa otra vez para borrarlo'); return; }
    prog = { n: {}, p: {}, racha: 0, mejor: 0 }; guardar(); $('aj-borrar').dataset.seguro = ''; $('aj-borrar').textContent = tr('Borrado'); pintarMini(); pintarRacha(); pintarTabla(); if (!ej || !ej.hecho) limpiarPorque();
  };

  // API para la hoja
  window.APP = { elegidos: elegidos, cfg: cfg, E: E };

  // ---------- Arranque ----------
  if (LANG !== 'es') document.querySelector('header .marca').href = './?lang=' + LANG;
  pintarTipos(); pintarMini(); pintarRacha();
  var m0 = new URLSearchParams(location.search).get('modo');
  ponerModo(['reto', 'clase', 'hoja'].indexOf(m0) >= 0 ? m0 : 'practicar');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
})();
