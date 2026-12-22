// Entrenador de la tabla periódica · la lengua: traducción de textos, nombres de los
// elementos en cada idioma y artículos. Va después de i18n.js y elementos.js y antes del resto.
// Sin i18n (pruebas con node) funciona en español.
(function (raiz) {
  'use strict';
  var E = raiz.ELEMENTOS, i18n = raiz.i18n, lang = i18n ? i18n.lang : 'es';
  function tr(s, v) {
    if (i18n) return i18n.t(s, v);
    return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s;
  }

  // ---------- Nombres de los 118 elementos ----------
  // alt: otros nombres admitidos (el corrector dice «también se llama…»)
  // so: origen del símbolo cuando no sale del nombre en ese idioma (nombre latino)
  var NOMBRES = {
    en: {
      n: 'hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton rubidium strontium yttrium zirconium niobium molybdenum technetium ruthenium rhodium palladium silver cadmium indium tin antimony tellurium iodine xenon caesium barium lanthanum cerium praseodymium neodymium promethium samarium europium gadolinium terbium dysprosium holmium erbium thulium ytterbium lutetium hafnium tantalum tungsten rhenium osmium iridium platinum gold mercury thallium lead bismuth polonium astatine radon francium radium actinium thorium protactinium uranium neptunium plutonium americium curium berkelium californium einsteinium fermium mendelevium nobelium lawrencium rutherfordium dubnium seaborgium bohrium hassium meitnerium darmstadtium roentgenium copernicium nihonium flerovium moscovium livermorium tennessine oganesson',
      alt: {Al: ['aluminum'], S: ['sulphur'], Cs: ['cesium'], W: ['wolfram']},
      so: {},
    },
    ca: {
      n: 'hidrogen heli liti beril·li bor carboni nitrogen oxigen fluor neó sodi magnesi alumini silici fòsfor sofre clor argó potassi calci escandi titani vanadi crom manganès ferro cobalt níquel coure zinc gal·li germani arsènic seleni brom criptó rubidi estronci itri zirconi niobi molibdè tecneci ruteni rodi pal·ladi plata cadmi indi estany antimoni tel·luri iode xenó cesi bari lantani ceri praseodimi neodimi prometi samari europi gadolini terbi disprosi holmi erbi tuli iterbi luteci hafni tàntal tungstè reni osmi iridi platí or mercuri tal·li plom bismut poloni àstat radó franci radi actini tori protoactini urani neptuni plutoni americi curi berkeli californi einsteini fermi mendelevi nobeli lawrenci rutherfordi dubni seaborgi bohri hassi meitneri darmstadti roentgeni copernici nihoni flerovi moscovi livermori tennes oganessó',
      alt: {W: ['wolframi']},
      so: {Rn: 'radon'},
    },
    va: {
      n: 'hidrogen heli liti beril·li bor carboni nitrogen oxigen fluor neó sodi magnesi alumini silici fòsfor sofre clor argó potassi calci escandi titani vanadi crom manganès ferro cobalt níquel coure zinc gal·li germani arsènic seleni brom criptó rubidi estronci itri zirconi niobi molibdè tecneci ruteni rodi pal·ladi plata cadmi indi estany antimoni tel·luri iode xenó cesi bari lantani ceri praseodimi neodimi prometi samari europi gadolini terbi disprosi holmi erbi tuli iterbi luteci hafni tàntal tungstè reni osmi iridi platí or mercuri tal·li plom bismut poloni àstat radó franci radi actini tori protoactini urani neptuni plutoni americi curi berkeli californi einsteini fermi mendelevi nobeli lawrenci rutherfordi dubni seaborgi bohri hassi meitneri darmstadti roentgeni copernici nihoni flerovi moscovi livermori tennes oganessó',
      alt: {W: ['wolframi']},
      so: {Rn: 'radon'},
    },
    eu: {
      n: 'hidrogenoa helioa litioa berilioa boroa karbonoa nitrogenoa oxigenoa fluorra neoia sodioa magnesioa aluminioa silizioa fosforoa sufrea kloroa argona potasioa kaltzioa eskandioa titanioa banadioa kromoa manganesoa burdina kobaltoa nikela kobrea zinka galioa germanioa artsenikoa selenioa bromoa kriptona rubidioa estrontzioa itrioa zirkonioa niobioa molibdenoa teknezioa rutenioa rodioa paladioa zilarra kadmioa indioa eztainua antimonioa telurioa iodoa xenona zesioa barioa lantanoa zerioa praseodimioa neodimioa prometioa samarioa europioa gadolinioa terbioa disprosioa holmioa erbioa tulioa iterbioa lutezioa hafnioa tantaloa wolframioa renioa osmioa iridioa platinoa urrea merkurioa talioa beruna bismutoa polonioa astatoa radona frantzioa radioa aktinioa torioa protaktinioa uranioa neptunioa plutonioa amerizioa kurioa berkelioa kalifornioa einsteinioa fermioa mendelevioa nobelioa lawrentzioa rutherfordioa dubnioa seaborgioa bohrioa hassioa meitnerioa darmstadtioa roentgenioa kopernizioa nihonioa flerovioa moskovioa livermorioa tenesoa oganesoia',
      alt: {W: ['tungstenoa'], V: ['vanadioa']},
      so: {C: 'carbonium', Cl: 'chlorum', Ca: 'calcium', V: 'vanadium', Cr: 'chromium', Co: 'cobaltum', Tc: 'technetium', Cd: 'cadmium', Cs: 'caesium', Ce: 'cerium', Ac: 'actinium', Cf: 'californium', Cn: 'copernicium', Mc: 'moscovium'},
    },
    gl: {
      n: 'hidróxeno helio litio berilio boro carbono nitróxeno osíxeno flúor neon sodio magnesio aluminio silicio fósforo xofre cloro argon potasio calcio escandio titanio vanadio cromo manganeso ferro cobalto níquel cobre cinc galio xermanio arsénico selenio bromo crípton rubidio estroncio itrio circonio niobio molibdeno tecnecio rutenio rodio paladio prata cadmio indio estaño antimonio telurio iodo xenon cesio bario lantano cerio praseodimio neodimio prometio samario europio gadolinio terbio disprosio holmio erbio tulio iterbio lutecio hafnio tántalo wolframio renio osmio iridio platino ouro mercurio talio chumbo bismuto polonio ástato radon francio radio actinio torio protactinio uranio neptunio plutonio americio curio berkelio californio einsteinio fermio mendelevio nobelio laurencio rutherfordio dubnio seaborgio bohrio hasio meitnerio darmstadtio roentxenio copernicio nihonio flerovio moscovio livermorio teneso oganesón',
      alt: {Zn: ['zinc'], W: ['tungsteno'], Lr: ['lawrencio'], Hs: ['hassio']},
      so: {Ge: 'germanium', Rg: 'roentgenium'},
    },
    pt: {
      n: 'hidrogênio hélio lítio berílio boro carbono nitrogênio oxigênio flúor neônio sódio magnésio alumínio silício fósforo enxofre cloro argônio potássio cálcio escândio titânio vanádio cromo manganês ferro cobalto níquel cobre zinco gálio germânio arsênio selênio bromo criptônio rubídio estrôncio ítrio zircônio nióbio molibdênio tecnécio rutênio ródio paládio prata cádmio índio estanho antimônio telúrio iodo xenônio césio bário lantânio cério praseodímio neodímio promécio samário európio gadolínio térbio disprósio hólmio érbio túlio itérbio lutécio háfnio tântalo tungstênio rênio ósmio irídio platina ouro mercúrio tálio chumbo bismuto polônio astato radônio frâncio rádio actínio tório protactínio urânio netúnio plutônio amerício cúrio berquélio califórnio einstênio férmio mendelévio nobélio laurêncio rutherfórdio dúbnio seabórgio bóhrio hássio meitnério darmstádio roentgênio copernício nihônio fleróvio moscóvio livermório tenesso oganessônio',
      alt: {N: ['azoto'], W: ['wolfrâmio','volfrâmio'], Cr: ['crómio'], Ne: ['neon'], Ar: ['argon'], Kr: ['cripton'], Xe: ['xenon'], Rn: ['radon']},
      so: {Np: 'neptunium', Bk: 'berkelium'},
    },
  };
  var N = NOMBRES[lang];
  if (N) {
    var lista = N.n.split(' ');
    E.forEach(function (e, i) {
      e.n = lista[i];
      delete e.alt;
      if (N.alt[e.s]) e.alt = N.alt[e.s];
      // En euskera los nombres se enseñan con artículo (hidrogenoa); sin él (hidrogeno) también valen
      if (lang === 'eu') e.eq = [e.n.replace(/rra$/, 'r').replace(/a$/, '')];
      e.u = tr(e.u);
      if (N.so[e.s]) e.so = tr('{x}, su nombre en latín', { x: N.so[e.s] });
      else if (e.so) e.so = tr(e.so);
    });
  }

  // ---------- Artículos ----------
  // Femeninos: la plata (es, ca, va, gl, pt) y, en portugués, también a platina.
  var FEM = lang === 'pt' ? { 47: 1, 78: 1 } : { 47: 1 };
  var ART = { es: ['el ', 'la '], ca: ['el ', 'la '], va: ['el ', 'la '], gl: ['o ', 'a '], pt: ['o ', 'a '] }[lang] || ['', ''];
  var DE = { es: ['del', 'de la'], ca: ['del', 'de la'], va: ['del', 'de la'], gl: ['do', 'da'], pt: ['do', 'da'] }[lang] || ['', ''];
  function nom(Z) { return E[Z - 1].n; }
  // Catalán y valenciano: l’hidrogen, l’or; pero «el iode», donde la i es consonante
  function apostrofo(n) { return (lang === 'ca' || lang === 'va') && /^h?[aeiouàèéíòóú]/.test(n) && !/^i[aeiou]/.test(n); }
  function art(Z, n) { return apostrofo(n || nom(Z)) ? 'l’' : ART[FEM[Z] ? 1 : 0]; }
  function el(Z) { return art(Z) + nom(Z); }
  function El(Z) { var a = el(Z); return a[0].toUpperCase() + a.slice(1); }
  function elB(Z, n) { n = n || nom(Z); return art(Z, n) + '<b>' + n + '</b>'; }
  function deArt(Z) { var ap = apostrofo(nom(Z)); return { de: ap ? 'de l’' : DE[FEM[Z] ? 1 : 0], esp: ap ? '' : ' ', n: nom(Z) }; }
  function del(Z) { var d = deArt(Z); return d.de + d.esp + d.n; }

  raiz.tr = tr;
  raiz.LENGUA = { lang: lang, art: art, el: el, El: El, elB: elB, del: del, deArt: deArt };
})(typeof window !== 'undefined' ? window : globalThis);
