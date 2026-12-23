"""Gera as imagens de compartilhamento (1200x630) em src/static/og/.
Uso, na raiz do projeto: node marca/dados-og.mjs | python marca/gerar-og.py   (precisa do Pillow)
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
EST = RAIZ / 'src' / 'static'
L, A = 1200, 630
MATA, COURO, CLARO, BRINCO, BRINCO_ESC, TINTA, APOIO = '#0F3D22', '#6B3A17', '#EEF3EA', '#FFC72C', '#8A6100', '#17130A', '#3B4A42'
placa = lambda t: ImageFont.truetype(str(EST / 'fontes' / 'barlow-condensed-700.woff2'), t)
def leitura(t, peso=400):
    f = ImageFont.truetype(str(EST / 'fontes' / 'atkinson-next.woff2'), t)
    f.set_variation_by_axes([peso])
    return f

def quebra(d, texto, fonte, larg):
    linhas, atual = [], ''
    for p in texto.split():
        t = f'{atual} {p}'.strip()
        if d.textlength(t, font=fonte) <= larg: atual = t
        else: linhas.append(atual); atual = p
    return linhas + [atual]

def cabe(d, texto, cria, larg, alt, maior, menor):
    for t in range(maior, menor - 1, -2):
        f = cria(t); ls = quebra(d, texto, f, larg)
        if len(ls) * t * 1.05 <= alt and max(d.textlength(x, font=f) for x in ls) <= larg: return f, ls, t
    raise SystemExit(f'não coube: {texto}')

def foto(arq, x, caixa_w):
    im = Image.open(EST / arq).convert('RGB')
    esc = max(caixa_w / im.width, A / im.height)
    im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
    corte = min(max(0, round(im.width * x - caixa_w / 2)), im.width - caixa_w)
    return im.crop((corte, 0, corte + caixa_w, A))

def brinco(im, cx, y, larg, num, rot):
    d = ImageDraw.Draw(im)
    f, ls, t = cabe(d, num, placa, larg - 50, 130, 120, 40)
    fr, lr, tr = cabe(d, rot, lambda s: leitura(s, 700), larg - 50, 80, 32, 20) if rot else (None, [], 0)
    alt = 62 + len(ls) * t + len(lr) * round(tr * 1.2) + 40
    x0, x1 = cx - larg // 2, cx + larg // 2
    d.polygon([(cx - 40, y - 42), (cx + 40, y - 42), (cx + 74, y + 2), (cx - 74, y + 2)], fill=BRINCO)
    d.rounded_rectangle((x0, y, x1, y + alt), 44, fill=BRINCO)
    d.rounded_rectangle((x0, y, x1, y + alt // 2), 22, fill=BRINCO)
    d.ellipse((cx - 17, y - 27, cx + 17, y + 7), fill='white', outline=BRINCO_ESC, width=8)
    fs = leitura(22, 700); w = d.textlength('EXEMPLO', font=fs)
    d.rounded_rectangle((cx - w / 2 - 12, y + 20, cx + w / 2 + 12, y + 54), 7, fill=TINTA)
    d.text((cx, y + 37), 'EXEMPLO', font=fs, fill='white', anchor='mm')
    yy = y + 60
    for l in ls: d.text((cx, yy + t // 2), l, font=f, fill=TINTA, anchor='mm'); yy += t
    for l in lr: d.text((cx, yy + tr // 2 + 4), l, font=fr, fill=TINTA, anchor='mm'); yy += round(tr * 1.2)

def logo(d, x, y, t=56):
    k = t / 64; r = lambda *c: tuple(c_ * k + (x if i % 2 == 0 else y) for i, c_ in enumerate(c))
    d.rounded_rectangle(r(0, 0, 64, 64), 16 * k, fill='#F5F8F2')
    d.ellipse(r(10.5, 11.5, 23.5, 24.5), fill='#8AB497')
    for c, cor in (((12, 38, 22, 48), '#74A481'), ((27, 32, 37, 48), '#3F7F52'), ((42, 27, 52, 48), '#1F6B35')): d.rounded_rectangle(r(*c), 3 * k, fill=cor)
    d.line(r(47, 28, 47, 12), fill='#1F6B35', width=round(2.6 * k))
    d.pieslice(r(36, 5, 58, 27), 180, 270, fill='#1F6B35'); d.pieslice(r(38, 1, 62, 20), 270, 360, fill='#1F6B35')
    d.line(r(6, 52, 58, 52), fill='#1F6B35', width=round(4 * k)); d.line(r(9, 58, 55, 58), fill='#74A481', width=round(3.5 * k))

def pagina(p):
    im = Image.new('RGB', (L, A), CLARO); d = ImageDraw.Draw(im)
    pec = p['secao'] == 'pecuaria'; cor = COURO if pec else MATA
    fx = 690
    im.paste(foto('boiada.webp', .36, L - fx) if pec else foto('colheita.webp', .74, L - fx), (fx, 0))
    d.rectangle((0, 0, fx, 96), fill=MATA)
    logo(d, 48, 20); d.text((120, 48), 'Contas do Campo', font=leitura(34, 700), fill='white', anchor='lm')
    f, ls, t = cabe(d, p['h1'], placa, fx - 96, 300, 104, 56)
    y = 136
    for l in ls: d.text((48, y), l, font=f, fill=cor); y += round(t * 1.02)
    y += 26
    fr = leitura(33)
    for l in quebra(d, p['resumo'], fr, fx - 96): d.text((48, y), l, font=fr, fill=APOIO); y += 43
    d.text((48, A - 60), 'contasdocampo.com.br · grátis', font=leitura(29, 700), fill=cor)
    if p.get('num'): brinco(im, (fx + L) // 2, 318, 400, p['num'], p['rot'])
    cred = 'Foto: Juliana e Mariana Amorim/Unsplash' if pec else 'Foto recortada: Roosevelt Pinheiro/ABr, CC BY 3.0 BR'
    fc = leitura(19); w = d.textlength(cred, font=fc)
    d.rectangle((L - w - 20, A - 32, L, A), fill='#13201A'); d.text((L - 10, A - 16), cred, font=fc, fill='white', anchor='rm')
    dest = EST / 'og' / f"{p['slug'] or 'inicio'}.jpg"
    im.save(dest, quality=80, optimize=True, progressive=True)
    return dest.stat().st_size

if __name__ == '__main__':
    (EST / 'og').mkdir(exist_ok=True)
    tam = [pagina(p) for p in json.loads(sys.stdin.buffer.read().decode('utf-8'))]
    print(f'{len(tam)} imagens, de {min(tam) // 1024} a {max(tam) // 1024} KB')
