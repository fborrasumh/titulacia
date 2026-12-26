/* ══ Lógica pura (sin interfaz): se prueba en Node. Citas, referencias, objetivos, muestra, búsqueda y similitud. ══ */
const N_ = s => s;   // marca una frase como traducible sin traducirla todavía (se traduce al pintar)
PII.unshift(['ID', /\b\d{10}\b/g], ['TELÉFONO', /\+593[\s\d-]{8,14}\d/g]);   // cédula y teléfonos de Ecuador
const lineas = s => String(s || '').split('\n').map(x => x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);

/* ── objetivos ── */
const V_VAGOS = new Set('conocer comprender entender saber aprender concienciar concientizar sensibilizar reflexionar know understand learn realise realize appreciate conhecer compreender consciencializar refletir'.split(' '));
const V_ACCION = new Set('mejorar implementar fomentar promover capacitar educar reducir disminuir improve implement promote foster train educate reduce melhorar implementar formar reduzir diminuir'.split(' '));
const V_EN = new Set('describe identify determine analyse analyze explore compare evaluate assess measure establish examine characterise characterize estimate correlate relate interpret design validate explain quantify investigate develop propose synthesise synthesize classify verify test know understand learn realise realize appreciate improve implement promote foster train educate reduce'.split(' '));
const primerVerbo = s => { const p = norm(s).split(' '); return p[0] === 'to' ? p[1] || '' : p[0] || ''; };
const esInfinitivo = w => V_EN.has(w) || /.{2,}(ar|er|ir|or)$/.test(w);
const tipoVerbo = s => { const w = primerVerbo(s); return !esInfinitivo(w) ? 'sin' : V_VAGOS.has(w) ? 'vago' : V_ACCION.has(w) ? 'accion' : 'ok'; };
/* qué promete el objetivo: 'efecto' exige intervención; 'relacion' exige comparar o asociar variables */
function promesa(s) { const n = norm(s);
  if (/\b(efectos?|eficacia|efectividad|impacto|effects?|efficacy|effectiveness|impact|efeitos?|efetividade)\b/.test(n)) return 'efecto';
  if (/\b(relacion|relacionar|asociacion|asociad[oa]s?|asociar|correlacion|correlacionar|comparar|relationship|relate|association|associated|correlate|correlation|compare|relacao|associacao|associad[oa]s?|associar|correlacao)\b/.test(n)) return 'relacion';
  return 'describe'; }

/* ── referencias y citas (estilo autor-año) ── */
const doiDe = s => { const m = String(s || '').match(/10\.\d{4,9}\/[^\s"<>]+/); return m ? m[0].replace(/[.,;)\]]+$/, '') : ''; };
function refInfo(apa) { const m = String(apa || '').match(/\((\d{4})[a-z]?[^)]*\)/); return {anio: m ? +m[1] : null, cab: norm(m ? apa.slice(0, m.index) : '')}; }
function citasEn(txt) {
  const out = [], s = String(txt || ''), add = (a, y) => { a = a.trim().replace(/^(?:véase|cf\.|see|ver|según|como|para|segundo|according to)\s+/i, ''); if (a && !out.some(c => norm(c.ape) === norm(a) && c.anio === +y)) out.push({ape: a, anio: +y}); };
  for (const m of s.matchAll(/([\p{Lu}][\p{L}'’-]+)(?:\s+(?:et\s+al\.?|(?:y|e|and|&)\s+(?:cols?\.?|[\p{Lu}][\p{L}'’-]+)))?\s*\((\d{4})[a-z]?(?:,[^)]*)?\)/gu)) add(m[1], m[2]);
  for (const m of s.matchAll(/\(([^()]*\b\d{4}[a-z]?[^()]*)\)/g)) for (const p of m[1].split(';')) { const q = p.trim().match(/^(?:(?:véase|cf\.|see|ver)\s+)?([\p{Lu}][\p{L}'’ -]*?)(?:,|\s+et\s+al|\s+(?:y|e|and|&)\s+[\p{Lu}]).*?\b(\d{4})[a-z]?\b/u); if (q) add(q[1], q[2]); }
  return out;
}
const casa = (c, r) => { const i = refInfo(r.apa); return i.anio === c.anio && (' ' + i.cab + ' ').includes(' ' + norm(c.ape) + ' '); };
function cruceCitas(txt, refs) { const cs = citasEn(txt); return {citas: cs, sinRef: cs.filter(c => !refs.some(r => casa(c, r))), sinCita: refs.filter(r => String(r.apa || '').trim() && !cs.some(c => casa(c, r)))}; }
function saludRefs(refs, anioHoy) {
  const v = refs.filter(r => String(r.apa || '').trim()), a = v.map(r => refInfo(r.apa).anio), con = a.filter(Boolean);
  return {n: v.length, sinAnio: v.length - con.length, recientes: con.length ? Math.round(100 * con.filter(y => anioHoy - y <= 5).length / v.length) : 0, conDoi: v.filter(r => doiDe(r.doi || r.apa)).length,
    dup: v.filter((r, i) => v.findIndex(q => norm(q.apa) === norm(r.apa) || (doiDe(q.doi || q.apa) && doiDe(q.doi || q.apa).toLowerCase() === doiDe(r.doi || r.apa).toLowerCase())) < i).length, futuro: con.filter(y => y > anioHoy).length};
}
/* parecido entre el título de Crossref y la referencia escrita: proporción de palabras del título que aparecen en ella */
const parecidoTitulo = (tit, apa) => { const a = norm(tit).split(' ').filter(w => w.length > 3), b = new Set(norm(apa).split(' ')); return a.length ? a.filter(w => b.has(w)).length / a.length : 0; };

/* ── tamaño de muestra para estimar una proporción en una población finita ── */
const Z = {90: 1.6449, 95: 1.96, 99: 2.5758};
function muestra({N, p, e, conf, perd}) {
  p /= 100; e /= 100; perd = (perd || 0) / 100; const z = Z[conf]; if (!z || !(p > 0 && p < 1) || !(e > 0 && e < 1) || !(perd >= 0 && perd < 1)) return null;
  const n0 = z * z * p * (1 - p) / (e * e), n = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0, base = Math.ceil(n - 1e-9), aj = Math.ceil(base / (1 - perd) - 1e-9);
  return {n: base, aj: N > 0 ? Math.min(aj, N) : aj, supera: N > 0 && aj > N};
}
/* ── ecuaciones de búsqueda: un bloque por concepto, sinónimos separados por comas ── */
function ecuaciones(bloques) {
  const B = bloques.map(b => String(b || '').split(/[,;\n]/).map(x => x.trim().replace(/"/g, '')).filter(Boolean)).filter(b => b.length); if (!B.length) return null;
  const q = x => /\s|-/.test(x) ? `"${x}"` : x;
  return {pubmed: B.map(b => '(' + b.map(x => `"${x}"[tiab]`).join(' OR ') + ')').join(' AND '), scopus: B.map(b => 'TITLE-ABS-KEY(' + b.map(q).join(' OR ') + ')').join(' AND '), scielo: B.map(b => '(' + b.map(q).join(' OR ') + ')').join(' AND ')};
}
/* ── coincidencias literales con fuentes propias (secuencias de k palabras) ── */
function similitud(txt, fuentes, k = 8) {
  const pal = s => [...String(s || '').matchAll(/[\p{L}\p{N}]+/gu)].map(m => ({w: norm(m[0]), i: m.index, f: m.index + m[0].length})), P = pal(txt), cub = new Array(P.length).fill(-1);
  fuentes.forEach((f, fi) => { const Q = pal(f.txt).map(x => x.w), set = new Set(); for (let i = 0; i + k <= Q.length; i++) set.add(Q.slice(i, i + k).join(' '));
    for (let i = 0; i + k <= P.length; i++) if (set.has(P.slice(i, i + k).map(x => x.w).join(' '))) for (let j = i; j < i + k; j++) if (cub[j] < 0) cub[j] = fi; });
  const frag = []; for (let i = 0; i < P.length; i++) if (cub[i] >= 0) { let j = i; while (j + 1 < P.length && cub[j + 1] === cub[i]) j++; frag.push({f: cub[i], txt: String(txt).slice(P[i].i, P[j].f), n: j - i + 1}); i = j; }
  const c = cub.filter(x => x >= 0).length; return {total: P.length, cub: c, pct: P.length ? Math.round(1000 * c / P.length) / 10 : 0, frag};
}
/* ── lo que la IA no debe decir: notas, puntuaciones o niveles ── */
const traeNota = s => /\b\d+(?:[.,]\d+)?\s?\/\s?(?:5|10|20|50|100)\b|\b(?:nota|calificaci[oó]n|puntuaci[oó]n|aprobad[oa]|suspens[oa]|grade|score|mark|classifica[cç][aã]o|pontua[cç][aã]o)\b|\b(?:nivel|level|n[ií]vel)\s+[ABCD]\b/i.test(String(s));
function procesaRev(raw, mat) {
  let fuera = 0; const L = (a, tope) => (Array.isArray(a) ? a : []).map(x => ({texto: String(x?.texto || '').trim(), cita: String(x?.cita || '').trim()})).filter(x => x.texto).filter(x => traeNota(x.texto) ? (fuera++, false) : true).slice(0, tope).map(x => ({...x, ok: esFiel(mat, x.cita)}));
  return {fort: L(raw.fortalezas, 4), mej: L(raw.mejoras, 6), preg: (Array.isArray(raw.preguntas) ? raw.preguntas : []).map(x => String(x?.texto || x || '').trim()).filter(x => x && (traeNota(x) ? (fuera++, false) : true)).slice(0, 5), nuevos: numerosNuevos(JSON.stringify(raw), mat), fuera};
}

/* cifras del texto que no salen en el material; admite redondeo («67» vale para 66,67) y no mira años, enteros hasta 12 ni niveles de significación */
function cifrasFuera(texto, mat) {
  const rx = /\d+(?:[.,]\d+)?/g, v = x => parseFloat(x.replace(',', '.')), M = (String(mat).match(rx) || []).map(v);
  return [...new Set(String(texto).match(rx) || [])].filter(x => { const n = v(x), k = (x.split(/[.,]/)[1] || '').length;
    if (!k && (n <= 12 || (n >= 1900 && n < 2100)) || [0.05, 0.01, 0.001].includes(n)) return false; const tol = 0.5 * 10 ** -k + (k < 2 ? 0.005 : 0) + 1e-9; return !M.some(m => Math.abs(m - n) <= (k ? tol : Math.max(tol, 0.5))); });
}
