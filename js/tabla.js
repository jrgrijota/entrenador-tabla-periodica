// Entrenador de la tabla periódica · la tabla: posiciones, familias, textos y dibujo.
// Posiciones y textos de grupo tomados de la Tabla de SimulaCiencia (revisados por su mesa):
// tabla IUPAC de 18 columnas, lantánidos (57-71) y actínidos (89-103) en dos filas aparte.
(function () {
  'use strict';
  var E = window.ELEMENTOS, tr = window.tr;

  // [fila, grupo]; lantánidos en la fila 9 y actínidos en la 10 (columnas 3 a 17)
  function pos(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    if (Z <= 18) { var p = Z <= 10 ? 2 : 3, i = Z - (p === 2 ? 3 : 11); return [p, i < 2 ? i + 1 : i + 11]; }
    if (Z <= 54) { var q = Z <= 36 ? 4 : 5, j = Z - (q === 4 ? 19 : 37); return [q, j + 1]; }
    var r = Z <= 86 ? 6 : 7, a = r === 6 ? 55 : 87, k = Z - a;
    if (k < 2) return [r, k + 1]; if (k <= 16) return [r + 3, k - 2 + 3]; return [r, k - 14 + 1];
  }
  function periodo(Z) { var f = pos(Z)[0]; return f > 7 ? f - 3 : f; }
  function grupo(Z) { var p = pos(Z); return p[0] > 7 ? null : p[1]; }
  // Lo que dice el lector de pantalla de cada casilla (sin el elemento: eso lo añade la aplicación)
  function lugar(Z) { var p = pos(Z); return p[0] > 7 ? tr(p[0] === 9 ? 'fila de los lantánidos' : 'fila de los actínidos') + ', ' + tr('periodo {p}', { p: periodo(Z) }) : tr('grupo {g}, periodo {p}', { g: p[1], p: p[0] }); }
  function zEn(f, g) { for (var z = 1; z <= 118; z++) { var p = pos(z); if (p[0] === f && p[1] === g) return z; } return null; }

  // Familias que se preguntan. Nombre más usado en los libros y otros nombres (para «Ver por qué»).
  var FAM = {
    alc: { n: 'Alcalinos', c: '#ff6b6b', otros: 'grupo 1 (sin el hidrógeno)' },
    alt: { n: 'Alcalinotérreos', c: '#ff9f43', otros: 'grupo 2' },
    tra: { n: 'Metales de transición', c: '#5b8cff', otros: 'grupos 3 a 12' },
    g13: { n: 'Térreos', c: '#e0b084', otros: 'grupo 13 o grupo del boro' },
    g14: { n: 'Carbonoideos', c: '#a9b8cc', otros: 'grupo 14 o grupo del carbono' },
    g15: { n: 'Nitrogenoideos', c: '#25d0b0', otros: 'grupo 15 o grupo del nitrógeno; la IUPAC los llama pnicógenos' },
    g16: { n: 'Anfígenos', c: '#ff7eb3', otros: 'grupo 16 o grupo del oxígeno; la IUPAC los llama calcógenos' },
    hal: { n: 'Halógenos', c: '#86d94f', otros: 'grupo 17' },
    gn: { n: 'Gases nobles', c: '#55dcff', otros: 'grupo 18' },
    lan: { n: 'Lantánidos', c: '#a97cff', otros: 'la primera fila de abajo, del 57 al 71' },
    act: { n: 'Actínidos', c: '#d77fe0', otros: 'la segunda fila de abajo, del 89 al 103' },
    h: { n: 'Ninguna: va aparte', c: '#e8eef5', otros: 'el hidrógeno no es de ninguna familia' },
  };
  Object.keys(FAM).forEach(function (k) { FAM[k].n = tr(FAM[k].n); FAM[k].otros = tr(FAM[k].otros); });
  var ORDEN_FAM = ['alc', 'alt', 'tra', 'g13', 'g14', 'g15', 'g16', 'hal', 'gn', 'lan', 'act', 'h'];
  function familia(Z) {
    if (Z === 1) return 'h';
    var p = pos(Z);
    if (p[0] === 9) return 'lan'; if (p[0] === 10) return 'act';
    var g = p[1];
    return g === 1 ? 'alc' : g === 2 ? 'alt' : g <= 12 ? 'tra' : ['g13', 'g14', 'g15', 'g16', 'hal', 'gn'][g - 13];
  }
  // Metal / no metal (escalera): no metales y semimetales
  var NO_METAL = [1, 2, 6, 7, 8, 9, 10, 15, 16, 17, 18, 34, 35, 36, 53, 54, 86];
  var SEMIMETAL = [5, 14, 32, 33, 51, 52];
  function tipoMetal(Z) { return NO_METAL.indexOf(Z) >= 0 ? 'no metal' : SEMIMETAL.indexOf(Z) >= 0 ? 'semimetal' : 'metal'; }

  // Electrones en la última capa (grupos principales); null en transición, lantánidos y actínidos
  function ultimaCapa(Z) {
    if (Z === 1) return 1; if (Z === 2) return 2;
    var g = grupo(Z); if (!g) return null;
    if (g <= 2) return g; if (g >= 13) return g - 10; return null;
  }

  // Textos honestos de cada grupo (de la Tabla de SimulaCiencia): cuánto se parecen y qué comparten
  var GRUPO_TXT = {
    1: { sello: 'mucho', tit: 'Metales blandos que reaccionan violentamente con el agua; forman iones 1+.', form: 'LiCl · NaCl · KCl' },
    2: { sello: 'mucho', tit: 'Metales reactivos (menos que los del grupo 1) que forman rocas y huesos; iones 2+.', form: 'MgO · CaO · BaO' },
    13: { sello: 'poco', tit: 'De semimetal a metal: el boro no es metal; aluminio, galio e indio, sí.', form: 'B₂O₃ · Al₂O₃' },
    14: { sello: 'poco', tit: 'El grupo que menos se parece: carbono no metal, silicio semimetal, estaño y plomo metales.', form: 'CO₂ · SiO₂ · SnO₂' },
    15: { sello: 'poco', tit: 'De gas a metal: nitrógeno gas, fósforo sólido, bismuto metal. Forman tres enlaces.', form: 'NH₃ · PH₃' },
    16: { sello: 'algo', tit: 'Ganan dos electrones (O²⁻); con los metales forman óxidos y sulfuros, casi todos los minerales.', form: 'H₂O · H₂S' },
    17: { sello: 'mucho', tit: 'No metales muy reactivos y tóxicos: ganan un electrón (Cl⁻) y con los metales forman sales.', form: 'NaF · NaCl · NaBr' },
    18: { sello: 'mucho', tit: 'Gases de átomos sueltos que casi no reaccionan: tienen la última capa llena.', form: 'He · Ne · Ar' },
  };
  Object.keys(GRUPO_TXT).forEach(function (g) { GRUPO_TXT[g].tit = tr(GRUPO_TXT[g].tit); });
  var SELLO = { mucho: tr('Se parecen mucho'), algo: tr('Se parecen algo'), poco: tr('Se parecen poco') };

  // Símbolos que se confunden (misma primera letra)
  function parecidos(Z, elegidos) {
    var s = E[Z - 1].s, l = [];
    for (var z = 1; z <= 118; z++) if (z !== Z && E[z - 1].s[0] === s[0] && (!elegidos || elegidos[z])) l.push(z);
    return l;
  }

  // ---------- Dibujo de la tabla (rejilla de botones) ----------
  // opciones: { onToca(Z), etiquetas: true, hueco: true }
  function crear(cont, op) {
    op = op || {};
    cont.classList.add('tp');
    if (op.etiquetas === false) cont.classList.add('sin-et');
    var h = '';
    if (op.etiquetas !== false) {
      h += '<span class="et-esq" style="grid-area:1/1"></span>';
      for (var g = 1; g <= 18; g++) h += '<span class="et-g" data-g="' + g + '" style="grid-area:1/' + (g + 1) + '">' + g + '</span>';
      for (var p = 1; p <= 7; p++) h += '<span class="et-p" data-p="' + p + '" style="grid-area:' + (p + 1) + '/1">' + p + '</span>';
    }
    for (var z = 1; z <= 118; z++) {
      var ps = pos(z), fila = ps[0] <= 7 ? ps[0] + 1 : ps[0] + 1; // fila 9 → grid 10 (hay una fila separadora)
      h += '<button type="button" class="c" tabindex="-1" data-z="' + z + '" style="grid-area:' + fila + '/' + (ps[1] + 1) + '" aria-label="' + lugar(z) + '"><b></b></button>';
    }
    h += '<span class="marca-f" style="grid-area:7/4">57–71</span><span class="marca-f" style="grid-area:8/4">89–103</span>';
    h += '<span class="franja-f" style="grid-area:10/4/11/19">' + tr('57–71 · 89–103 · lantánidos y actínidos: no salen') + '</span>';
    if (op.hueco !== false) h += '<div class="hueco" style="grid-area:2/4/5/14"></div>';
    h += '<svg class="flecha" aria-hidden="true"></svg>';
    cont.innerHTML = h;
    var celdas = {};
    cont.querySelectorAll('.c').forEach(function (b) { celdas[+b.dataset.z] = b; });
    // Teclado: una sola casilla con foco; las flechas mueven por la tabla
    var foco = 1;
    function enfocar(z, mover) { if (celdas[foco]) celdas[foco].tabIndex = -1; foco = z; celdas[z].tabIndex = 0; if (mover) celdas[z].focus(); }
    enfocar(1);
    cont.addEventListener('keydown', function (e) {
      var b = e.target.closest && e.target.closest('.c'); if (!b) return;
      var z = +b.dataset.z, ps = pos(z), d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (!d) return;
      e.preventDefault();
      var f = ps[0], g = ps[1];
      for (var paso = 0; paso < 20; paso++) {
        f += d[0]; g += d[1];
        if (f === 8) f += d[0];
        if (f < 1 || f > 10 || g < 1 || g > 18) return;
        var n = zEn(f, g); if (n) { enfocar(n, true); return; }
      }
    });
    cont.addEventListener('click', function (e) {
      var b = e.target.closest('.c'); if (!b || !cont.contains(b)) return;
      enfocar(+b.dataset.z);
      if (op.onToca) op.onToca(+b.dataset.z, b);
    });
    return {
      cont: cont, celdas: celdas, hueco: cont.querySelector('.hueco'), svg: cont.querySelector('.flecha'),
      enfocar: enfocar,
      flecha: function (z1, z2) {
        var s = this.svg, r0 = cont.getBoundingClientRect(), a = celdas[z1].getBoundingClientRect(), b = celdas[z2].getBoundingClientRect();
        var x1 = a.left + a.width / 2 - r0.left, y1 = a.top + a.height / 2 - r0.top, x2 = b.left + b.width / 2 - r0.left, y2 = b.top + b.height / 2 - r0.top;
        var L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, rr = a.width * 0.42;
        x2 -= ux * rr; y2 -= uy * rr; x1 += ux * rr * 0.6; y1 += uy * rr * 0.6;
        s.setAttribute('viewBox', '0 0 ' + r0.width + ' ' + r0.height);
        s.innerHTML = '<defs><marker id="pt-' + z1 + '" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--oro)"/></marker></defs>' +
          '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="var(--oro)" stroke-width="4" stroke-linecap="round" marker-end="url(#pt-' + z1 + ')"/>';
      },
      sinFlecha: function () { this.svg.innerHTML = ''; },
      // Escalera entre metales y no metales: borde izquierdo de B, Si, Ge, Sb y, punteado, del polonio
      // (la frontera es difusa por abajo). El hidrógeno, rodeado aparte: es no metal aunque esté a la izquierda.
      escalera: function () {
        var s = this.svg, r0 = cont.getBoundingClientRect(), g = parseFloat(getComputedStyle(cont).columnGap) || 3;
        function R(f, c) { var b = celdas[zEn(f, c)].getBoundingClientRect(); return { x: b.left - r0.left - g / 2, t: b.top - r0.top - g / 2, b: b.bottom - r0.top + g / 2 }; }
        var esc = [[2, 13], [3, 14], [4, 14], [5, 15], [6, 16]], d = '', x0 = null, d2 = '';
        esc.forEach(function (e, i) {
          var r = R(e[0], e[1]);
          if (i === 4) { d2 = 'M' + x0 + ' ' + r.t + 'H' + r.x + 'V' + r.b; return; }
          d += (i ? 'H' + r.x + 'V' + r.b : 'M' + r.x + ' ' + r.t + 'V' + r.b); x0 = r.x;
        });
        var h = celdas[1].getBoundingClientRect(), hx = h.left - r0.left - 3, hy = h.top - r0.top - 3;
        s.setAttribute('viewBox', '0 0 ' + r0.width + ' ' + r0.height);
        s.innerHTML = '<path d="' + d + '" fill="none" stroke="#071a2b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' +
          '<path d="' + d + '" fill="none" stroke="var(--oro)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + d2 + '" fill="none" stroke="var(--oro)" stroke-width="4" stroke-dasharray="3 7" stroke-linecap="round"/>' +
          '<rect x="' + hx + '" y="' + hy + '" width="' + (h.width + 6) + '" height="' + (h.height + 6) + '" rx="8" fill="none" stroke="var(--oro)" stroke-width="3" stroke-dasharray="5 4"/>';
      },
    };
  }

  window.TP = {
    pos: pos, periodo: periodo, grupo: grupo, zEn: zEn, familia: familia, FAM: FAM, ORDEN_FAM: ORDEN_FAM,
    tipoMetal: tipoMetal, lugar: lugar, ultimaCapa: ultimaCapa, GRUPO_TXT: GRUPO_TXT, SELLO: SELLO, parecidos: parecidos, crear: crear,
  };
})();
