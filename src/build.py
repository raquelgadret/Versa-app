import re, sys, os
SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)
src = open(os.path.join(SRC,'logic.js'), encoding='utf-8').read()
tpl = open(os.path.join(SRC,'tpl.html'), encoding='utf-8').read()

# ---- lógica ----
js = src.split('\n', 1)[1].rsplit('</script>', 1)[0]
def rep(old, new, count=1):
    global js
    assert js.count(old) == count, (old, js.count(old))
    js = js.replace(old, new)
rep("av: { nome: 'Raquel',", "inicio: Date.now(), av: { nome: '',")
rep("msgs: [{ from: 'v', text: 'Oi, Raquel! Como posso cuidar de você hoje?' }]",
    "msgs: [{ from: 'v', text: 'Oi! Eu sou a VERSA. Como posso cuidar de você hoje?' }]")
rep("agua: i < hojeIdx ? aguaSeed[i] : i === hojeIdx ? 3 : 0", "agua: 0")
rep("if (i < hojeIdx) {", "if (false) {")
rep("for (let i = 0; i < hojeIdx && i < 5; i++)", "for (let i = 0; i < 0; i++)")
rep("perfilSub: s.avFeita ? 'Avaliação feita · com a VERSA há 12 dias' : 'Com a VERSA há 12 dias',",
    "perfilSub: (s.avFeita ? 'Avaliação feita · ' : '') + (() => { const n = Math.floor((Date.now() - (s.inicio || Date.now())) / 864e5); return (s.avFeita ? 'com' : 'Com') + ' a VERSA ' + (n < 1 ? 'desde hoje' : 'há ' + n + (n === 1 ? ' dia' : ' dias')); })(),")
js = js.replace('class Component extends DCLogic', 'class VersaApp extends DCLogic')

# ---- telas ----
m = re.search(r'</helmet>\s*(.*)</x-dc>', tpl, re.S)
body = m.group(1)
style = re.search(r'<style>(.*?)</style>', tpl, re.S).group(1)
old_root = 'width: 390px; height: 844px; position: relative;'
assert body.count(old_root) == 1
body = body.replace(old_root, 'width: 100%; max-width: 520px; margin: 0 auto; height: 100vh; height: 100dvh; padding-top: env(safe-area-inset-top); box-sizing: border-box; position: relative;')
old_nav = 'border-top: 1px solid #ECDDD5; padding: 8px 6px 14px">'
assert body.count(old_nav) == 1
body = body.replace(old_nav, 'border-top: 1px solid #ECDDD5; padding: 8px 6px calc(14px + env(safe-area-inset-bottom))">')

shell = open(os.path.join(SRC,'shell.html'), encoding='utf-8').read()
runtime = open(os.path.join(SRC,'runtime.js'), encoding='utf-8').read()
out = (shell.replace('/*STYLE*/', style)
            .replace('<!--TEMPLATE-->', body)
            .replace('/*RUNTIME*/', runtime)
            .replace('/*LOGIC*/', js))
open(os.path.join(ROOT,'index.html'), 'w', encoding='utf-8').write(out)
print('ok', len(out))
