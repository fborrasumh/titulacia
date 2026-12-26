"""Contrasta src/stats.js con SciPy en 300 conjuntos aleatorios (con empates y datos sesgados). Requiere node, numpy y scipy."""
import json, subprocess, pathlib, numpy as np
from scipy import stats as st
R = pathlib.Path(__file__).resolve().parent.parent; g = np.random.default_rng(7); casos = []
for i in range(300):
    n, m, k = g.integers(5, 60, 3); r = (lambda s: np.round(g.normal(10, 3, s), int(g.integers(0, 3)))) if i % 2 else (lambda s: np.round(g.exponential(4, s), 1))
    a, b, c = r(n), r(m) + g.random() * 3, r(k); y = np.round(a * g.uniform(-1, 1) + g.normal(0, 3, n), 1)
    casos.append(dict(a=a.tolist(), b=np.round(b, 2).tolist(), c=c.tolist(), y=y.tolist(), O=g.integers(1, 30, (g.integers(2, 5), g.integers(2, 5))).tolist(), F=g.integers(0, 15, (2, 2)).tolist(), I=g.integers(1, 6, (n, 4)).tolist()))
js = "const norm=s=>String(s).toLowerCase();" + (R/'src/stats.js').read_text() + """
const C=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(C.map(c=>({w:welch(c.a,c.b),u:mannW(c.a,c.b),f:anova([c.a,c.b,c.c]),h:kruskal([c.a,c.b,c.c]),x:chi2(c.O),fi:fisher(c.F),r:pearson(c.a,c.y),s:spearman(c.a,c.y),t:tPar(c.a,c.y),wi:wilcoxon(c.a,c.y),al:cronbach(c.I).a,as:asim(c.a),d:descr(c.a)}))))"""
res = json.loads(subprocess.run(['node', '-e', js], input=json.dumps(casos), capture_output=True, text=True, check=True).stdout); peor = {}; cuantos = {}
def cmp(n, x, y): 
    if np.isnan(y): return
    e = abs(x - y) / max(abs(y), 1e-8); cuantos[n] = cuantos.get(n, 0) + 1; assert not np.isnan(e), (n, x, y); peor[n] = max(peor.get(n, 0), e)
for c, r in zip(casos, res):
    a, b, k, y = (np.array(c[z]) for z in 'abcy')
    w = st.ttest_ind(a, b, equal_var=False); ci = w.confidence_interval(); cmp('welch', r['w']['p'], w.pvalue); cmp('welch IC', r['w']['ic'][0], ci.low); cmp('welch gl', r['w']['gl'], w.df)
    u = st.mannwhitneyu(a, b, method='asymptotic'); cmp('U', r['u']['U'], u.statistic); cmp('mann-whitney p', r['u']['p'], u.pvalue)
    f = st.f_oneway(a, b, k); cmp('anova F', r['f']['F'], f.statistic); cmp('anova p', r['f']['p'], f.pvalue); h = st.kruskal(a, b, k); cmp('kruskal p', r['h']['p'], h.pvalue)
    x = st.chi2_contingency(c['O'], correction=False); cmp('chi2 p', r['x']['p'], x.pvalue); cmp('cramer', r['x']['v'], st.contingency.association(np.array(c['O'])))
    cmp('fisher', r['fi'], st.fisher_exact(c['F']).pvalue); p = st.pearsonr(a, y); q = p.confidence_interval(); cmp('pearson p', r['r']['p'], p.pvalue); cmp('pearson IC', r['r']['ic'][0], q.low)
    s = st.spearmanr(a, y); cmp('spearman r', r['s']['r'], s.statistic); cmp('spearman p', r['s']['p'], s.pvalue); t = st.ttest_rel(y, a); cmp('t pareada', r['t']['p'], t.pvalue)
    wi = st.wilcoxon(y, a, method='asymptotic'); cmp('wilcoxon p', r['wi']['p'], wi.pvalue); I = np.array(c['I']); cmp('cronbach', r['al'], 4 / 3 * (1 - I.var(0, ddof=1).sum() / I.sum(1).var(ddof=1))); cmp('asimetría', r['as'], st.skew(a)); cmp('q1', r['d']['q1'], np.percentile(a, 25))
for n, e in peor.items(): print('✓' if e < 1e-6 else '✕', n, f'{cuantos[n]} casos · error relativo máx. {e:.1e}')
assert max(peor.values()) < 1e-6
