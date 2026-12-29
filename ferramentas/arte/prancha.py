# Desenha arte/prancha.webp: todas as peças da biblioteca com o nome embaixo, para olhar antes de criar outra.
import json,os,unicodedata
from PIL import Image,ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
cat=json.load(open('arte/catalogo.json',encoding='utf8'));C,L,N=190,170,8;linhas=[]
for g in sorted({e['grupo'] for e in cat}):
    q=[e for e in cat if e['grupo']==g];linhas.append((g,None));linhas+=[(None,q[i:i+N]) for i in range(0,len(q),N)]
H=sum(34 if g else L for g,_ in linhas);s=Image.new('RGB',(C*N,H),'#3a3180');d=ImageDraw.Draw(s);y=0
sem=lambda t:unicodedata.normalize('NFD',t).encode('ascii','ignore').decode()
for g,q in linhas:
    if g:
        d.rectangle((0,y,C*N,y+30),fill='#160f30');d.text((12,y+4),sem(g).upper(),fill='#ffc23c',font_size=20);y+=34;continue
    for i,e in enumerate(q):
        a=Image.open('arte/'+e['arquivos'][0]).convert('RGBA');a.thumbnail((C-24,L-44));s.paste(a,(i*C+(C-a.width)//2,y+6+(L-44-a.height)),a);n=len(e['arquivos']);d.text((i*C+C/2,y+L-24),e['id']+(f' x{n}' if n>1 else ''),fill='#f3ecff',font_size=15,anchor='mm')
    y+=L
s.save('arte/prancha.webp',quality=86);print(len(cat),'peças')
