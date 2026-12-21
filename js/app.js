// Entrenador de la tabla periódica · la aplicación (Practicar, Reto y Clase; la Hoja está en hoja.js)
(function () {
  'use strict';
  var E = window.ELEMENTOS, TP = window.TP, M = window.MOTOR;
  var $ = function (id) { return document.getElementById(id); };
  var CLAVE = 'entrenador-tabla-periodica';
  var MOVIL = function () { return window.innerWidth <= 760; };
  var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Tipos de ejercicio ----------
  var TIPOS = [
    { id: 'simbolo', n: 'Escribe el símbolo', d: 'Te doy el nombre', p: 'SÍMBOLO' },
    { id: 'nombre', n: 'Escribe el nombre', d: 'Te doy el símbolo', p: 'NOMBRE' },
    { id: 'donde', n: '¿Dónde está?', d: 'Toca su casilla', p: '¿DÓNDE ESTÁ?' },
    { id: 'cual', n: '¿Qué elemento es?', d: 'Se ilumina su casilla', p: '¿QUÉ ELEMENTO ES?' },
    { id: 'familia', n: '¿De qué familia es?', d: 'Elige su familia', p: 'FAMILIA' },
    { id: 'quien', n: '¿Quién soy?', d: 'Adivinanzas con pistas', p: '¿QUIÉN SOY?' },
  ];
  var TIPO = {}; TIPOS.forEach(function (t) { TIPO[t.id] = t; });

  // ---------- Elementos: preajustes ----------
  function zs(l) { return l.map(function (s) { return M.porSimbolo(s, true); }); }
  var PRESETS = [
    { id: 'basicos', n: 'Los básicos', l: function () { return zs(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Pb', 'Sn', 'Br', 'I']); } },
    { id: 'formular', n: 'Para formular', l: function () { return zs(['H', 'Li', 'Na', 'K', 'Rb', 'Cs', 'Be', 'Mg', 'Ca', 'Sr', 'Ba', 'B', 'Al', 'C', 'Si', 'Sn', 'Pb', 'N', 'P', 'As', 'Sb', 'O', 'S', 'Se', 'Te', 'F', 'Cl', 'Br', 'I', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Cd', 'Pt']); } },
    { id: 'principales', n: 'Grupos 1, 2 y 13-18', l: function () { var r = []; for (var z = 1; z <= 86; z++) { var g = TP.grupo(z); if (g && (g <= 2 || g >= 13)) r.push(z); } return r; } },
    { id: 'todos', n: 'Todos (118)', l: function () { var r = []; for (var z = 1; z <= 118; z++) r.push(z); return r; } },
  ];

  // ---------- Estado ----------
  var cfg = { tipos: { simbolo: 1, nombre: 1, donde: 1, cual: 1, familia: 1 }, el: {}, capas: true };
  var prog = { n: {}, racha: 0, mejor: 0 };
  function guardar() { try { localStorage.setItem(CLAVE + '-cfg', JSON.stringify({ tipos: cfg.tipos, el: Object.keys(cfg.el).map(Number), capas: cfg.capas })); localStorage.setItem(CLAVE + '-progreso', JSON.stringify(prog)); } catch (e) { /* nada */ } }
  function ponerPreset(id) { cfg.el = {}; PRESETS.filter(function (p) { return p.id === id; })[0].l().forEach(function (z) { cfg.el[z] = 1; }); }
  (function cargar() {
    var c = null, p = null;
    try { c = JSON.parse(localStorage.getItem(CLAVE + '-cfg')); p = JSON.parse(localStorage.getItem(CLAVE + '-progreso')); } catch (e) { /* nada */ }
    ponerPreset('basicos');
    if (c) { if (c.tipos) cfg.tipos = c.tipos; if (c.el && c.el.length) { cfg.el = {}; c.el.forEach(function (z) { cfg.el[z] = 1; }); } cfg.capas = c.capas !== false; }
    if (p && p.n) prog = p;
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
      if (!en) c.classList.add('fuera');
      else if (ver) { c.classList.add('dom'); if (mostrarFam) c.style.setProperty('--fc', TP.FAM[fam].c); else c.classList.add('neutra'); }
      else c.classList.add('lv' + Math.min(lv, 2));
      b.textContent = ver ? E[z - 1].s : '';
      c.setAttribute('aria-label', ver ? E[z - 1].n : 'casilla sin descubrir' + (en ? '' : ', no sale'));
      c.disabled = false;
    }
    if (ej) {
      var d = tabla.celdas[ej.z];
      if (!ej.hecho && (ej.tipo === 'cual' || ej.tipo === 'familia')) { d.classList.add('diana'); d.firstChild.textContent = ej.tipo === 'familia' ? E[ej.z - 1].s : '?'; d.setAttribute('aria-label', 'casilla iluminada'); }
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
    $('el-cuenta').innerHTML = '<b>' + nombrePreset() + '</b> (' + l.length + ') · ' + d + ' dominados';
  }
  function nombrePreset() {
    var l = elegidos().join(',');
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].l().sort(function (a, b) { return a - b; }).join(',') === l) return PRESETS[i].n;
    return 'Tu selección';
  }

  // Tamaño de las casillas: que la tabla quepa en lo que queda bajo la tarjeta
  function medir() {
    var m = $('marco-tabla');
    if (m.hidden) return;
    var w = m.clientWidth, h = m.clientHeight, et = MOVIL() ? 0 : 1;
    var gap = MOVIL() ? 2 : 3, lab = et ? 24 : 0;
    var cw = (w - lab - 18 * gap) / 18;
    var ch = MOVIL() ? cw : (h - (et ? 22 : 0) - 9 * gap - 10) / 9.05;
    var c = Math.max(16, Math.min(cw, ch, modo === 'clase' ? 92 : 64));
    $('tabla').style.setProperty('--c', c.toFixed(1) + 'px');
    $('tabla').style.setProperty('--g', gap + 'px');
    $('tabla').classList.toggle('sin-et', !et);
    $('tabla').classList.toggle('movil', !!MOVIL());
    $('tabla').classList.toggle('chica', c < 40);
  }
  window.addEventListener('resize', function () { medir(); colocarPorque(); });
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
    var posibles = tipos.filter(function (t) { return !(t === 'quien' && z >= 104); });
    if (!tipo || posibles.indexOf(tipo) < 0) tipo = posibles.length ? posibles[azar(posibles.length)] : 'simbolo';
    recientes.push(z); if (recientes.length > Math.min(5, l.length - 1)) recientes.shift();
    ej = { z: z, tipo: tipo, hecho: false, elegida: 0, pistas: pistasQuien(z) };
    mostrarEjercicio();
  }

  function pistasQuien(z) {
    var e = E[z - 1], f = TP.familia(z), p = TP.periodo(z), l = [];
    l.push('Me usan para: ' + e.u + '.');
    if (e.est) l.push('A temperatura ambiente soy ' + (e.est === 'gas' ? 'un gas' : e.est === 'líquido' ? 'un líquido' : 'un sólido') + '.');
    if (z === 1) l.push('Estoy arriba a la izquierda, solo, en el periodo 1.');
    else l.push('Soy de los ' + TP.FAM[f].n.toLowerCase() + ' y estoy en el periodo ' + p + '.');
    return l;
  }

  // ---------- Pintar el ejercicio ----------
  var art = function (z) { return 'el ' + E[z - 1].n; };
  function mostrarEjercicio() {
    var t = TIPO[ej.tipo], e = E[ej.z - 1];
    $('p-tipo').textContent = t.p;
    $('contador').textContent = modo === 'reto' ? '' : 'Ejercicio ' + cuenta;
    $('p-reto').hidden = modo !== 'reto';
    if (modo === 'reto') $('p-reto').textContent = 'Reto · ' + (reto.i + 1) + ' de 10';
    var en = $('enunciado'), r = $('respuesta'), inp = $('entrada'), fb = $('familias-bot');
    en.className = 'enunciado'; r.className = 'respuesta'; inp.value = ''; inp.disabled = false;
    r.hidden = false; fb.hidden = true;
    $('banda').className = 'banda'; $('banda').innerHTML = '';
    var tap = modo === 'clase' && clase.tapado;
    if (ej.tipo === 'simbolo') { en.innerHTML = '<span class="peq">Símbolo del</span> ' + e.n; inp.placeholder = 'Su símbolo'; }
    else if (ej.tipo === 'nombre') { en.innerHTML = '<span class="peq">¿Cómo se llama</span> <span class="simb">' + e.s + '</span><span class="peq">?</span>'; inp.placeholder = 'Su nombre'; }
    else if (ej.tipo === 'donde') { en.innerHTML = '<span class="peq">¿Dónde está</span> ' + art(ej.z) + '<span class="peq">?</span>'; r.hidden = true; }
    else if (ej.tipo === 'cual') { en.className = 'enunciado largo'; en.innerHTML = '¿Qué elemento hay en la casilla <span class="dorada">dorada</span>?'; inp.placeholder = 'Símbolo o nombre'; }
    else if (ej.tipo === 'familia') { en.innerHTML = '<span class="peq">¿De qué familia es</span> ' + art(ej.z) + '<span class="peq">?</span>'; r.hidden = true; fb.hidden = false; pintarFamilias(); }
    else if (ej.tipo === 'quien') { en.className = 'enunciado quien'; en.innerHTML = '<span class="peq">¿Quién soy?</span><span class="pistas">' + ej.pistas.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span>'; inp.placeholder = 'Símbolo o nombre'; }
    if (ej.tipo === 'donde' && modo !== 'clase') { $('banda').className = 'banda guia'; $('banda').innerHTML = '<span class="txt"><span class="linea">' + (MOVIL() ? 'Toca su casilla en la tabla y luego «Confirmar».' : 'Toca su casilla en la tabla. También con el teclado: Tab, flechas e Intro.') + '</span></span>'; }
    if (modo === 'clase') { r.hidden = true; fb.hidden = ej.tipo !== 'familia'; }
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
  function botonPrincipal() {
    var b = $('btn-principal');
    if (modo === 'clase') { b.hidden = true; return; }
    b.hidden = false;
    if (ej && ej.hecho) { b.innerHTML = (modo === 'reto' && reto.i >= 9 ? 'Ver resultado' : 'Siguiente →') + ' <span class="tecla-k">↵</span>'; b.disabled = false; return; }
    if (ej && ej.tipo === 'familia') { b.hidden = true; return; }
    if (ej && ej.tipo === 'donde') { b.innerHTML = MOVIL() ? 'Confirmar' : 'Toca su casilla'; b.disabled = !(MOVIL() && ej.elegida); b.hidden = !MOVIL(); return; }
    b.innerHTML = 'Comprobar <span class="tecla-k">↵</span>'; b.disabled = false;
  }

  // ---------- Tocar la tabla ----------
  function tocarCasilla(z) {
    if (!ej || ej.hecho || ej.tipo !== 'donde' || modo === 'clase') return;
    ej.elegida = z;
    if (MOVIL()) {
      // Dos toques en el móvil: el primero elige, el segundo (o «Confirmar») comprueba
      if (ej.prev === z) { comprobar(); return; }
      ej.prev = z;
      pintarTabla(); botonPrincipal();
      var p = TP.pos(z), txt = p[0] > 7 ? 'fila de los ' + (p[0] === 9 ? 'lantánidos' : 'actínidos') : 'grupo ' + p[1] + ', periodo ' + p[0];
      $('banda').className = 'banda pista'; $('banda').innerHTML = '<span class="txt"><span class="linea">Has elegido: <b>' + txt + '</b>. Toca otra vez o «Confirmar».</span></span>';
      return;
    }
    comprobar();
  }

  // ---------- Comprobar ----------
  function comprobar() {
    if (!ej || ej.hecho) return;
    var z = ej.z, res;
    if (ej.tipo === 'simbolo') res = M.simbolo($('entrada').value, z);
    else if (ej.tipo === 'nombre') res = M.nombre($('entrada').value, z);
    else if (ej.tipo === 'cual' || ej.tipo === 'quien') res = M.cualquiera($('entrada').value, z);
    else if (ej.tipo === 'donde') res = corregirDonde();
    else if (ej.tipo === 'familia') res = corregirFamilia();
    if (!res) return;
    if (res.r === 'pista') { banda(res); $('entrada').focus(); return; }
    ej.hecho = true; ej.res = res.r;
    if (res.r === 'ok') { prog.n[z] = Math.min(4, nivel(z) + 1); prog.racha++; prog.mejor = Math.max(prog.mejor, prog.racha); }
    else if (res.r === 'bad') { prog.n[z] = Math.max(0, nivel(z) - 1); prog.racha = 0; repaso.push({ z: z, tipo: ej.tipo, en: cuenta + 3 + azar(3) }); }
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
    botonPrincipal();
    if (!MOVIL()) $('btn-principal').focus();
  }
  function corregirDonde() {
    var z = ej.z, t = ej.elegida;
    if (!t) return null;
    if (t === z) return { r: 'ok', tit: '¡Ahí está!', linea: '<b>' + E[z - 1].s + '</b>, el ' + E[z - 1].n + ': ' + donde(z) + '.' };
    var a = TP.pos(t), b = TP.pos(z), msj;
    if (a[0] > 7 || b[0] > 7) msj = 'Has tocado el ' + E[t - 1].n + '. El ' + E[z - 1].n + ' está en ' + donde(z) + '.';
    else {
      var df = b[0] - a[0], dg = b[1] - a[1], partes = [];
      if (df) partes.push(Math.abs(df) + (Math.abs(df) === 1 ? ' fila' : ' filas') + (df > 0 ? ' más abajo' : ' más arriba'));
      if (dg) partes.push(Math.abs(dg) + (Math.abs(dg) === 1 ? ' columna' : ' columnas') + (dg > 0 ? ' a la derecha' : ' a la izquierda'));
      msj = 'Has tocado el grupo ' + a[1] + ', periodo ' + a[0] + '. Está ' + partes.join(' y ') + ': ' + donde(z) + '.';
    }
    return { r: 'bad', tit: 'No, está en otra casilla', linea: msj };
  }
  function donde(z) { var p = TP.pos(z); return p[0] > 7 ? 'en la fila de los ' + (p[0] === 9 ? 'lantánidos' : 'actínidos') + ' (periodo ' + TP.periodo(z) + ')' : 'grupo ' + p[1] + ', periodo ' + p[0]; }
  function corregirFamilia() {
    var z = ej.z, f = TP.familia(z), el = ej.famElegida;
    if (!el) return null;
    if (el === f) return { r: 'ok', tit: '¡Correcto!', linea: 'El ' + E[z - 1].n + ' es de los <b>' + TP.FAM[f].n.toLowerCase() + '</b>.' };
    if (f === 'h') return { r: 'bad', tit: 'No: el hidrógeno va aparte', linea: 'Está en el grupo 1 por su único electrón, pero no es un metal: no es alcalino ni de ninguna familia.' };
    return { r: 'bad', tit: 'No', linea: 'El ' + E[z - 1].n + ' es de los <b>' + TP.FAM[f].n.toLowerCase() + '</b> (' + TP.FAM[f].otros + ').' };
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
    return '<div class="reposo-n"><b>' + d + '</b><span>de ' + l.length + '</span></div><div class="reposo-t"><b>Tu tabla</b><span>Cada elemento se colorea con el color de su familia cuando lo aciertas tres veces.</span><div class="barra-dom"><i style="width:' + (l.length ? Math.round(100 * d / l.length) : 0) + '%"></i></div></div>';
  }
  function colocarPorque() {
    if (!porqueHTML) return;
    if (MOVIL() || modo === 'clase') { $('porque-m').hidden = false; $('porque-m').innerHTML = porqueHTML; tabla.hueco.innerHTML = ''; }
    else { $('porque-m').hidden = true; tabla.hueco.innerHTML = porqueHTML; tabla.hueco.className = 'hueco lleno'; }
  }
  function atomo(z) {
    // Capas (una por periodo) y, en los grupos principales, los electrones de la última
    var p = TP.periodo(z), v = TP.ultimaCapa(z), R = 54, s = '<svg class="atomo" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="7" fill="#ff9b54"/>';
    for (var i = 1; i <= p; i++) { var r = 7 + i * (R - 7) / p; s += '<circle r="' + r.toFixed(1) + '" fill="none" stroke="' + (i === p ? 'var(--oro)' : '#5f8db3') + '" stroke-width="' + (i === p ? 2.2 : 1.4) + '"/>'; }
    if (v) for (var k = 0; k < v; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / v; s += '<circle cx="' + (R * Math.cos(a)).toFixed(1) + '" cy="' + (R * Math.sin(a)).toFixed(1) + '" r="4.6" fill="#58b9ff" stroke="#071a2b" stroke-width="1.2"/>'; }
    return s + '</svg>';
  }
  function porque(res) {
    var z = ej.z, e = E[z - 1], f = TP.familia(z), g = TP.grupo(z), p = TP.periodo(z), pos = TP.pos(z), fam = TP.FAM[f];
    var cab = '<div class="pq-cab"><span class="pq-sim" style="--fc:' + fam.c + '"><small>' + z + '</small>' + e.s + '</span><span class="pq-nom"><b>' + e.n + '</b><span>' + (g ? 'grupo ' + g + ' · ' : '') + 'periodo ' + p + ' · ' + (f === 'h' ? 'no metal, va aparte' : fam.n.toLowerCase()) + '</span></span></div>';
    var L = [], dib = '';
    if (ej.tipo === 'simbolo' || ej.tipo === 'nombre' || ej.tipo === 'cual' || ej.tipo === 'quien') {
      if (e.so) L.push('<b>' + e.s + '</b> viene de <i>' + e.so + '</i>.');
      else L.push('<b>' + e.s + '</b> sale de su nombre: ' + (e.s.length === 1 ? 'la inicial de «' + e.n + '»' : 'la inicial de «' + e.n + '» y otra de sus letras') + '.');
      var par = TP.parecidos(z, cfg.el).slice(0, 4);
      if (ej.tipo === 'cual' || ej.tipo === 'quien') { /* sin confusiones: la posición va debajo */ }
      else if (par.length) L.push('No lo confundas: ' + par.map(function (x) { return '<b>' + E[x - 1].s + '</b> ' + E[x - 1].n; }).join(' · ') + '.');
      else L.push('Primera letra en mayúscula; si hay segunda, en minúscula.');
    }
    var corto = ej.tipo === 'cual' || ej.tipo === 'quien';
    if (corto && pos[0] <= 7) {
      var vv = TP.ultimaCapa(z);
      L.push(cfg.capas ? '<b>Periodo ' + p + '</b>: ' + p + (p === 1 ? ' capa' : ' capas') + ' · <b>grupo ' + g + '</b>: ' + (z === 2 ? 'capa llena' : vv ? vv + (vv === 1 ? ' electrón' : ' electrones') + ' en la última' : 'metal de transición') + '.' : 'Fila (periodo) ' + p + ', columna (grupo) ' + g + '.');
    } else if (ej.tipo === 'donde' || corto) {
      if (pos[0] > 7) L.push('Su sitio real está en el periodo ' + p + ', entre el ' + (p === 6 ? 'bario y el hafnio' : 'radio y el rutherfordio') + '; esta fila va aparte para que la tabla no tenga 32 columnas.');
      else if (cfg.capas) {
        var v = TP.ultimaCapa(z);
        L.push('<b>Periodo ' + p + '</b>: sus electrones ocupan ' + p + (p === 1 ? ' capa' : ' capas') + '.');
        if (z === 2) L.push('<b>Grupo 18</b> aunque tiene 2 electrones: su única capa está llena, como la de los gases nobles.');
        else if (v) L.push('<b>Grupo ' + g + '</b>: ' + v + (v === 1 ? ' electrón' : ' electrones') + ' en la última capa' + (g >= 13 ? ' (grupo ' + g + ' → ' + g + ' − 10 = ' + v + ')' : '') + '.');
        else L.push('<b>Grupo ' + g + '</b>, metal de transición: se va llenando una capa interior; la última suele tener 2 electrones.');
        dib = atomo(z);
      } else {
        var arr = TP.zEn(pos[0] - 1, pos[1]), aba = TP.zEn(pos[0] + 1, pos[1]), izq = TP.zEn(pos[0], pos[1] - 1), der = TP.zEn(pos[0], pos[1] + 1);
        L.push('Fila (periodo) ' + p + ', columna (grupo) ' + g + '.');
        var v2 = [];
        if (arr && arr !== z) v2.push('encima, el <b>' + E[arr - 1].s + '</b>'); if (aba && pos[0] < 7) v2.push('debajo, el <b>' + E[aba - 1].s + '</b>');
        if (izq) v2.push('a su izquierda, el <b>' + E[izq - 1].s + '</b>'); else if (der) v2.push('a su derecha, el <b>' + E[der - 1].s + '</b>');
        if (v2.length) L.push('Vecinos: ' + v2.join('; ') + '.');
      }
    }
    if (ej.tipo === 'familia' || ej.tipo === 'donde' && !cfg.capas) {
      if (f === 'h') L.push('<b>La excepción:</b> está en el grupo 1 por su único electrón, pero es un gas, no un metal.');
      else if (g && TP.GRUPO_TXT[g]) { var gt = TP.GRUPO_TXT[g]; L.push('<span class="sello-fam ' + gt.sello + '">' + TP.SELLO[gt.sello] + '</span> ' + gt.tit); if (ej.tipo === 'familia' && gt.sello !== 'poco') L.push('Misma fórmula en todo el grupo: ' + gt.form + '.'); }
      else if (f === 'tra') L.push('Grupos 3 a 12: todos son metales, duros y buenos conductores; muchos forman compuestos de colores.');
      else if (f === 'lan') L.push('Se parecen tanto entre sí que costó un siglo separarlos. Imanes, pantallas y láseres.');
      else if (f === 'act') L.push('Todos son radiactivos; del neptunio en adelante casi todos se fabrican en laboratorio.');
    }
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
    b.insertAdjacentHTML('beforeend', '<span class="festejo" style="--fc:' + TP.FAM[f].c + '">¡' + TP.FAM[f].n + ' completos!</span>');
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
    var t = Date.now() - reto.t0, a = reto.aciertos;
    ej = null; pintarTabla(); limpiarPorque();
    $('p-tipo').textContent = 'RETO TERMINADO'; $('p-reto').hidden = true; $('contador').textContent = '';
    $('enunciado').innerHTML = a + ' de 10 <span class="peq">en ' + tiempo(t) + '</span>';
    $('respuesta').hidden = true; $('familias-bot').hidden = true;
    var b = $('banda');
    b.className = 'banda ' + (a >= 8 ? 'ok' : a >= 5 ? 'amb' : 'bad');
    b.innerHTML = '<span class="ic" aria-hidden="true">' + (a >= 8 ? '★' : a >= 5 ? '!' : '↺') + '</span><span class="txt"><span class="tit">' + (a === 10 ? '¡Perfecto!' : a >= 8 ? '¡Muy bien!' : a >= 5 ? 'Vas bien' : 'Sigue practicando') + '</span>' +
      (reto.fallos.length ? '<span class="linea">Repasa: ' + reto.fallos.filter(function (f, i, l) { return l.findIndex(function (g) { return g.z === f.z; }) === i; }).map(function (f) { return '<b>' + E[f.z - 1].s + '</b> ' + E[f.z - 1].n; }).join(' · ') + '</span>' : '<span class="linea">Sin un solo fallo.</span>') + '</span>';
    reto.fallos.forEach(function (f) { tabla.celdas[f.z].classList.add('repasa'); });
    $('btn-principal').hidden = false; $('btn-principal').innerHTML = 'Otro reto'; $('btn-principal').onclick = function () { $('btn-principal').onclick = principalNormal; empezarReto(); };
  }
  var principalNormal = $('btn-principal').onclick;

  // ---------- Clase ----------
  function pintarEquipos() {
    var eq = $('equipos'), colores = ['#ff6b6b', '#58b9ff', '#86d94f', '#ffd84a', '#a97cff', '#ff9f43'];
    eq.innerHTML = clase.equipos.slice(0, clase.n).map(function (p, i) {
      return '<div class="equipo" style="--ec:' + colores[i] + '"><span class="n">Equipo ' + (i + 1) + '</span><b class="p">' + p + '</b><button type="button" class="mas" data-i="' + i + '" aria-label="Un punto al equipo ' + (i + 1) + '">+1</button><button type="button" class="menos" data-i="' + i + '" aria-label="Quitar un punto al equipo ' + (i + 1) + '">−</button></div>';
    }).join('');
    eq.querySelectorAll('.mas').forEach(function (b) { b.onclick = function () { clase.equipos[+b.dataset.i]++; pintarEquipos(); }; });
    eq.querySelectorAll('.menos').forEach(function (b) { b.onclick = function () { var i = +b.dataset.i; clase.equipos[i] = Math.max(0, clase.equipos[i] - 1); pintarEquipos(); }; });
    $('eq-n').textContent = clase.n;
  }
  $('eq-menos').onclick = function () { clase.n = Math.max(2, clase.n - 1); pintarEquipos(); };
  $('eq-mas').onclick = function () { clase.n = Math.min(6, clase.n + 1); while (clase.equipos.length < clase.n) clase.equipos.push(0); pintarEquipos(); };
  $('c-destapar').onclick = function () {
    if (!ej || ej.hecho) return;
    clase.tapado = false; pararReloj();
    var z = ej.z, e = E[z - 1];
    ej.hecho = true; ej.res = 'ok'; ej.elegida = 0;
    var sol = { simbolo: '<b>' + e.s + '</b>', nombre: '<b>' + e.n + '</b>', donde: '<b>' + donde(z) + '</b>', cual: '<b>' + e.s + '</b>, ' + e.n, familia: '<b>' + TP.FAM[TP.familia(z)].n + '</b>', quien: '<b>' + e.s + '</b>, ' + e.n }[ej.tipo];
    banda({ r: 'ok', tit: 'Solución', linea: sol });
    $('tarjeta').classList.remove('tapado');
    pintarTabla(); porque({ r: 'ok' });
  };
  $('c-siguiente').onclick = function () { clase.tapado = true; pararReloj(); siguiente(); };
  var relojC = null;
  function pararReloj() { clearInterval(relojC); relojC = null; $('c-arco').style.strokeDashoffset = 0; $('c-seg').textContent = '30'; $('c-reloj').classList.remove('corre', 'fin'); }
  $('c-reloj').onclick = function () {
    if (relojC) return pararReloj();
    var t0 = Date.now(); $('c-reloj').classList.add('corre');
    relojC = setInterval(function () {
      var q = Math.max(0, 30 - (Date.now() - t0) / 1000);
      $('c-seg').textContent = Math.ceil(q); $('c-arco').style.strokeDashoffset = (238.8 * (1 - q / 30)).toFixed(1);
      if (q <= 0) { clearInterval(relojC); relojC = null; $('c-reloj').classList.add('fin'); }
    }, 100);
  };

  // ---------- Cambiar de modo ----------
  function ponerModo(m) {
    if (MOVIL() && (m === 'clase' || m === 'hoja')) m = 'practicar';
    modo = m;
    document.querySelectorAll('.pestanas button').forEach(function (b) { var on = b.dataset.m === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    document.body.classList.toggle('en-clase', m === 'clase');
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
  $('presets').innerHTML = PRESETS.map(function (p) { return '<button type="button" class="preset" data-p="' + p.id + '">' + p.n + '</button>'; }).join('') + '<button type="button" class="preset" data-p="ninguno">Ninguno</button>';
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
    $('el-total').innerHTML = n ? '<b>' + n + '</b> ' + (n === 1 ? 'elemento' : 'elementos') + ' pueden salir.' : '<b>Marca al menos uno.</b>';
    $('el-aplicar').disabled = !n;
    var l = Object.keys(borrador).map(Number).sort(function (a, b) { return a - b; }).join(',');
    $('presets').querySelectorAll('.preset').forEach(function (b) { var p = PRESETS.filter(function (x) { return x.id === b.dataset.p; })[0]; b.classList.toggle('on', !!p && p.l().sort(function (a, b) { return a - b; }).join(',') === l); });
  }
  function abrirEl() { borrador = {}; Object.keys(cfg.el).forEach(function (z) { borrador[z] = 1; }); pintarEl(); if ($('ajustes').open) $('ajustes').close(); $('panel-el').showModal(); }
  $('el-cambiar').onclick = abrirEl; $('aj-elementos').onclick = abrirEl;
  $('el-cerrar').onclick = $('el-cancelar').onclick = function () { $('panel-el').close(); };
  $('el-aplicar').onclick = function () {
    cfg.el = {}; Object.keys(borrador).forEach(function (z) { cfg.el[z] = 1; });
    guardar(); $('panel-el').close(); pintarMini();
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
    return u + '?' + q.join('&');
  }
  window.ENLACE_CLASE = enlaceClase;
  $('btn-ajustes').onclick = function () { $('aj-capas').checked = cfg.capas; $('aj-enlace').value = enlaceClase(); $('ajustes').showModal(); };
  $('aj-capas').onchange = function () { cfg.capas = $('aj-capas').checked; guardar(); $('aj-enlace').value = enlaceClase(); };
  $('aj-copiar').onclick = function () { var v = $('aj-enlace').value; if (navigator.clipboard) navigator.clipboard.writeText(v); $('aj-copiar').textContent = '¡Copiado!'; setTimeout(function () { $('aj-copiar').textContent = 'Copiar'; }, 1800); };
  $('aj-borrar').onclick = function () {
    if ($('aj-borrar').dataset.seguro !== '1') { $('aj-borrar').dataset.seguro = '1'; $('aj-borrar').textContent = 'Pulsa otra vez para borrarlo'; return; }
    prog = { n: {}, racha: 0, mejor: 0 }; guardar(); $('aj-borrar').dataset.seguro = ''; $('aj-borrar').textContent = 'Borrado'; pintarMini(); pintarRacha(); pintarTabla(); if (!ej || !ej.hecho) limpiarPorque();
  };

  // API para la hoja
  window.APP = { elegidos: elegidos, cfg: cfg, E: E };

  // ---------- Arranque ----------
  pintarTipos(); pintarMini(); pintarRacha();
  var m0 = new URLSearchParams(location.search).get('modo');
  ponerModo(['reto', 'clase', 'hoja'].indexOf(m0) >= 0 ? m0 : 'practicar');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
})();
