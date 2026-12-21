// Prueba con alumnos simulados (escritorio y móvil). Uso: servir la carpeta en http://localhost:8766/ y
// node herramientas/alumnos.mjs   → tabla alumno / qué hace / qué pasa, y errores de consola.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL0 = process.env.URL || 'http://localhost:8766/';
const COMUN = process.env.COMUN || '/home/user/simulacion-comun/';
const b = await chromium.launch();
const filas = [];
async function pagina(movil, q = '') {
  const ctx = await b.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
  const p = await ctx.newPage();
  p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|TUNNEL/.test(m.text())) p.errores.push(m.text()); });
  await p.route('https://gc.zgo.at/**', r => r.abort());
  await p.route('https://simulaciencia.es/simulacion-comun/**', r => r.fulfill({ path: COMUN + r.request().url().split('/simulacion-comun/')[1] }));
  await p.goto(URL0 + q); await p.waitForTimeout(400);
  return p;
}
const estado = p => p.evaluate(() => ({ tipo: document.getElementById('p-tipo').textContent, enun: document.getElementById('enunciado').textContent, banda: document.getElementById('banda').className.replace('banda', '').trim(), btxt: document.getElementById('banda').textContent.slice(0, 120) }));
// La respuesta buena del ejercicio en curso, leída de la página
const buena = p => p.evaluate(() => {
  const t = document.getElementById('p-tipo').textContent, en = document.getElementById('enunciado').textContent, E = window.ELEMENTOS;
  const d = document.querySelector('#tabla .c.diana');
  const z = d ? +d.dataset.z : 0;
  if (t === 'SÍMBOLO') { const n = en.replace('Símbolo del', '').trim(); return E.find(e => e.n === n).s; }
  if (t === 'NOMBRE') { const s = en.match(/llama\s*(\S+)\s*\?/)[1]; return E.find(e => e.s === s).n; }
  if (t === '¿QUÉ ELEMENTO ES?') return E[z - 1].s;
  return null;
});
async function desborda(p) { return p.evaluate(() => { const r = document.getElementById('tabla').getBoundingClientRect(); return window.innerWidth > 760 && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1); }); }
function fila(alumno, hace, pasa, p) { filas.push([alumno, hace, pasa + (p && p.errores.length ? ' · ERRORES: ' + p.errores.join(' | ') : '')]); }

// 1. Lucía acierta todo hasta llenar los halógenos y los gases nobles
{ const p = await pagina(false, '?tipos=simbolo,nombre,cual&el=F,Cl,Br,I');
  let ok = 0, fest = '';
  for (let i = 0; i < 16; i++) { const r = await buena(p); await p.fill('#entrada', r); await p.keyboard.press('Enter'); const e = await estado(p); if (e.banda === 'ok') ok++; if (e.btxt.includes('completos')) fest = e.btxt.match(/¡[^!]*completos!/)[0]; await p.keyboard.press('Enter'); }
  const dom = await p.evaluate(() => document.querySelectorAll('#tabla .c.dom').length);
  fila('Lucía (acierta todo, solo halógenos)', '16 respuestas buenas con Intro', `${ok}/16 en verde; ${dom} casillas coloreadas; festejo: «${fest}»; ¿se sale la tabla?: ${await desborda(p)}`, p); }
// 2. Dani escribe sin tildes y en mayúsculas
{ const p = await pagina(false, '?tipos=nombre&el=P,N,O,Zn,Kr');
  const res = [];
  for (let i = 0; i < 6; i++) { const r = await buena(p); const t = r.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); await p.fill('#entrada', t); await p.keyboard.press('Enter'); const e = await estado(p); res.push(t + '→' + e.banda + (e.btxt.includes('tilde') ? '(enseña tilde)' : '')); await p.keyboard.press('Enter'); }
  fila('Dani (sin tildes, en mayúsculas)', 'FOSFORO, OXIGENO, KRIPTON…', res.join(', '), p); }
// 3. Marcos escribe los símbolos en minúscula o todo en mayúscula
{ const p = await pagina(false, '?tipos=simbolo&el=Co,Cu,Na,Cl');
  const res = [];
  for (let i = 0; i < 4; i++) { const r = await buena(p); const t = i % 2 ? r.toUpperCase() : r.toLowerCase(); await p.fill('#entrada', t); await p.keyboard.press('Enter'); const e = await estado(p); res.push(t + '→' + e.banda); await p.keyboard.press('Enter'); }
  fila('Marcos (mayúsculas mal)', 'co, CU, na, CL', res.join(', ') + ' (ámbar = no suma racha)', p); }
// 4. Sara escribe el nombre cuando se pide el símbolo, y viceversa
{ const p = await pagina(false, '?tipos=simbolo&el=K');
  await p.fill('#entrada', 'potasio'); await p.keyboard.press('Enter'); const e1 = await estado(p);
  await p.fill('#entrada', 'K'); await p.keyboard.press('Enter'); const e2 = await estado(p);
  fila('Sara (contesta otra cosa)', 'pide K, escribe «potasio» y luego «K»', `1.º: ${e1.banda} «${e1.btxt.trim()}»; 2.º: ${e2.banda}`, p); }
// 5. Iker aporrea Intro con la caja vacía
{ const p = await pagina(false, '?tipos=simbolo,nombre');
  for (let i = 0; i < 12; i++) await p.keyboard.press('Enter');
  const e = await estado(p);
  fila('Iker (Intro sin escribir, 12 veces)', 'no escribe nada', `sigue en el mismo ejercicio: ${e.banda} «${e.btxt.trim()}»`, p); }
// 6. Noa toca casillas al azar, también vacías y las de lantánidos
{ const p = await pagina(false, '?tipos=donde&el=todos');
  const res = [];
  for (let i = 0; i < 8; i++) { const z = 1 + Math.floor(Math.random() * 118); await p.click(`#tabla .c[data-z="${z}"]`); const e = await estado(p); res.push(e.banda); await p.waitForTimeout(80); await p.click('#btn-principal'); }
  const huecoDesborda = await p.evaluate(() => { const h = document.querySelector('.hueco'); return h.scrollHeight > h.clientHeight + 2; });
  fila('Noa (toca al azar, 118 elementos)', '8 toques en casillas cualesquiera', `resultados: ${res.join(', ')}; la explicación se corta: ${huecoDesborda}`, p); }
// 7. Hugo: locuras (cambia de modo sin parar, redimensiona, abre y cierra diálogos)
{ const p = await pagina(false);
  const modos = ['reto', 'clase', 'hoja', 'practicar', 'reto', 'practicar', 'clase', 'practicar'];
  for (const m of modos) { await p.click(`.pestanas button[data-m="${m}"]`); await p.waitForTimeout(60); }
  await p.setViewportSize({ width: 1024, height: 640 }); await p.waitForTimeout(200);
  const d1 = await desborda(p);
  await p.click('#btn-ajustes'); await p.keyboard.press('Escape'); await p.click('#el-cambiar'); await p.click('#el-cancelar'); await p.click('#btn-ayuda'); await p.click('#btn-ayuda');
  await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(200);
  fila('Hugo (cambia de modo 8 veces, ventana 1024×640 y 1920×1080, abre todo)', 'clics rápidos', `tabla dentro en 1024×640: ${!d1}; en 1920×1080: ${!(await desborda(p))}`, p); }
// 8. Paula hace un reto con fallos a propósito
{ const p = await pagina(false, '?tipos=simbolo,nombre&modo=reto');
  for (let i = 0; i < 10; i++) { const r = await buena(p); await p.fill('#entrada', i % 3 === 0 ? 'xx' : r); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); }
  const e = await estado(p);
  await p.click('#btn-principal'); const e2 = await estado(p);
  fila('Paula (reto con 4 fallos)', '10 respuestas, 1 de cada 3 mal', `final: «${e.enun}» ${e.btxt.trim().slice(0, 90)}…; «Otro reto» → ${e2.tipo} ${e2.enun.slice(0, 30)}`, p); }
// 9. La profe en Clase: equipos, reloj, destapar, siguiente
{ const p = await pagina(false, '?modo=clase');
  await p.click('#eq-mas'); await p.click('#eq-mas'); await p.click('#eq-mas'); await p.click('.equipo .mas'); await p.click('.equipo .mas'); await p.click('#c-reloj'); await p.waitForTimeout(1200);
  const seg = await p.textContent('#c-seg'); await p.click('#c-destapar'); const e = await estado(p); await p.click('#c-siguiente'); const e2 = await estado(p);
  const eq = await p.evaluate(() => [...document.querySelectorAll('.equipo .p')].map(x => x.textContent).join('-'));
  fila('Profe (Clase)', '6 equipos, +2 al 1.º, reloj, Destapar, Siguiente', `equipos ${eq}; reloj ${seg}; destapado: ${e.btxt.trim()}; siguiente: ${e2.banda || 'tapado'}; ¿se sale la tabla?: ${await desborda(p)}`, p); }
// 10. Profe en Hoja: código raro, menos y más ejercicios, sin modelos B
{ const p = await pagina(false, '?modo=hoja');
  await p.fill('#h-codigo', 'ab1!'); await p.fill('#h-codigo', 'zzzz'); await p.click('#h-mas'); await p.click('#h-mas'); await p.click('#h-ab');
  const n = await p.evaluate(() => [document.querySelectorAll('.a4').length, document.querySelectorAll('.tm-c.pide').length, document.getElementById('h-n').textContent, document.querySelector('.hoja-aviso') ? document.querySelector('.hoja-aviso').textContent : '']);
  fila('Profe (Hoja)', 'código «ab1!» y «zzzz», 36 ejercicios, sin modelo B', `páginas ${n[0]}, casillas numeradas ${n[1]}, ejercicios ${n[2]}; aviso: «${n[3]}»`, p); }
// 11. Profe elige elementos: ninguno, uno solo, columna entera
{ const p = await pagina(false);
  await p.click('#el-cambiar'); await p.click('.preset[data-p="ninguno"]'); const dis = await p.isDisabled('#el-aplicar');
  await p.click('#tp-el .et-g[data-g="17"]'); await p.click('#el-aplicar');
  const c = await p.textContent('#el-cuenta'); const en = await estado(p);
  fila('Profe (elige elementos)', 'Ninguno; luego toca el número 17', `con ninguno, «Aplicar» desactivado: ${dis}; queda: «${c}»; ejercicio: ${en.enun}`, p); }
// 12. Teclado: flechas e Intro en «¿Dónde está?»
{ const p = await pagina(false, '?tipos=donde');
  await p.keyboard.press('Tab'); await p.focus('#tabla .c[tabindex="0"]'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown');
  const foco = await p.evaluate(() => document.activeElement.dataset.z); await p.keyboard.press('Enter'); const e = await estado(p);
  fila('Ana (solo teclado)', 'flechas → ↓ ↓ e Intro', `foco en Z=${foco}; ${e.banda}: ${e.btxt.trim().slice(0, 80)}`, p); }
// 13-15. Móvil
{ const p = await pagina(true, '?tipos=donde');
  await p.tap('#tabla .c[data-z="3"]'); const e1 = await estado(p); await p.tap('#tabla .c[data-z="12"]'); const e1b = await estado(p); await p.tap('#tabla .c[data-z="12"]'); const e2 = await estado(p);
  fila('Leo (móvil, ¿dónde está?)', 'toca Li, cambia a Mg y vuelve a tocar Mg', `1.er toque: ${e1.banda || 'nada'} (no cuenta); cambio: «${e1b.btxt.trim().slice(0, 40)}»; 2.º toque: ${e2.banda}`, p); }
{ const p = await pagina(true, '?tipos=familia');
  await p.tap('.fam-b'); const e = await estado(p);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  fila('Irene (móvil, familias)', 'toca la primera familia', `${e.banda}: ${e.btxt.trim().slice(0, 70)}; ancho de página ${ancho}px (pantalla 390)`, p); }
{ const p = await pagina(true, '?tipos=simbolo,nombre,cual,quien&modo=reto');
  for (let i = 0; i < 10; i++) { const r = (await buena(p)) || 'Xx'; await p.fill('#entrada', r); await p.tap('#btn-principal'); await p.tap('#btn-principal'); }
  const e = await estado(p); const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  fila('Mario (móvil, reto)', '10 respuestas tocando el botón', `final: «${e.enun}»; ancho ${ancho}px`, p); }
await b.close();
console.log('| Alumno | Qué hace | Qué pasa |\n|---|---|---|\n' + filas.map(f => '| ' + f.join(' | ') + ' |').join('\n'));
