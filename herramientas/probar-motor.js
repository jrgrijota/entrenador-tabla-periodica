// Pruebas del corrector: node herramientas/probar-motor.js
'use strict';
const fs = require('fs');
globalThis.ELEMENTOS = new Function(fs.readFileSync(__dirname + '/../js/elementos.js', 'utf8') + '; return ELEMENTOS;')();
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
// Todos los nombres y símbolos se aceptan a sí mismos
for (let z = 1; z <= 118; z++) {
  const e = ELEMENTOS[z - 1];
  if (M.simbolo(e.s, z).r !== 'ok') { mal++; console.log('FALLO símbolo', e.s); }
  if (M.nombre(e.n, z).r !== 'ok') { mal++; console.log('FALLO nombre', e.n); }
  if (M.cualquiera(e.s, z).r !== 'ok' || M.cualquiera(e.n, z).r !== 'ok') { mal++; console.log('FALLO cualquiera', e.s, e.n); }
}
console.log(casos.length + latin.length * 2 + 358, 'comprobaciones,', mal, 'fallos');
process.exit(mal ? 1 : 0);
