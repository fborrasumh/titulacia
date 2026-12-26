/* ══ TitulacIA · Trabajo de titulación: de los datos a la defensa ══ */
const STEPS = [N_('Inicio'), N_('Proyecto'), N_('Datos'), N_('Resultados'), N_('Discusión'), N_('Referencias'), N_('Entrega')];
const NAV = [[N_('Empezar'), N_('Prueba con el ejemplo: no necesita clave.')], [N_('Siguiente: datos'), N_('Todo se guarda solo en este navegador.')], [N_('Siguiente: resultados'), N_('Los datos no salen de tu ordenador.')], [N_('Siguiente: discusión'), N_('Un resultado por objetivo, aunque no sea significativo.')], [N_('Siguiente: referencias'), N_('Cada conclusión responde a un objetivo.')], [N_('Siguiente: entrega'), N_('Cada cita con su referencia, y al revés.')], [N_('Volver al inicio'), N_('Descarga el Word y la copia JSON.')]];
const RENDER = {0: pintaInicio, 1: pProyecto, 2: pDatos, 3: pResultados, 4: pDiscusion, 5: pRefs, 6: pEntrega};
const EJ_PASO = 3;
const GLOS = [
  [N_('¿Qué hace?'), N_('Te acompaña en el Trabajo de Titulación: revisa y analiza tus datos, une cada objetivo con su resultado, su discusión y su conclusión, comprueba las citas y prepara la defensa. Tú escribes; la app ordena, calcula y exporta.')],
  [N_('Qué comprueba el código'), N_('Datos ausentes, repetidos o fuera de rango; columnas que identifican a personas; pruebas estadísticas; objetivos sin resultado o sin conclusión; lenguaje causal en diseños que no lo permiten; citas y referencias; coincidencias literales con tus fuentes.')],
  [N_('Qué hace la IA'), N_('Solo si se lo pides: comenta un apartado con citas literales de tu texto y te hace preguntas. No recibe tu tabla de datos y no calcula nada. El código retira los comentarios con nota.')],
  [N_('Estadística'), N_('Welch y Mann-Whitney, ANOVA y Kruskal-Wallis, ji-cuadrado y Fisher, Pearson y Spearman, t pareada y Wilcoxon, y alfa de Cronbach. Las p de Mann-Whitney y Wilcoxon usan la aproximación normal: con menos de unos 10 casos por grupo, confirma el resultado en otro programa. No hace regresión ni modelos con varias variables.')],
  [N_('Límites'), N_('La comparación de textos solo busca coincidencias literales con las fuentes que tú pegas: no sustituye al informe de similitud de la universidad. Un ✓ no significa que el apartado sea bueno. La calificación es de tu docente.')],
  [N_('Privacidad'), N_('Tu trabajo, tus datos y tu clave se guardan en este navegador. Al pedir comentarios, el texto del apartado sale hacia tu proveedor de IA con correos, cédulas, teléfonos y tu nombre enmascarados; antes ves el texto. Usa datos anonimizados.')],
  [N_('Tu clave de IA'), N_('Funciona con OpenAI, Google Gemini o Anthropic Claude. La clave se guarda solo en este navegador.')]
];
const nuevo = () => ({d: {}, refs: [], cats: [], an: [], fue: [], dat: null, alfa: [], rev: {}, rub: {}, ent: {}, esEjemplo: false});
const NUEVO = {refs: {apa: '', doi: ''}, cats: {n: '', o: '', part: '', def: '', verb: ''}, fue: {n: '', txt: ''}};
let S = nuevo();
/* abre un trabajo propio o el anteproyecto exportado por AnteproyectIA */
function lee(j) {
  const e = j?.estado; if (!e?.d) return null;
  if (j.formato === APP + '/1') { const x = e.dat; if (x && !(Array.isArray(x.cols) && Array.isArray(x.filas) && x.filas.every(Array.isArray))) e.dat = null; return e; }
  if (j.formato !== 'anteproyectia/1') return null; const d = e.d, u = (...k) => k.map(q => d[q]).filter(v => typeof v === 'string' && v.trim()).join('\n\n'), c = {};
  ['titulo', 'autor', 'preg', 'objG', 'objE', 'antec', 't1n', 't1', 't2n', 't2', 'marco', 'enf', 'dis'].forEach(k => { if (d[k]) c[k] = d[k]; });
  return {d: {...c, intro: u('contexto', 'problema', 'evid', 'vacio', 'justA', 'justS'), metod: u('disJ', 'pobl', 'mues', 'crite', 'tec', 'ana', 'etica', 'lim')}, refs: (Array.isArray(e.refs) ? e.refs : []).map(r => ({apa: r.apa || '', doi: r.doi || '', ...(r.ver ? {ver: r.ver} : {})}))};
}
const ENF = [['cuan', N_('Cuantitativo')], ['cual', N_('Cualitativo')], ['mix', N_('Mixto')]];
const DIS = [['desc', N_('Descriptivo transversal')], ['corr', N_('Correlacional o analítico transversal')], ['coh', N_('Cohorte o casos y controles')], ['cuasi', N_('Cuasiexperimental (antes y después o con grupo de comparación)')], ['exp', N_('Experimental aleatorizado')], ['feno', N_('Fenomenológico')], ['etno', N_('Etnográfico')], ['tf', N_('Teoría fundamentada')], ['caso', N_('Estudio de caso')], ['ia', N_('Investigación-acción')]];
const nomDe = (L, v) => { const x = L.find(y => y[0] === v); return x ? t(x[1]) : ''; };
const TAN = [['desc', N_('Describir una variable')], ['grup', N_('Comparar un valor numérico entre grupos')], ['asoc', N_('Asociar dos variables categóricas')], ['corr', N_('Correlacionar dos valores numéricos')], ['par', N_('Comparar antes y después (mismas personas)')]];
const ERR = {vars: N_('Elige las columnas del análisis.'), igual: N_('Elige dos columnas distintas.'), pocos: N_('No hay casos suficientes en cada grupo, o hay demasiados grupos.'), grupos: N_('Hacen falta al menos dos grupos con datos.'), numcat: N_('La primera columna debe ser numérica y la segunda, de categorías.'), catcat: N_('Las dos columnas deben ser de categorías.'), numnum: N_('Las dos columnas deben ser numéricas.'), const: N_('Los valores no varían: no se puede contrastar.')};
const fn = (x, d = 2) => Number.isFinite(x) ? x.toLocaleString(locale(), {minimumFractionDigits: d, maximumFractionDigits: d}) : '—';
const fp = p => !Number.isFinite(p) ? 'p = —' : p < .001 ? 'p < ' + fn(.001, 3) : 'p = ' + fn(p, 3);
const ic = a => `[${fn(a[0])}; ${fn(a[1])}]`;
const anDe = i => S.an.filter(a => +a.o === i);
const porObj = (pre, tit) => () => objetivos().map((o, i) => lleno(pre + i) ? `${i + 1}. ${o}\n${tit ? t(tit) + ': ' : ''}${G(pre + i)}` : '').filter(Boolean).join('\n\n');
const SECS = {
  intro: {n: 'Introducción y marco teórico', crit: ['RdA 1 · C1'], campos: [['intro', N_('Introducción')], ['preg', N_('Pregunta de investigación')], ['objG', N_('Objetivo general')], ['objE', N_('Objetivos específicos')], ['antec', N_('Antecedentes')], ['t1', N_('Primer teorizante')], ['t2', N_('Segundo teorizante')], ['marco', N_('Marco conceptual')]]},
  metod: {n: 'Metodología y recolección de datos', crit: ['RdA 1 · C3'], campos: [['objG', N_('Objetivo general')], ['objE', N_('Objetivos específicos')], ['metod', N_('Metodología')], ['cambios', N_('Cambios respecto al anteproyecto')], ['recog', N_('Recolección de datos')], ['valid', N_('Validación del instrumento')]]},
  resul: {n: 'Resultados', crit: ['RdA 1 · C2'], campos: [['objE', N_('Objetivos específicos')], [() => objetivos().map((_, i) => anDe(i).map(frase).filter(Boolean).join('\n')).filter(Boolean).join('\n'), N_('Resultados calculados')], [porObj('h', ''), N_('Resultados')]]},
  discu: {n: 'Discusión y conclusiones', crit: ['RdA 1 · C1', 'RdA 1 · C2'], campos: [['objE', N_('Objetivos específicos')], [porObj('h', ''), N_('Resultados')], [porObj('dc', ''), N_('Contraste con otros estudios')], [porObj('de', ''), N_('Explicación e implicaciones')], ['limt', N_('Limitaciones')], [porObj('co', ''), N_('Conclusiones')], [porObj('rc', ''), N_('Recomendaciones')]]}
};
const cada = pre => () => { const E = objetivos(); return E.length > 0 && E.every((_, i) => lleno(pre + i)); }, hayRes = () => S.an.length > 0 || S.cats.some(c => c.n);
const RT = ['antec', 't1n', 't1', 't2n', 't2'];
/* qué apartados necesita cada una de las nueve actividades del sílabo */
const REQ = [['intro', 'preg', 'objG', 'objE'], RT, [...RT, 'marco'], ['enf', 'dis', 'metod'], ['recog', 'valid', () => !!S.dat || S.cats.some(c => c.n)], [hayRes, 'h0'], [hayRes, cada('h')], [cada('dc'), cada('de'), 'limt', cada('co'), cada('rc')], [() => S.refs.some(r => r.apa), () => S.fue.some(f => f.txt), 'rev1']];

/* ── 1 · Proyecto ── */
function pProyecto() {
  $('s1').innerHTML = card(t('¿Vienes de AnteproyectIA?'), `<p class="help">${esc(t('Abre la copia JSON de tu anteproyecto y se rellenarán la introducción, el marco, la metodología y las referencias.'))}</p><label class="btn btn-ghost tt-file">${esc(t('Abrir mi anteproyecto (JSON)'))}<input type="file" accept=".json" id="fAnte"></label>`)
    + card(t('Introducción'), `<div class="grid2">${fld('titulo', t('Título'))}${fld('autor', t('Tu nombre (para la portada del Word)'), t('Se enmascara antes de enviar nada a la IA.'))}</div>${fld('intro', t('Introducción'), t('Problema, evidencia, vacío y justificación.'), {r: 8})}${fld('preg', t('Pregunta de investigación'), '', {r: 2})}${fld('objG', t('Objetivo general'), '', {r: 2})}${fld('objE', t('Objetivos específicos'), t('Uno por línea. Todo lo demás se organiza por objetivo: si cambias su orden, revisa resultados y conclusiones.'), {r: 4})}`)
    + card(t('Marco teórico'), fld('antec', t('Antecedentes'), '', {r: 6}) + `<div class="grid2"><div>${fld('t1n', t('Nombre del primer teorizante'))}${fld('t1', t('Qué conceptos usas y cómo se aplican a tu problema'), '', {r: 5})}</div><div>${fld('t2n', t('Nombre del segundo teorizante'))}${fld('t2', t('Qué conceptos usas y cómo se aplican a tu problema'), '', {r: 5})}</div></div>${fld('marco', t('Marco conceptual'), '', {r: 6})}`)
    + card(t('Metodología'), `<div class="grid2">${fld('enf', t('Enfoque'), '', {sel: ENF})}${fld('dis', t('Diseño'), '', {sel: DIS})}</div>${fld('metod', t('Metodología'), t('En pasado: lo que hiciste, no lo que ibas a hacer.'), {r: 8})}${fld('cambios', t('Cambios respecto al anteproyecto'), t('Qué cambió y por qué: muestra, instrumento, análisis. Si no hubo cambios, dilo.'), {r: 3})}`) + cajaChk(1) + cajaRev('intro');
  $('fAnte').onchange = e => { if (e.target.files[0]) abre(e.target.files[0]); e.target.value = ''; }; refresca(); pintaRev('intro');
}
function chk1() {
  const L = [], p = 1; if (!lleno('intro')) L.push(chk('no', N_('Falta la introducción.'), [], p)); if (!lleno('preg')) L.push(chk('no', N_('Falta la pregunta de investigación.'), [], p));
  L.push(...chkObjetivos(p)); if (!RT.every(lleno) || !lleno('marco')) L.push(chk('no', N_('Completa antecedentes, dos teorizantes y marco conceptual.'), [], p));
  if (!lleno('enf') || !lleno('dis')) L.push(chk('no', N_('Elige enfoque y diseño.'), [], p)); if (!lleno('metod')) L.push(chk('no', N_('Falta la metodología.'), [], p));
  else if (/\b(se (realizara|aplicara|utilizara|recogera|analizara|seleccionara)n?|will be|sera realizad[oa]|serao)\b/.test(norm(G('metod')))) L.push(chk('av', N_('La metodología sigue en futuro: el estudio ya está hecho.'), [], p));
  if (!lleno('cambios')) L.push(chk('av', N_('Anota los cambios respecto al anteproyecto, o que no los hubo.'), [], p)); return L;
}
/* ── 2 · Datos ── */
function pDatos() {
  const D = S.dat;
  $('s2').innerHTML = card(t('Recolección y validación'), fld('recog', t('Recolección de datos'), t('Fechas, lugar, quién recogió, cuántas personas invitaste y cuántas participaron.'), {r: 3}) + fld('valid', t('Validación del instrumento'), t('Quién lo validó, en qué población y con qué resultado; o tu juicio de expertos y prueba piloto.'), {r: 3}))
    + card(t('Tabla de datos'), `<div class="aviso">${esc(t('Usa datos anonimizados: sin nombres, cédulas, historias clínicas ni teléfonos. La tabla se queda en este navegador y nunca se envía a la IA.'))}</div><p class="help">${esc(t('Una fila por persona y una columna por variable, con los nombres en la primera fila. En Excel: selecciona, copia y pega aquí, o guarda como CSV.'))}</p><div class="field"><label for="pega">${esc(t('Pega la tabla'))}</label><textarea id="pega" rows="4"></textarea></div><div class="tt-btns"><button type="button" class="btn btn-primary" data-acc="carga">${esc(t('Cargar lo pegado'))}</button><label class="btn btn-ghost tt-file">${esc(t('Abrir un CSV'))}<input type="file" accept=".csv,.txt,.tsv" id="fCsv"></label>${D ? `<button type="button" class="btn btn-ghost" data-acc="borraDat">${esc(t('Quitar la tabla'))}</button>` : ''}</div>${D ? '<div id="tabla"></div>' : `<p class="empty">${esc(t('Si tu estudio es solo cualitativo, no necesitas tabla: pasa a «Resultados» y usa las categorías.'))}</p>`}`)
    + (D ? card(t('Fiabilidad de una escala (alfa de Cronbach)'), `<p class="help">${esc(t('Marca los ítems de una misma escala. Los ítems inversos deben estar ya recodificados.'))}</p><div class="tt-its">${D.cols.filter(c => c.tipo === 'num').map(c => `<label class="fa-chk"><input type="checkbox" data-alfa="${esc(c.n)}"${S.alfa.includes(c.n) ? ' checked' : ''}> ${esc(c.n)}</label>`).join('')}</div><div id="alfa" aria-live="polite"></div>`) : '') + cajaChk(2) + cajaRev('metod');
  $('fCsv').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) { const b = await f.arrayBuffer(); let x = new TextDecoder('utf-8').decode(b); if (x.includes('\ufffd')) x = new TextDecoder('windows-1252').decode(b); cargaDat(x); } };
  pintaTabla(); refresca(); pintaRev('metod');
}
function cargaDat(txt) { const d = leeCsv(txt); if (!d) return toast(t('No parece una tabla: hacen falta al menos dos columnas y dos filas.'), 6000); if (S.dat && !confirm(t('Se sustituirá la tabla actual. ¿Continuar?'))) return; S.dat = d; S.alfa = []; tocado(); pDatos(); toast(t('{0} filas y {1} columnas', d.filas.length, d.cols.length)); }
function pintaTabla() {
  const D = S.dat; if (!D || !$('tabla')) return; const Q = calidad(D);
  const lim = (c, i, k, et) => `<td>${c.tipo === 'num' ? `<input class="tt-mini" type="text" inputmode="decimal" data-col="${i}" data-c="${k}" value="${esc(c[k])}" aria-label="${esc(et)}">` : '—'}</td>`;
  $('tabla').innerHTML = `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t('Columnas de la tabla'))}"><table><thead><tr>${[t('Columna'), t('Tipo'), t('Ausentes'), t('Mínimo válido'), t('Máximo válido'), t('Estado')].map(x => `<th scope="col">${esc(x)}</th>`).join('')}<th scope="col"><span class="tt-oc">${esc(t('Quitar'))}</span></th></tr></thead><tbody>${D.cols.map((c, i) => { const q = Q[i], m = [q.ident && t('puede identificar a personas'), q.noNum && t('valores no numéricos: {0}', q.noNum), q.fuera && t('fuera de rango: {0}', q.fuera)].filter(Boolean); return `<tr><td><b>${esc(c.n)}</b></td><td><select data-col="${i}" data-c="tipo" aria-label="${esc(t('Tipo de {0}', c.n))}"><option value="num"${c.tipo === 'num' ? ' selected' : ''}>${esc(t('Numérica'))}</option><option value="cat"${c.tipo === 'cat' ? ' selected' : ''}>${esc(t('Categorías'))}</option></select></td><td>${q.falt} (${q.pct} %)</td>${lim(c, i, 'min', t('Mínimo válido de {0}', c.n))}${lim(c, i, 'max', t('Máximo válido de {0}', c.n))}<td>${m.length ? '⚠ ' + esc(m.join('; ')) : '✓'}</td><td><button type="button" class="btn btn-ghost btn-sm" data-qcol="${i}" aria-label="${esc(t('Quitar la columna {0}', c.n))}">✕</button></td></tr>`; }).join('')}</tbody></table></div>`;
}
$('app').addEventListener('change', e => { const d = e.target.dataset; if (d.col !== undefined) { S.dat.cols[+d.col][d.c] = e.target.value; tocado(); if (d.c === 'tipo') pDatos(); else setTimeout(pintaTabla, 0); } if (d.alfa !== undefined) { S.alfa = $$('[data-alfa]').filter(x => x.checked).map(x => x.dataset.alfa); tocado(); } });
$('app').addEventListener('click', e => { const b = e.target.closest('[data-qcol],[data-qan]'); if (!b) return; if (b.dataset.qan) { S.an = S.an.filter(a => a.id !== b.dataset.qan); tocado(); return pResultados(); } const i = +b.dataset.qcol, n = S.dat.cols[i].n; if (S.dat.cols.length < 2) return; S.dat.cols.splice(i, 1); S.dat.filas.forEach(f => f.splice(i, 1)); S.alfa = S.alfa.filter(x => x !== n); S.an = S.an.filter(a => a.x !== n && a.y !== n); tocado(); pDatos(); });
function alfaRes() { if (!S.dat || S.alfa.length < 2) return null; const C = S.alfa.map(n => colV(S.dat, n).map(aNum)), F = S.dat.filas.map((_, i) => C.map(c => c[i])).filter(f => f.every(x => !isNaN(x))); return F.length < 3 ? null : cronbach(F); }
function chk2() {
  const L = [], p = 2, D = S.dat; if (!lleno('recog')) L.push(chk('no', N_('Falta explicar la recolección de datos.'), [], p)); if (!lleno('valid')) L.push(chk('no', N_('Falta la validación del instrumento.'), [], p));
  if (!D) { L.push(G('enf') === 'cual' ? chk('ok', N_('Estudio cualitativo: no hace falta tabla de datos.'), [], p) : chk('no', N_('Falta la tabla de datos.'), [], p)); return L; }
  const Q = calidad(D), id = Q.filter(q => q.ident), falt = Q.filter(q => q.pct > 10), du = filasDup(D);
  L.push(id.length ? chk('no', N_('Columnas que pueden identificar a personas: {0}. Quítalas.'), [id.map(q => q.n).join(', ')], p) : chk('ok', N_('Ninguna columna parece identificar a personas. Compruébalo tú también.'), [], p));
  if (falt.length) L.push(chk('av', N_('Más del 10 % de datos ausentes en: {0}. Explica por qué y cómo los tratas.'), [falt.map(q => q.n).join(', ')], p)); if (du) L.push(chk('av', N_('Filas idénticas a otra: {0}. ¿Son duplicados?'), [du], p));
  Q.filter(q => q.fuera).forEach(q => L.push(chk('no', N_('«{0}»: valores fuera del rango válido: {1}.'), [q.n, q.fuera], p))); Q.filter(q => q.noNum).forEach(q => L.push(chk('av', N_('«{0}»: valores no numéricos que quedan fuera del análisis: {1}.'), [q.n, q.noNum], p)));
  if (D.malas) L.push(chk('av', N_('Filas con más o menos columnas que la cabecera: {0}.'), [D.malas], p)); if (D.cortadas) L.push(chk('no', N_('La tabla supera las 5000 filas: {0} no se han cargado.'), [D.cortadas], p));
  if (D.filas.length < 30) L.push(chk('av', N_('Solo hay {0} filas: interpreta las pruebas con prudencia.'), [D.filas.length], p)); return L;
}
/* ── 3 · Resultados ── */
const tab = (cab, F) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t('Tabla de resultados'))}"><table class="tt-num"><thead><tr>${cab.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${F.map(f => `<tr>${f.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cabD = () => ['n', t('Media'), t('DE'), t('Mediana'), t('RIC'), t('Mín.–máx.')], filD = d => [d.n, fn(d.m), fn(d.de), fn(d.med), `${fn(d.q1)}–${fn(d.q3)}`, `${fn(d.min)}–${fn(d.max)}`];
/* tabla de un resultado: [cabecera, filas] (sirve para la pantalla y para el Word) */
function tablaDe(a, r) {
  if (r.k === 'num') return [[t('Variable'), ...cabD()], [[a.x, ...filD(r)]]]; if (r.k === 'frec') return [[a.x, 'n', '%'], r.f.map(([k, n]) => [k, n, fn(100 * n / r.n, 1)])];
  if (r.k === 'grup') return [[a.y, ...cabD()], r.g.map(g => [g.k, ...filD(g)])]; if (r.k === 'asoc') return [[`${a.x} \\ ${a.y}`, ...r.B, t('Total')], r.A.map((k, i) => { const s = suma(r.O[i]); return [k, ...r.O[i].map(o => `${o} (${fn(100 * o / s, 1)} %)`), s]; })];
  if (r.k === 'corr') return [[t('Coeficiente'), t('Valor'), t('IC 95 %'), 'p'], [['Pearson (r)', fn(r.r.r), ic(r.r.ic), fp(r.r.p).replace(/^p = /, '')], ['Spearman (ρ)', fn(r.s.r), '—', fp(r.s.p).replace(/^p = /, '')]]]; return [[t('Variable'), ...cabD()], [[a.x, ...filD(r.a)], [a.y, ...filD(r.b)]]];
}
function frase(a) {
  if (!S.dat) return ''; const r = analiza(S.dat, a); if (r.err) return ''; const g = r.g || [];
  if (r.k === 'num') return t('{0}: media {1} (DE {2}), mediana {3}; n = {4}.', a.x, fn(r.m), fn(r.de), fn(r.med), r.n); if (r.k === 'frec') return t('{0}: la categoría más frecuente es «{1}» ({2} de {3}; {4} %).', a.x, r.f[0][0], r.f[0][1], r.n, fn(100 * r.f[0][1] / r.n, 1));
  if (r.w && r.u) return t('{0} según {1}: diferencia de medias ({2} − {3}) = {4}, IC 95 % {5}; Welch t({6}) = {7}, {8}; d de Cohen = {9}. Mann-Whitney U = {10}, {11}.', a.x, a.y, g[0].k, g[1].k, fn(r.w.dif), ic(r.w.ic), fn(r.w.gl, 1), fn(r.w.t), fp(r.w.p), fn(r.w.d), fn(r.u.U, 1), fp(r.u.p));
  if (r.k === 'grup') return t('{0} según {1}: ANOVA F({2}, {3}) = {4}, {5}; η² = {6}. Kruskal-Wallis H({7}) = {8}, {9}.', a.x, a.y, r.a.a, r.a.b, fn(r.a.F), fp(r.a.p), fn(r.a.eta), r.h.gl, fn(r.h.H), fp(r.h.p));
  if (r.k === 'asoc') return t('{0} y {1}: χ²({2}) = {3}, {4}; V de Cramér = {5}; n = {6}.', a.x, a.y, r.c.gl, fn(r.c.x), fp(r.c.p), fn(r.c.v), r.n) + (r.f !== null ? ' ' + t('Fisher: {0}.', fp(r.f)) : '');
  if (r.k === 'corr') return t('{0} y {1}: r de Pearson = {2}, IC 95 % {3}, {4}; ρ de Spearman = {5}, {6}; n = {7}.', a.x, a.y, fn(r.r.r), ic(r.r.ic), fp(r.r.p), fn(r.s.r), fp(r.s.p), r.n);
  return t('De {0} a {1}: cambio medio = {2}, IC 95 % {3}; t({4}) = {5}, {6}; d = {7}. Wilcoxon W = {8}, {9}; n = {10}.', a.x, a.y, fn(r.t.dif), ic(r.t.ic), r.t.gl, fn(r.t.t), fp(r.t.p), fn(r.t.d), fn(r.w.W, 1), fp(r.w.p), r.n);
}
function avisosAn(r) {
  const A = []; if (r.perd) A.push(t('Casos que quedan fuera por datos ausentes: {0}.', r.perd)); if (r.k === 'asoc' && r.c.baj) A.push(t('{0} de {1} casillas con frecuencia esperada menor que 5: {2}', r.c.baj, r.c.cel, r.f !== null ? t('usa Fisher.') : t('agrupa categorías o no uses ji-cuadrado.')));
  if (r.k === 'grup') { if (r.g.some(g => g.n < 10)) A.push(t('Hay grupos con menos de 10 casos.')); if (r.g.some(g => Math.abs(g.as) > 1)) A.push(t('Distribución asimétrica en algún grupo: mira también la prueba no paramétrica.')); } return A; }
function htmlAn(a) {
  const r = S.dat ? analiza(S.dat, a) : {err: 'vars'}, q = `<button type="button" class="btn btn-ghost btn-sm" data-qan="${esc(a.id)}">${esc(t('Quitar'))}</button>`; if (r.err) return `<div class="tt-res"><p>⚠ ${esc(t(ERR[r.err]))}</p>${q}</div>`;
  return `<div class="tt-res">${tab(...tablaDe(a, r))}<p class="tt-frase" id="fr_${esc(a.id)}">${esc(frase(a))}</p>${avisosAn(r).map(x => `<p class="help">⚠ ${esc(x)}</p>`).join('')}<button type="button" class="btn btn-ghost btn-sm" data-copia="fr_${esc(a.id)}">${esc(t('Copiar'))}</button> ${q}</div>`; }
function pResultados() {
  const E = objetivos(), raw = `<option value="">${esc(t('Elige…'))}</option>` + (S.dat ? S.dat.cols : []).map(c => `<option value="${esc(c.n)}">${esc(c.n)}</option>`).join('');
  $('s3').innerHTML = !E.length ? card(t('Resultados'), `<p class="empty">${esc(t('Escribe primero los objetivos específicos en el paso «Proyecto».'))}</p>`) : (S.dat ? card(t('Añadir un análisis'), `<p class="help">${esc(t('Elige el análisis por tu objetivo y tu plan, antes de mirar la p. Se muestran la prueba paramétrica y la no paramétrica: informa la que tenías prevista.'))}</p><div class="tt-cols"><div class="field"><label for="aO">${esc(t('Objetivo'))}</label><select id="aO">${E.map((o, i) => `<option value="${i}">${i + 1}. ${esc(o.slice(0, 70))}</option>`).join('')}</select></div><div class="field"><label for="aT">${esc(t('Qué quieres hacer'))}</label><select id="aT">${TAN.map(x => `<option value="${x[0]}">${esc(t(x[1]))}</option>`).join('')}</select></div><div class="field"><label for="aX">${esc(t('Primera columna'))}</label><select id="aX">${raw}</select></div><div class="field" id="aYb" hidden><label for="aY">${esc(t('Segunda columna'))}</label><select id="aY">${raw}</select></div></div><button type="button" class="btn btn-primary" data-acc="mas">${esc(t('Calcular'))}</button><p class="help" id="aE" role="status"></p>`) : '')
    + E.map((o, i) => card(t('Objetivo {0}', i + 1), `<p>${esc(o)}</p>${anDe(i).map(htmlAn).join('')}${fld('h' + i, t('Resultado, con tus palabras'), t('Qué responde al objetivo, sin interpretar todavía. Si no hay diferencias, también es un resultado.'), {r: 4})}`)).join('')
    + `<details class="card tt-cual"${['cual', 'mix'].includes(G('enf')) || S.cats.length ? ' open' : ''}><summary><b>${esc(t('Resultados cualitativos: categorías'))}</b></summary><p class="help">${esc(t('Una ficha por categoría, con un fragmento textual y el código del participante (nunca su nombre).'))}</p>${listaEd('cats', [['n', t('Categoría')], ['o', t('Objetivo'), E.map((_, i) => [String(i), String(i + 1)])], ['part', t('Código del participante')], ['def', t('Definición'), null, 2], ['verb', t('Fragmento textual'), null, 2]], t('Añadir categoría'))}</details>` + cajaChk(3) + cajaRev('resul');
  if ($('aT')) $('aT').onchange = () => { $('aYb').hidden = $('aT').value === 'desc'; }; refresca(); pintaRev('resul');
}
function chk3() {
  const L = [], p = 3, E = objetivos(); if (!E.length) return [chk('no', N_('Escribe al menos 2 objetivos específicos, uno por línea.'), [], 1)];
  E.forEach((_, i) => {
    const s = anDe(i).length || S.cats.some(c => c.n && c.o === String(i)); if (!s) L.push(chk('no', N_('Objetivo {0}: no tiene ningún análisis ni categoría.'), [i + 1], p)); if (!lleno('h' + i)) L.push(chk('no', N_('Objetivo {0}: falta el resultado escrito.'), [i + 1], p)); else if (s) L.push(chk('ok', N_('Objetivo {0}: tiene análisis y resultado escrito.'), [i + 1], p));
    if (anDe(i).length && lleno('h' + i)) { const f = cifrasFuera(G('h' + i), anDe(i).map(a => { const r = S.dat ? analiza(S.dat, a) : {err: 1}; return r.err ? '' : frase(a) + ' ' + tablaDe(a, r)[1].flat().join(' '); }).join(' ')); if (f.length) L.push(chk('av', N_('Objetivo {0}: estas cifras de tu texto no salen en sus tablas: {1}.'), [i + 1, f.join(', ')], p)); } });
  const inf = S.an.filter(a => a.tipo !== 'desc').length; if (inf > 5) L.push(chk('av', N_('{0} contrastes: con tantos, alguno puede salir significativo por azar. Dilo o corrige la p.'), [inf], p));
  S.cats.filter(c => c.n && (!c.verb || !c.part)).forEach(c => L.push(chk('av', N_('Categoría «{0}»: falta el fragmento o el código del participante.'), [c.n], p))); return L;
}
/* ── 4 · Discusión ── */
function pDiscusion() {
  const E = objetivos();
  $('s4').innerHTML = (E.length ? E.map((o, i) => card(t('Objetivo {0}', i + 1), `<p>${esc(o)}</p><p class="tt-frase">${esc(G('h' + i) || t('Todavía no has escrito el resultado de este objetivo.'))}</p><div class="grid2">${fld('dc' + i, t('Contraste con otros estudios'), t('¿Coincide o no? Cita (Autor, año).'), {r: 5})}${fld('de' + i, t('Explicación e implicaciones'), t('Por qué puede ocurrir y qué significa para la gestión del cuidado. Apóyate en tus teorizantes.'), {r: 5})}${fld('co' + i, t('Conclusión'), t('Responde al objetivo en una o dos frases, sin datos nuevos.'), {r: 3})}${fld('rc' + i, t('Recomendación'), t('Quién debería hacer qué, según este resultado.'), {r: 3})}</div>`)).join('') : card(t('Discusión'), `<p class="empty">${esc(t('Escribe primero los objetivos específicos en el paso «Proyecto».'))}</p>`))
    + card(t('Limitaciones'), fld('limt', t('Limitaciones'), t('Qué no permite afirmar tu estudio y por qué.'), {r: 4})) + cajaChk(4) + cajaRev('discu');
  refresca(); pintaRev('discu');
}
const CAUSAL = /\b(causa|causan|causo|provoca|provocan|provoco|produce|producen|efecto de|impacto de|influye en|influyo en|debido a|gracias a|demuestra que|causes|caused|leads to|led to|effect of|impact of|due to|proves that|causou|provocou|efeito d[aeo]|impacto d[aeo]|devido a|gracas a|demonstra que)\b/;
function chk4() {
  const L = [], p = 4, E = objetivos(), res = E.map((_, i) => G('h' + i) + ' ' + anDe(i).map(frase).join(' ')).join(' ') + ' ' + G('metod') + ' ' + G('recog');
  E.forEach((_, i) => {
    const f = [['dc', N_('contraste')], ['de', N_('explicación')], ['co', N_('conclusión')], ['rc', N_('recomendación')]].filter(x => !lleno(x[0] + i)); if (f.length) L.push(chk('no', N_('Objetivo {0}: falta {1}.'), [i + 1, f.map(x => t(x[1])).join(', ')], p)); else L.push(chk('ok', N_('Objetivo {0}: contraste, explicación, conclusión y recomendación escritos.'), [i + 1], p));
    if (lleno('dc' + i) && !citasEn(G('dc' + i)).length) L.push(chk('av', N_('Objetivo {0}: el contraste no cita ningún estudio.'), [i + 1], p)); if (citasEn(G('co' + i)).length) L.push(chk('av', N_('Objetivo {0}: la conclusión cita a otros autores; debería apoyarse en tus resultados.'), [i + 1], p));
    const n = cifrasFuera(G('co' + i), res); if (n.length) L.push(chk('no', N_('Objetivo {0}: la conclusión da cifras que no están en los resultados: {1}.'), [i + 1, n.join(', ')], p));
    if (lleno('dis') && !['cuasi', 'exp'].includes(G('dis'))) { const m = norm(G('de' + i) + ' . ' + G('co' + i)).match(CAUSAL); if (m) L.push(chk('av', N_('Objetivo {0}: «{1}» suena a causa, y tu diseño solo permite describir o relacionar.'), [i + 1, m[0]], p)); } });
  L.push(lleno('limt') ? chk('ok', N_('Las limitaciones están escritas.'), [], p) : chk('no', N_('Faltan las limitaciones.'), [], p)); return L;
}
/* ── 5 · Referencias ── */
const todoTxt = () => ['intro', 'antec', 't1', 't2', 'marco', 'metod', 'cambios', 'recog', 'valid', 'limt'].map(G).concat(objetivos().flatMap((_, i) => ['h', 'dc', 'de', 'co', 'rc'].map(k => G(k + i)))).join('\n\n');
const REV = [['rev2', N_('Está en una base de datos que exige mi programa')], ['rev3', N_('He leído sus normas para autores y mi texto las cumple')], ['rev4', N_('Conozco sus tasas de publicación')], ['rev5', N_('He comprobado que no es una revista depredadora (Think. Check. Submit.)')], ['rev6', N_('Todas las personas firmantes han aprobado el envío')]];
function pRefs() {
  $('s5').innerHTML = card(t('Referencias'), bloqueRefs([['apa', t('Referencia completa (APA)'), null, 2], ['doi', 'DOI']]))
    + card(t('Coincidencias con tus fuentes'), `<p class="help">${esc(t('Pega el texto de los artículos que más has usado. El código busca secuencias de 8 palabras iguales a las tuyas, sin enviar nada. No sustituye al informe de similitud de la universidad.'))}</p>${listaEd('fue', [['n', t('Nombre de la fuente')], ['txt', t('Texto de la fuente'), null, 4]], t('Añadir fuente'))} <label class="btn btn-ghost btn-sm tt-file">${esc(t('Abrir Word o PDF'))}<input type="file" accept=".docx,.pdf,.txt" id="fFue"></label><div id="simi" aria-live="polite"></div>`)
    + card(t('Revista a la que lo envías'), `<p class="help">${esc(t('El sílabo pide enviar el trabajo a una revista en la semana 10.'))}</p>${fld('rev1', t('Nombre de la revista'))}<div class="tt-its">${REV.map(r => `<label class="fa-chk"><input type="checkbox" data-k="${r[0]}"${G(r[0]) === true ? ' checked' : ''}> ${esc(t(r[1]))}</label>`).join('')}</div>`) + cajaChk(5);
  $('fFue').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast(t('Leyendo…')); try { const x = await extrae(f); if (!x.texto.trim()) throw new Error(t('No se encontró texto en el fichero.')); S.fue.push({id: uid(), n: f.name, txt: x.texto}); tocado(); pRefs(); } catch (er) { toast(er.message, 6000); } }; refresca();
}
const fuentes = () => S.fue.filter(f => f.txt), simi = () => similitud(todoTxt(), fuentes());
function chk5() {
  const L = chkRefs(todoTxt(), 5), p = 5; if (!fuentes().length) L.push(chk('av', N_('No has comparado tu texto con ninguna fuente.'), [], p)); else { const n = simi().frag.length; L.push(n ? chk('av', N_('Fragmentos que coinciden literalmente con tus fuentes: {0}. Entrecomíllalos y cita, o reescríbelos.'), [n], p) : chk('ok', N_('Sin coincidencias literales de 8 palabras con tus fuentes.'), [], p)); }
  const f = REV.filter(r => G(r[0]) !== true).length; L.push(!lleno('rev1') ? chk('av', N_('Falta elegir la revista.'), [], p) : f ? chk('av', N_('Comprobaciones de la revista sin marcar: {0}.'), [f], p) : chk('ok', N_('Revista elegida y comprobada.'), [], p)); return L; }
/* ── 6 · Entrega ── */
const todos = () => [...chk1(), ...chk2(), ...chk3(), ...chk4(), ...chk5()];
/* preguntas de defensa: salen de tus datos y de lo que falta, sin IA */
function preguntas() {
  const E = objetivos(), Q = [], D = nomDe(DIS, G('dis')); if (D) Q.push(t('Tu diseño es «{0}». ¿Por qué lo elegiste y qué no puedes afirmar con él?', D)); if (S.dat) Q.push(t('Tu muestra tiene {0} casos. ¿Cómo la calculaste y a quién representa?', S.dat.filas.length)); if (lleno('t1n')) Q.push(t('¿En qué cambia tu interpretación gracias a {0}?', G('t1n')));
  S.an.slice(0, 4).forEach(a => { const r = S.dat ? analiza(S.dat, a) : {err: 1}; if (r.err) return; const pv = {grup: r.w?.p ?? r.a?.p, asoc: r.c?.p, corr: r.r?.p, par: r.t?.p}[r.k]; if (pv === undefined) return; Q.push(pv >= .05 ? t('Entre «{0}» y «{1}» no hay diferencias o relación significativas ({2}). ¿Qué concluyes de eso?', a.x, a.y, fp(pv)) : t('El resultado sobre «{0}» y «{1}» es significativo ({2}). ¿Es también importante en la práctica?', a.x, a.y, fp(pv))); });
  const al = alfaRes(); if (al) Q.push(t('El alfa de tu escala es {0}. ¿Qué te dice y qué no te dice?', fn(al.a))); if (E.length) Q.push(t('Si solo pudieras mantener una conclusión, ¿cuál sería y con qué dato la defiendes?')); todos().filter(c => c.e === 'no').slice(0, 3).forEach(c => Q.push(t('Punto débil que el tribunal puede ver: {0}', t(c.k, ...c.a)))); Q.push(t('¿Qué harías distinto si empezaras hoy?')); return Q;
}
function pEntrega() {
  $('s6').innerHTML = `<div class="card tt-caja"><h3>${esc(t('Todo el trabajo, comprobado'))}</h3><p class="help">${esc(t('Reglas automáticas, sin IA. Señalan descuidos; no miden la calidad de tu trabajo.'))}</p><p id="chkRes"></p><div id="chk6"></div></div>` + card(t('Entregas del sílabo'), htmlEntregas()) + card(t('Rúbrica'), htmlRubrica())
    + card(t('Preguntas para preparar la defensa'), `<p class="help">${esc(t('Salen de tus propios datos y de lo que falta. Responde en voz alta, en menos de un minuto cada una.'))}</p><ol class="tt-rev">${preguntas().map(q => `<li>${esc(q)}</li>`).join('')}</ol>`)
    + cajaSalidas(`<button type="button" class="btn btn-ghost" data-acc="guion">${ico('monitor')}<span>${esc(t('Guion de la defensa (Word)'))}</span></button>${S.dat ? `<button type="button" class="btn btn-ghost" data-acc="jsonSin">${ico('shield')}<span>${esc(t('Copia sin la tabla de datos (JSON)'))}</span></button>` : ''}`) + (S.dat ? `<p class="help">${esc(t('La copia JSON normal incluye tu tabla de datos: compártela solo si puedes hacerlo.'))}</p>` : '');
  refresca();
}
const LI = () => [[N_('Introducción'), G('intro')], [N_('Pregunta de investigación'), G('preg')], [N_('Objetivo general'), G('objG')], [N_('Objetivos específicos'), G('objE')]];
const LM = () => [[N_('Antecedentes'), G('antec')], [G('t1n') || N_('Primer teorizante'), G('t1')], [G('t2n') || N_('Segundo teorizante'), G('t2')], [N_('Marco conceptual'), G('marco')]];
const LT = () => [[N_('Enfoque y diseño'), [nomDe(ENF, G('enf')), nomDe(DIS, G('dis'))].filter(Boolean).join(' · ')], [N_('Metodología'), G('metod')], [N_('Cambios respecto al anteproyecto'), G('cambios')], [N_('Recolección de datos'), G('recog')], [N_('Validación del instrumento'), G('valid')]];
const pend = () => '*' + t('[Pendiente]') + '*', celda = x => String(x ?? '').replace(/\|/g, '/').replace(/\n/g, ' '), mdT = (c, F) => `| ${c.map(x => celda(x) || '·').join(' | ')} |\n|${c.map(() => '---').join('|')}|\n${F.map(f => `| ${f.map(celda).join(' | ')} |`).join('\n')}`;
const refsMd = () => S.refs.map(r => String(r.apa || '').trim()).filter(Boolean).sort((a, b) => a.localeCompare(b, locale())).map(x => par(x)).join('\n\n') || pend();
function mdRes() {
  let k = 0; const an = a => { const r = S.dat ? analiza(S.dat, a) : {err: 1}; return r.err ? '' : `**${t('Tabla {0}', ++k)}.** ${a.x}${a.y ? ' · ' + a.y : ''}\n${mdT(...tablaDe(a, r))}\n${frase(a)}`; };
  return objetivos().map((o, i) => [`## ${t('Objetivo {0}', i + 1)}: ${o}`, lleno('h' + i) ? par(G('h' + i)) : pend(), ...anDe(i).map(an).filter(Boolean), ...S.cats.filter(c => c.n && c.o === String(i)).map(c => `**${c.n}.** ${par(c.def)}\n> «${String(c.verb || '').replace(/\n/g, ' ')}» (${c.part || '—'})`)].join('\n\n')).join('\n\n'); }
const mdPor = (pre, uno) => objetivos().map((o, i) => (uno ? `${i + 1}. ` : `## ${t('Objetivo {0}', i + 1)}: ${o}\n`) + pre.map(k => !lleno(k + i) ? pend() : uno ? G(k + i).replace(/\n+/g, ' ') : par(G(k + i))).join('\n\n')).join('\n\n');
Object.assign(ACC, {
  carga: () => cargaDat($('pega').value), borraDat: () => { if (confirm(t('Se quitará la tabla de este navegador. ¿Continuar?'))) { S.dat = null; S.alfa = []; tocado(); pDatos(); } },
  mas: () => { const a = {id: uid(), o: +$('aO').value, tipo: $('aT').value, x: $('aX').value, y: $('aT').value === 'desc' ? '' : $('aY').value}, r = analiza(S.dat, a); if (r.err) { $('aE').textContent = t(ERR[r.err]); return; } S.an.push(a); tocado(); pResultados(); $('fr_' + a.id).scrollIntoView({block: 'center'}); },
  guion: () => { const g = guion([[N_('Introducción'), G('intro')], [N_('Objetivos'), [G('objG'), G('objE')].filter(Boolean).join('\n')], [N_('Metodología'), G('metod')], ...objetivos().map((_, i) => [t('Resultado {0}', i + 1), [G('h' + i), G('dc' + i)].filter(Boolean).join('\n')]), [N_('Conclusiones'), objetivos().map((_, i) => G('co' + i)).filter(Boolean).join('\n')], [N_('Limitaciones'), G('limt')]]); if (!g) return toast(t('Ese apartado todavía está vacío')); word('defensa_' + slug(G('titulo')), g + `\n\n# ${t('Preguntas para preparar la defensa')}\n` + preguntas().map((q, i) => `${i + 1}. ${q}`).join('\n'), t('Guion de la defensa')); },
  jsonSin: () => { const c = S; S = {...S, dat: null, alfa: [], an: []}; try { exporta(); } finally { S = c; } },
  word: () => word('titulacion_' + slug(G('titulo')), `# ${t('Introducción')}\n${mdSec(LI())}\n\n# ${t('Marco teórico')}\n${mdSec(LM())}\n\n# ${t('Metodología')}\n${mdSec(LT())}\n\n# ${t('Resultados')}\n${mdRes()}\n\n# ${t('Discusión')}\n${mdPor(['dc', 'de'])}\n\n## ${t('Limitaciones')}\n${lleno('limt') ? par(G('limt')) : pend()}\n\n# ${t('Conclusiones')}\n${mdPor(['co'], 1)}\n\n# ${t('Recomendaciones')}\n${mdPor(['rc'], 1)}\n\n# ${t('Bibliografía')}\n${refsMd()}`, t('Trabajo de titulación'))
});
function refresca() {
  const C = {1: chk1, 2: chk2, 3: chk3, 4: chk4, 5: chk5}; if (C[step]) ponChk(step, C[step]());
  if (step === 2 && $('alfa')) { const a = alfaRes(); $('alfa').innerHTML = !a ? `<p class="help">${esc(t('Marca al menos 2 ítems.'))}</p>` : `<p class="tt-frase">${esc(t('α = {0} con {1} ítems y {2} respuestas completas.', fn(a.a), a.k, a.n))}</p>${a.k > 2 ? tab([t('Ítem'), t('α si se quita')], S.alfa.map((n, i) => [n, fn(a.sin[i])])) : ''}<p class="help">${esc(t('Suele pedirse 0,70 o más, pero un α alto no prueba que la escala mida lo que dice medir.'))}</p>`; }
  if (step === 5 && $('simi')) { const F = fuentes(), s = simi(); $('simi').innerHTML = F.length ? `<p class="tt-frase">${esc(t('{0} % de tus {1} palabras forman parte de coincidencias literales.', fn(s.pct, 1), nf(s.total)))}</p><ul class="tt-rev">${s.frag.slice(0, 30).map(f => `<li>«${esc(f.txt)}» <small class="muted">— ${esc(F[f.f].n || t('Fuente {0}', f.f + 1))}</small></li>`).join('')}</ul>` : ''; }
  if (step === 6) { const T = todos(), n = e => T.filter(c => c.e === e).length; $('chk6').innerHTML = listaChk([...T.filter(c => c.e === 'no'), ...T.filter(c => c.e === 'av')], true); $('chkRes').innerHTML = `<span class="fa-chip error">${esc(t('Falta: {0}', n('no')))}</span> <span class="fa-chip aviso">${esc(t('Revisar: {0}', n('av')))}</span> <span class="fa-chip ok">${esc(t('Correcto: {0}', n('ok')))}</span>`; }
}
arranca();
