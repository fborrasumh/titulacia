"""Prueba de interfaz de una app (IA simulada):  python app_test.py [parte]   partes: flujo, idiomas, movil, acceso (sin argumento: todas)
   Requiere playwright, python-docx y, para la accesibilidad, NODE_MODULES con axe-core."""
import asyncio, sys, os, pathlib, json, tempfile, time, re
AQUI = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
from forja_test import Harness
ROOT = AQUI.parent; IDX = ROOT/'index.html'; A1 = json.loads((ROOT/'app.json').read_text())['slug'] == 'anteproyectia'
TMP = pathlib.Path(tempfile.mkdtemp()); ok = True

def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, '' if c else x, flush=True)

async def reply(prov, system, user, info):
    return ('j', {'fortalezas': [{'texto': 'Bien planteado', 'cita': 'está escrito y disponible'}, {'texto': 'Merece un 9/10', 'cita': ''}],
                  'mejoras': [{'texto': 'Falta algo <img src=x onerror=alert(1)>', 'cita': 'cita totalmente inventada que no existe'}], 'preguntas': ['¿Por qué ahora?']})

async def pantallas(p):
    for i in range(7): await p.evaluate(f'go({i})'); await p.wait_for_timeout(50)

async def flujo():
    import docx
    async with Harness(IDX, reply) as h:
        p = h.page
        check('CSP bloquea otros orígenes', await h.csp_bloquea())
        await p.click('#btnEjemplo'); await p.wait_for_timeout(300)
        check('el ejemplo funciona sin clave', await p.evaluate('S.esEjemplo && step===EJ_PASO') and not h.seen)
        T = await p.evaluate("todos().map(c=>[c.e,t(c.k,...c.a)])")
        check('el ejemplo muestra 3 descuidos, y ninguna cifra correcta marcada', sum(x[0] != 'ok' for x in T) == 3 and not any('cifras' in x[1] and x[0] != 'ok' for x in T), str(T))
        for x in T:
            if x[0] != 'ok': print('     ejemplo:', x)
        await p.evaluate("$('goHome').click()"); await p.click('#btnStart')
        check('Empezar desde el ejemplo deja la app vacía', await p.evaluate("step===1 && vacio0(S)"))
        await pantallas(p); check('pantallas vacías sin errores', not h.errors, str(h.errors)); await p.evaluate('go(1)')
        k = 'problema' if A1 else 'intro'
        await p.fill('#f_autor', 'Zoila Prueba')
        await p.fill('#f_' + k, 'Soy Zoila, correo z@puce.ec, cédula 1712345678. El protocolo está escrito y disponible pero no se aplica. ' + 'Texto de prueba con palabras suficientes para la revisión del apartado. ' * 5)
        await p.click('[data-rev=intro]'); check('sin clave: abre los ajustes de IA', await p.is_visible('#mIA')); await p.keyboard.press('Escape')
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test')")
        await p.click('[data-rev=intro]'); await p.wait_for_selector('#mEnvio.on'); await p.keyboard.press('Escape'); await p.wait_for_timeout(200)
        check('Escape cancela el envío', not h.seen)
        await p.click('[data-rev=intro]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp('!!S.rev.intro')
        u = h.seen[-1]['user']
        check('nombre, correo y cédula viajan enmascarados', not re.search('Zoila|z@puce|1712345678', u), u[-900:])
        check('el prompt lleva la rúbrica y el idioma', 'español' in u and 'rúbrica' in u)
        await p.wait_for_timeout(200); x = await p.inner_text('#rev_intro')
        check('cita real ✓, inventada ⚠ y nota retirada', await p.evaluate("S.rev.intro.fort.length===1&&S.rev.intro.fort[0].ok&&!S.rev.intro.mej[0].ok&&S.rev.intro.fuera===1") and '9/10' not in x and '⚠' in x, x)
        check('el HTML de la IA no se ejecuta', await p.locator('#rev_intro img').count() == 0)
        await p.fill('#f_' + k, 'Otro texto'); await p.wait_for_timeout(700); await p.evaluate('go(1)'); await p.wait_for_timeout(200)
        check('avisa si el texto cambió tras la revisión', 'cambiado' in await p.inner_text('#rev_intro'))
        await p.reload(); await p.wait_for_timeout(500); check('persiste al recargar', await p.evaluate(f"S.d.{k}") == 'Otro texto')
        async def mala(*a): return ('err', 401, '{"error":{"message":"bad key"}}')
        h.reply = mala; await p.evaluate("S.d.%s='palabra '.repeat(60);ENVIO_OK=true;go(1)" % k); await p.click('[data-rev=intro]'); await p.wait_for_timeout(700)
        check('error de clave comprensible', 'clave' in await p.inner_text('#revSt_intro')); h.reply = reply
        # referencias y Crossref
        await p.evaluate("S.refs=[{id:'a',apa:'Donabedian, A. (1988). The quality of care. JAMA.',doi:'10.1001/uno'},{id:'b',apa:'Otro, B. (2020). Cosa distinta.',doi:'10.1001/dos'},{id:'c',apa:'Mal, C. (2020). Nada.',doi:'10.1001/tres'}];go(%d)" % (2 if A1 else 5))
        h.crossref = {'10.1001/uno': 'The Quality of Care', '10.1001/dos': 'Unrelated title here'}
        await p.click('[data-acc=doiTodos]'); await h.esp("S.refs.every(r=>r.ver)"); e = await p.evaluate("S.refs.map(r=>r.ver.e).join()")
        check('DOI: coincide, título distinto e inexistente', e == 'ok,titulo,no', e)
        # rúbrica y salidas
        await p.evaluate("ponEjemplo();go(6)"); await p.wait_for_timeout(200)
        await p.locator('.tt-crit summary').first.click(); await p.locator('.tt-crit select').first.select_option('A')
        check('la autoevaluación se guarda', await p.evaluate("Object.values(S.rub).some(r=>r.a==='A')"))
        h.sin_cdn = True
        for a in ['word', 'rubrica'] + (['g1', 'g2', 'g3'] if A1 else ['guion']): await h.descarga(f'[data-acc={a}]', TMP/f'{a}.docx'); docx.Document(TMP/f'{a}.docx')
        h.sin_cdn = False; w = docx.Document(TMP/'word.docx'); tx = '\n'.join(q.text for q in w.paragraphs) + ' '.join(c.text for t in w.tables for r in t.rows for c in r.cells)
        check('Word sin red, con referencias y tablas', 'Donabedian' in tx and len(w.tables) >= 1 and '**' not in tx and '[Pendiente]' not in tx, tx[-600:])
        await h.descarga('[data-acc=json]', TMP/'copia.json'); J = (TMP/'copia.json').read_text()
        check('la copia JSON lleva la autoría y no lleva claves', 'sk-test' not in J and '0000-0003-3241-0453' in J and '0000-0002-5519-4573' in J and await p.locator('.fa-autor').count() == 2)
        antes = await p.evaluate("canon(S.d)"); await p.evaluate("S=nuevo();go(0)"); await p.set_input_files('#fAbre', str(TMP/'copia.json')); await h.esp('step===1')
        check('la copia se vuelve a abrir igual', await p.evaluate("canon(S.d)") == antes)
        (TMP/'malo.json').write_text('{"formato":"x"}'); await p.evaluate("go(0)"); await p.set_input_files('#fAbre', str(TMP/'malo.json')); await p.wait_for_timeout(300)
        check('un fichero ajeno se rechaza y no borra nada', await p.evaluate("canon(S.d)") == antes)
        img = '<img src=x onerror="window.PWN=1">'
        mal = {'formato': ('anteproyectia' if A1 else 'titulacia') + '/1', 'estado': {'d': {'titulo': img, 'objE': img + '\nDescribir b', 't1n': img}, 'refs': [{'apa': img, 'ver': {'e': 'ok', 'tit': img}}], 'rev': {'zz': 1}, 'rub': {'RdA 1 · C1': {'a': img}}, 'an': [{'id': '">' + img, 'o': 0, 'tipo': 'desc', 'x': 'zz'}], 'dat': {'cols': 3}}}
        (TMP/'xss.json').write_text(json.dumps(mal)); await p.set_input_files('#fAbre', str(TMP/'xss.json')); await p.wait_for_timeout(400); await pantallas(p)
        check('un JSON manipulado no ejecuta código ni rompe pantallas', await p.evaluate("S.d.t1n.includes('PWN') && !window.PWN") and not h.errors, str(h.errors))
        if A1: await propio1(h, p)
        else: await propio2(h, p)
        check('sin errores de página', not h.errors, str(h.errors))

async def propio1(h, p):
    await p.evaluate("S=nuevo();S.d.objE='Describir uno\\nDeterminar el efecto de dos';S.d.objG='Analizar algo';S.d.enf='cuan';S.d.dis='desc';go(5)")
    check('efecto con diseño descriptivo: lo señala', 'no permite atribuir' in await p.inner_text('#chk5'))
    await p.locator('#chk5 [data-ir]').nth(2).click(); check('«Ir» cambia de paso', await p.evaluate('step') in (1, 2, 3, 4, 5))
    await p.evaluate("go(4)"); await p.click('[data-mas=vars]'); await p.keyboard.type('Dolor'); await p.wait_for_timeout(400)
    check('añadir variable y escribir', await p.evaluate("S.vars[0].n") == 'Dolor')
    await p.evaluate('go(5)'); await p.select_option('#mv0', label='Dolor'); await p.fill('#ma0', 'Media'); await p.wait_for_timeout(400)
    check('la matriz se rellena', await p.evaluate("S.mat[0].v===S.vars[0].id&&S.mat[0].ana==='Media'"))
    await p.evaluate("go(4)"); await p.click('[data-quita=vars]'); check('quitar variable', await p.evaluate("S.vars.length") == 0)
    for k, v in (('mN', '350'), ('mp', '50'), ('me', '5'), ('ml', '10')): await p.fill('#f_' + k, v)
    await p.select_option('#f_mc', '95'); await p.wait_for_timeout(400); x = await p.inner_text('#mRes'); check('calculadora: 184 y 205', '184' in x and '205' in x, x)

async def propio2(h, p):
    ant = {'formato': 'anteproyectia/1', 'estado': {'d': {'titulo': 'Desde uno', 'problema': 'P', 'evid': 'E', 'pobl': 'Q', 'objE': 'Describir a\nComparar b', 'enf': 'cuan', 'dis': 'corr'}, 'refs': [{'id': 'q', 'apa': 'X, Y. (2020). Z.', 'doi': '', 'hall': 'h'}]}}
    (TMP/'ante.json').write_text(json.dumps(ant)); await p.evaluate("S=nuevo();go(1)"); await p.set_input_files('#fAnte', str(TMP/'ante.json')); await p.wait_for_timeout(400)
    x = await p.evaluate("S.d.titulo+S.d.intro+S.d.metod+S.refs.length"); check('abre el anteproyecto de la otra app', x == 'Desde unoP\n\nEQ1', x)
    filas = '\n'.join(f'{i};{"A" if i % 2 else "B"};{10 + i % 7 + (i % 2) * 3},5;1712345{i:03d}' for i in range(40))
    await p.evaluate('go(2)'); await p.fill('#pega', 'id;grupo;valor;cedula\n' + filas); await p.click('[data-acc=carga]'); await p.wait_for_timeout(400)
    check('tabla pegada y cédula detectada', await p.evaluate("S.dat.filas.length") == 40 and 'cedula' in await p.inner_text('#chk2'))
    await p.click('[data-qcol="3"]'); await p.wait_for_timeout(300); check('quitar columna la borra de los datos', await p.evaluate("S.dat.filas[0].length") == 3)
    await p.evaluate('go(3)'); await p.select_option('#aT', 'grup'); await p.select_option('#aX', 'grupo'); await p.select_option('#aY', 'valor'); await p.click('[data-acc=mas]')
    check('columnas en orden equivocado: lo explica', 'numérica' in await p.inner_text('#aE'))
    await p.select_option('#aX', 'valor'); await p.select_option('#aY', 'grupo'); await p.click('[data-acc=mas]'); await p.wait_for_timeout(300)
    check('análisis añadido', 'Welch' in await p.inner_text('.tt-res'))
    await p.fill('#f_h0', 'Los grupos difieren en su valor medio. ' * 10); n0 = len(h.seen); await p.click('[data-rev=resul]'); await h.esp('!!S.rev.resul')
    u = h.seen[-1]['user']; check('a la IA va el resumen, no la tabla', len(h.seen) == n0 + 1 and 'Welch' in u and '1712345' not in u and 'id;grupo' not in u and u.count(',5') < 6, str(u.count(',5')))
    import docx
    frase = 'Esta frase de prueba tiene bastantes palabras para poder encontrarla'
    d = docx.Document(); d.add_paragraph(frase); d.save(TMP/'fuente.docx')
    q = await h.browser.new_page(); await q.set_content('<p>' + frase + '</p>'); await q.pdf(path=str(TMP/'fuente.pdf')); await q.close()
    for f in ('fuente.docx', 'fuente.pdf'):
        await p.evaluate("S.fu=[];go(5)"); await p.set_input_files('#s5 input[type=file]', str(TMP/f)); await p.wait_for_timeout(2500)
        check(f'abre {f} como fuente', 'bastantes palabras' in await p.evaluate("[...document.querySelectorAll('#s5 textarea')].map(x=>x.value).join(' ').replace(/\\s+/g,' ')"), str(h.errors))
    (TMP/'t.csv').write_text('a;b\n1;2\n3;4\n5;6\n'); await p.evaluate("go(2)"); await p.set_input_files('#s2 input[type=file]', str(TMP/'t.csv')); await p.wait_for_timeout(500)
    check('abre un CSV', await p.evaluate("S.dat.filas.length") == 3)
    await p.evaluate("ponEjemplo();go(6)"); await h.descarga('[data-acc=jsonSin]', TMP/'sin.json')
    check('copia sin tabla (y la tabla sigue en la app)', json.loads((TMP/'sin.json').read_text())['estado']['dat'] is None and await p.evaluate('!!S.dat'))

async def idiomas():
    async with Harness(IDX, reply) as h:
        p = h.page; f = await h.faltan_traducciones(); check('no faltan traducciones', f == [], str(f)); await p.click('#btnEjemplo')
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); await pantallas(p)
            check(f'{l}: ejemplo en su idioma y comentarios con cita', await p.evaluate("S.d.titulo===EJ[LANG].d.titulo && Object.values(S.rev).every(r=>r.fort.every(x=>x.ok)&&r.mej[0].ok&&!r.mej[1].ok)"))
            T = await p.evaluate("todos().filter(c=>c.e!=='ok').map(c=>t(c.k,...c.a))"); print('    ', l, len(T), T if l == 'pt' else '')
            await p.evaluate('go(6)'); await h.descarga('[data-acc=word]', TMP/f'{l}.docx')
        for prov, m in (('openai', 'gpt-5-mini'), ('gemini', 'gemini-2.5-pro'), ('anthropic', 'claude-sonnet-4-5')): check(f'modelos de la clave: {prov}', m in await h.modelos(prov))
        for prov in ('gemini', 'anthropic'):
            await p.keyboard.press('Escape'); await p.evaluate(f"localStorage.setItem(APP+'_prov','{prov}');ENVIO_OK=true;S.esEjemplo=false;S.rev={{}};go(1)"); await p.click('[data-rev=intro]'); await h.esp('!!S.rev.intro')
            check(f'revisión con {prov}', h.seen[-1]['prov'] == prov)
        await p.goto(p.url.split('?')[0] + '?lang=pt'); await p.wait_for_timeout(400); check('?lang=pt', await p.evaluate('LANG') == 'pt'); check('sin errores', not h.errors, str(h.errors))

async def movil():
    async with Harness(IDX, reply) as h:
        async def uno(l):
            c = await h.browser.new_context(viewport={'width': 390, 'height': 800}); await c.route('**/*', h._route); q = await c.new_page(); await q.goto(IDX.as_uri() + '?lang=' + l); await q.wait_for_timeout(400); await q.evaluate('ponEjemplo()'); mal = []
            for i in range(7):
                await q.evaluate(f"go({i});document.querySelectorAll('details').forEach(d=>d.open=true)"); await q.wait_for_timeout(120)
                if await q.evaluate("document.documentElement.scrollWidth>innerWidth+2"): mal.append((l, i))
            await c.close(); return mal
        r = sum(await asyncio.gather(*[uno(l) for l in ('es', 'en', 'pt')]), []); check('sin desborde en móvil (3 idiomas, 7 pantallas)', not r, str(r))

async def acceso():
    axe = (pathlib.Path(os.environ['NODE_MODULES'])/'axe-core/axe.min.js').read_text()
    corre = "sel=>axe.run(sel?document.querySelector(sel):document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].html.slice(0,140),(v.nodes[0].any[0]||{}).message]))"
    async with Harness(IDX, reply) as h:
        p = h.page; await p.evaluate(axe); await p.click('#btnEjemplo'); mal = {}
        fin = "document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})"   # se mide el estado final, no el fundido de entrada
        for l, an in (('es', 1280), ('es', 390), ('en', 1280)):
            await p.set_viewport_size({'width': an, 'height': 900}); await h.idioma(l)
            for i in range(7):
                await p.evaluate(f"go({i});document.querySelectorAll('details').forEach(d=>d.open=true);{fin}"); await p.wait_for_timeout(120)
                for v in await p.evaluate(corre, None): mal.setdefault(v[0], []).append([l, an, i, *v[1:]])
        for m in ('mIA', 'mHelp', 'mEnvio'):
            await p.evaluate(f"$$('.modal').forEach(x=>x.classList.remove('on'));$('{m}').classList.add('on');{fin}"); await p.wait_for_timeout(300)
            for v in await p.evaluate(corre, '#' + m): mal.setdefault(v[0], []).append([m, *v[1:]])
        check('axe: cero infracciones A/AA', not mal, json.dumps(mal, ensure_ascii=False, indent=1)); await p.keyboard.press('Escape')
        await h.idioma('es'); await p.evaluate("go(0);document.activeElement.blur()"); hecho = False
        for _ in range(20):
            await p.keyboard.press('Tab')
            if await p.evaluate("document.activeElement.id==='btnEjemplo'"): await p.keyboard.press('Enter'); hecho = True; break
        await p.wait_for_timeout(300); check('se llega al ejemplo solo con teclado', hecho and await p.evaluate('step===EJ_PASO'))
        await h.ctx.set_offline(True); await p.evaluate('go(1)'); await p.fill('#f_titulo', 'Sin red'); await p.wait_for_timeout(700); await p.evaluate('go(6)'); await h.descarga('[data-acc=word]', TMP/'off.docx')
        check('sin red: escribir y descargar funciona', (TMP/'off.docx').stat().st_size > 2000); await h.ctx.set_offline(False)
        c = await h.browser.new_context(viewport={'width': 390, 'height': 800}); await c.route('**/*', h._route); q = await c.new_page(); s = await c.new_cdp_session(q); await s.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        t0 = time.time(); await q.goto(IDX.as_uri()); await q.wait_for_selector('.screen.on #btnStart'); d = time.time() - t0; check(f'CPU ralentizada ×4: portada en {d:.1f} s', d < 3)
        check('sin errores', not h.errors, str(h.errors))

async def main():
    for n in sys.argv[1:] or ['flujo', 'idiomas', 'movil', 'acceso']: await globals()[n]()
    sys.exit(0 if ok else 1)
asyncio.run(main())
