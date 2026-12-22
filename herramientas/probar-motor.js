// Pruebas del corrector: node herramientas/probar-motor.js [es|en|ca|va|eu|gl|pt]
// En español, todos los casos; en los demás idiomas, nombres, artículos, pistas y que no falte ningún texto.
'use strict';
const fs = require('fs');
globalThis.ELEMENTOS = new Function(fs.readFileSync(__dirname + '/../js/elementos.js', 'utf8') + '; return ELEMENTOS;')();
const lang = process.argv[2] || 'es', FALTAN = new Set();
if (lang !== 'es') {
  globalThis.window = globalThis; require('../js/i18n-' + lang + '.js');
  const dic = globalThis['I18N_' + lang.toUpperCase()];
  globalThis.i18n = { lang, t: (k, v) => { if (!(k in dic)) FALTAN.add(k); const s = dic[k] || k; return v ? s.replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : s; } };
}
require('../js/lengua.js');
require('../js/motor.js');
const M = globalThis.MOTOR;
const casos = [
  ['simbolo', 'K', 19, 'ok'], ['simbolo', 'k', 19, 'amb'], ['simbolo', 'CO', 27, 'amb'], ['simbolo', 'co', 27, 'amb'],
  ['simbolo', 'Na', 19, 'bad'], ['simbolo', 'potasio', 19, 'pista'], ['simbolo', 'P', 19, 'bad'], ['simbolo', 'Xx', 19, 'bad'],
  ['simbolo', '', 19, 'pista'], ['simbolo', ' Fe ', 26, 'ok'], ['simbolo', 'hierro', 47, 'pista'],
  ['nombre', 'fósforo', 15, 'ok'], ['nombre', 'fosforo', 15, 'ok'], ['nombre', 'FÓSFORO', 15, 'ok'], ['nombre', 'zinc', 30, 'ok'], ['nombre', 'cinc', 30, 'ok'],
  ['nombre', 'yodo', 53, 'ok'], ['nombre', 'iodo', 53, 'ok'], ['nombre', 'tungsteno', 74, 'ok'], ['nombre', 'criptón', 36, 'ok'],
  ['nombre', 'sodio', 19, 'bad'], ['nombre', 'K', 19, 'pista'], ['nombre', 'manganeso', 25, 'ok'], ['nombre', 'magnaneso', 25, 'bad'], ['nombre', 'manganseo', 25, 'bad'],
  ['nombre', 'manganso', 25, 'amb'], ['nombre', 'potasi', 19, 'amb'], ['nombre', 'magnesio', 25, 'bad'], ['nombre', 'plata', 47, 'ok'],
  ['cualquiera', 'Hg', 80, 'ok'], ['cualquiera', 'mercurio', 80, 'ok'], ['cualquiera', 'hg', 80, 'amb'], ['cualquiera', 'Ag', 80, 'bad'], ['cualquiera', 'oro', 79, 'ok'], ['cualquiera', 'Oro', 79, 'ok'],
  ['cualquiera', 'oganesón', 118, 'ok'], ['cualquiera', 'Og', 118, 'ok'], ['cualquiera', 'Ni', 28, 'ok'], ['cualquiera', 'NI', 28, 'amb'],
];
let mal = 0;
const latinN = 11;
if (lang === 'es') {
// Ideas erróneas: símbolos inventados desde el castellano → nota del latín; los que sí salen del nombre, sin nota
const latin = [['So', 11, true], ['Po', 19, true], ['Hi', 26, true], ['Pl', 47, true], ['Pl', 82, true], ['Az', 16, true], ['Co', 29, true], ['Ox', 8, false], ['Ca', 6, false], ['Mn', 12, false], ['So', 11, true]];
// Artículo: «la plata», nunca «el plata»
for (const r of [M.simbolo('Ag', 47), M.simbolo('Cu', 47), M.nombre('oro', 47), M.simbolo('Xq', 47)]) if (/\b[Ee]l plata|del plata/.test(r.linea) || !/[Ll]a <?b?>?plata|la plata/.test(r.linea)) { mal++; console.log('FALLO artículo', r.linea); }
for (const [t, z, esp] of latin) {
  const r = M.simbolo(t, z), tiene = !!(r.nota && /latín/.test(r.nota));
  if (r.r !== 'bad' || tiene !== esp) { mal++; console.log('FALLO latín', t, z, r.r, r.nota); }
  if (M.cualquiera(t, z).r !== 'bad') { mal++; console.log('FALLO latín cualquiera', t, z); }
}
for (const [f, t, z, esp] of casos) {
  const r = M[f](t, z);
  if (r.r !== esp) { mal++; console.log('FALLO', f, JSON.stringify(t), z, '→', r.r, '(esperado', esp + ')', r.linea); }
}
} // solo español
// Todos los nombres y símbolos se aceptan a sí mismos
for (let z = 1; z <= 118; z++) {
  const e = ELEMENTOS[z - 1];
  if (M.simbolo(e.s, z).r !== 'ok') { mal++; console.log('FALLO símbolo', e.s); }
  if (M.nombre(e.n, z).r !== 'ok') { mal++; console.log('FALLO nombre', e.n); }
  for (const x of (e.alt || []).concat(e.eq || [])) if (M.nombre(x, z).r !== 'ok') { mal++; console.log('FALLO otro nombre', x); }
  // Sin tilde también vale; con una letra menos, «casi»; ningún texto con {variables} sin rellenar
  const plano = e.n.normalize('NFD').replace(/[\u0300-\u036f·]/g, '');
  if (M.nombre(plano, z).r !== 'ok') { mal++; console.log('FALLO sin tilde', plano); }
  for (const r of [M.simbolo('Xq', z), M.simbolo(e.s.toLowerCase(), z), M.simbolo(e.s.toUpperCase(), z), M.simbolo(e.n.slice(0, 2), z), M.nombre('zzz', z), M.nombre(ELEMENTOS[z % 118].n, z), M.nombre(plano.slice(0, -1), z)]) {
    if (/\{\w+\}|undefined/.test(r.tit + r.linea + (r.nota || ''))) { mal++; console.log('FALLO texto', r); }
  }
  // La pista de «¿Quién soy?» no puede decir el nombre
  const raizN = plano.toLowerCase().slice(0, Math.max(4, plano.length - 2)), uso = e.u.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (plano.length > 4 && uso.split(/[^a-zñ·]+/).some((p) => p.startsWith(raizN))) { mal++; console.log('FALLO la pista dice el nombre:', e.n, '→', e.u); }
  if (M.cualquiera(e.s, z).r !== 'ok' || M.cualquiera(e.n, z).r !== 'ok') { mal++; console.log('FALLO cualquiera', e.s, e.n); }
}
if (FALTAN.size) { mal += FALTAN.size; console.log('Sin traducir:', [...FALTAN]); }
console.log(lang + ':', (lang === 'es' ? casos.length : 0) + (lang === 'es' ? latinN * 2 : 0) + 118 * 12, 'comprobaciones,', mal, 'fallos');
process.exit(mal ? 1 : 0);
