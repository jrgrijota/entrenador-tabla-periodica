// Genera js/elementos.js a partir de los datos revisados de la «Tabla de SimulaCiencia»
// (repo simulacion-tabla-periodica, js/datos.js: mendeleev 1.4, IUPAC, CRC 2016).
// Uso: node herramientas/generar-elementos.js RUTA/A/simulacion-tabla-periodica/js/datos.js
'use strict';
const fs = require('fs');
const ruta = process.argv[2];
if (!ruta) { console.error('Falta la ruta a datos.js de la Tabla de SimulaCiencia'); process.exit(1); }
const EL = new Function(fs.readFileSync(ruta, 'utf8').replace(/^const EL =/m, 'return'))();

// Otros nombres admitidos (RAE / IUPAC en español). Todos cuentan como correctos.
const ALT = {
  Zn: ['zinc'], I: ['iodo'], W: ['tungsteno'], Kr: ['criptón'], Zr: ['zirconio'], Te: ['teluro'],
  Lr: ['lawrencio'], Hs: ['hassio'], Ds: ['darmstadtio'], Rg: ['röntgenio', 'roentgenio'],
};
// Etimologías de los símbolos que no salen del nombre en español (las demás vienen de la Tabla)
const ETI = {
  Sc: 'Scandia, nombre latino de Escandinavia',
  Zn: 'Zink, su nombre en alemán (por eso también se admite «zinc»)',
  Sr: 'Strontian, el pueblo escocés donde se encontró su mineral',
  Zr: 'zircon, el mineral circón, del que se extrae',
  Rh: 'rhodon, «rosa» en griego, por el color de sus sales',
  Dy: 'dysprositos, «difícil de conseguir» en griego',
  Tm: 'Thule, nombre antiguo del extremo norte de Europa',
  Yb: 'Ytterby, el pueblo sueco de su mineral (como el itrio)',
  Th: 'Thor, el dios nórdico del trueno',
  Cm: 'Marie y Pierre Curie',
  W: 'wolfram, nombre alemán de su mineral, la wolframita',
};
// Pistas de «¿Quién soy?» que dirían el nombre: se reescriben
const USO = {
  F: 'pasta de dientes', Al: 'latas y papel de cocina', K: 'abonos; los plátanos son ricos en él',
  Co: 'baterías de iones de litio; un pigmento azul muy intenso', As: 'chips de móviles, unido al galio',
  Cr: 'acero inoxidable y grifos brillantes',
  I: 'desinfectar heridas; el tiroides lo necesita', Eu: 'luz roja de pantallas y marcas ocultas de los billetes',
  Zr: 'vainas de combustible nuclear; piedras que imitan al diamante', Xe: 'faros de coche de luz muy blanca',
};
function estado(e, z) {
  if (z >= 104) return null;
  if (e.e != null && e.e < 25) return 'gas';
  if (e.f != null && e.f > 25) return 'sólido';
  if (e.f != null && e.f <= 25) return 'líquido';
  return z === 2 ? 'gas' : null;
}
const out = EL.map((e, i) => {
  const z = i + 1, o = { s: e.s, n: e.n[0] };
  if (ALT[e.s]) o.alt = ALT[e.s];
  o.m = typeof e.m === 'number' ? +e.m.toFixed(e.m < 100 ? 3 : 2) : e.m;
  const est = estado(e, z); if (est) o.est = est;
  o.u = USO[e.s] || e.u;
  if (ETI[e.s]) o.so = ETI[e.s]; else if (e.so) o.so = e.so;
  return o;
});
const cab = '// Elementos del Entrenador de la tabla periódica. Generado por herramientas/generar-elementos.js\n' +
  '// desde los datos revisados de la Tabla de SimulaCiencia (mendeleev 1.4: IUPAC, CRC 2016). No editar a mano.\n' +
  '// s símbolo · n nombre · alt otros nombres admitidos · m masa atómica · est estado a 25 °C y 1 atm · u para qué se usa · so de dónde viene el símbolo\n';
fs.writeFileSync(__dirname + '/../js/elementos.js', cab + 'var ELEMENTOS = [\n' + out.map(o => '  ' + JSON.stringify(o)).join(',\n') + '\n];\n');
console.log('js/elementos.js con', out.length, 'elementos');
