# Monta turma/pacote/folha.webp e folha.json, no formato de src/contratos/turma.ts. Uso: python turma/ferramentas/monta-pacote.py
from PIL import Image
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

ALTURA = 440                      # pixels de cada pessoa na folha
UNIDADES = 121                    # altura de uma pessoa no esqueleto do jogo
CARAS = {'sorriso': 'calm', 'riso': 'smug', 'oh': 'shock', 'triste': 'rage'}
ARTE = {'gustavo': 'tarcitani'}   # quando o arquivo tem outro nome
# manga: até onde cobre (1 = cotovelo, 2 = punho), grossura e cor da barra
MANGA = {'gustavo': (.95, 8.6, None), 'juninho': (.95, 8.6, '#e3d2b0'), 'lucas': (2, 8.4, None), 'vitor': (.95, 8.6, None), 'matheus': (.95, 8.8, '#dfcb9d'),
         'suzu': (1.55, 9.2, '#b57a4c'), 'baiano': (.95, 8.8, None), 'stone': (2, 8.4, '#ded9d6'), 'chines': (2, 9.4, '#2e2f58')}

# a cabeça vista de trás, na plateia
NUCA = {'gustavo':dict(a=20,b=21,cachos=8,fundo=.17,marcas=[]),'juninho':dict(a=18.5,b=19,cachos=11,fundo=.24,marcas=[]),'lucas':dict(a=16.5,b=18.5,cachos=12,fundo=.15,marcas=[]),'vitor':dict(a=20.5,b=20,cachos=6,fundo=.1,marcas=['tufo']),'matheus':dict(a=17,b=16.5,cachos=12,fundo=.13,marcas=['raspado']),
        'suzu':dict(a=18.5,b=20,cachos=8,fundo=.25,marcas=['brinco']),'baiano':dict(a=25,b=24.5,cachos=11,fundo=.27,marcas=[]),'stone':dict(a=17.5,b=16,cachos=8,fundo=.18,marcas=['raspado']),'chines':dict(a=18,b=20.5,cachos=17,fundo=.15,marcas=['capuz'])}

bracos = json.load(open('ferramentas/bracos.json', encoding='utf-8'))
turma = json.load(open('personagens.json', encoding='utf-8'))
recortes, corpos = [], {}
for p in turma:
    id = p['id']; nome = ARTE.get(id, id)
    imagens = {c: Image.open(f'arte/{nome}_s_{e}.webp').convert('RGBA') for c, e in CARAS.items()}
    caixas = [i.getbbox() for i in imagens.values()]
    x0, y0, x1, y1 = min(c[0] for c in caixas), min(c[1] for c in caixas), max(c[2] for c in caixas), max(c[3] for c in caixas)
    k = ALTURA / (y1 - y0)
    menores = {c: i.crop((x0, y0, x1, y1)).resize((round((x1 - x0) * k), ALTURA), Image.LANCZOS) for c, i in imagens.items()}
    # o meio dos pés é a âncora
    pes = menores['sorriso'].getchannel('A').crop((0, int(ALTURA * .93), menores['sorriso'].width, ALTURA)).point(lambda v: 255 if v > 128 else 0).getbbox()
    meio = (pes[0] + pes[2]) / 2
    u = UNIDADES / ALTURA
    b = bracos[nome]; cobre, grossura, barra = MANGA[id]
    corpos[id] = {'escala': round(u, 5), 'ombros': [[round(((x - x0) * k - meio) * u, 2), round(((y - 42 - y0) * k - ALTURA) * u, 2)] for x, y in b['S']],
                  'manga': b['manga'], 'pele': b['pele'], 'cobre': cobre, 'grossura': grossura, 'busto': .42, 'nuca': NUCA[id], **({'barra': barra} if barra else {})}
    recortes += [(f'{id}-{c}', i, meio / i.width) for c, i in menores.items()]

LARGURA = 2048
frames, x, y = {}, 2, 2
for nome, i, ax in recortes:
    if x + i.width + 2 > LARGURA: x, y = 2, y + ALTURA + 4
    frames[nome] = {'frame': {'x': x, 'y': y, 'w': i.width, 'h': ALTURA}, 'anchor': {'x': round(ax, 4), 'y': 1}, 'imagem': i}
    x += i.width + 4
folha = Image.new('RGBA', (LARGURA, y + ALTURA + 2))
for f in frames.values(): folha.paste(f.pop('imagem'), (f['frame']['x'], f['frame']['y']))
os.makedirs('pacote', exist_ok=True)
folha.save('pacote/folha.webp', quality=86, method=6)
json.dump({'frames': frames, 'meta': {'image': 'folha.webp', 'scale': '1', 'size': {'w': folha.width, 'h': folha.height}}, 'corpos': corpos}, open('pacote/folha.json', 'w', encoding='utf-8'))
print(folha.size, os.path.getsize('pacote/folha.webp') // 1000, 'KB,', len(corpos), 'pessoas')
