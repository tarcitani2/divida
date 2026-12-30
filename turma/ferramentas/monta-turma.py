# Junta as imagens da turma numa folha só. Saída: turma/referencia/tudo-junto/turma.webp e turma.js
from PIL import Image
import numpy as np,json,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
BR=json.load(open('turma/ferramentas/bracos.json'));N=['tarcitani','juninho','lucas','vitor','matheus','suzu','baiano','stone','chines'];A=460;J=[];pe=[]
for n in N:
    I=[Image.open(f'turma/arte/{n}_c_{e}.webp') for e in['calm','smug','shock','rage']]+[Image.open(f'turma/arte/{n}_s_{e}.webp') for e in['calm','smug','shock','rage']];B=[i.getbbox() for i in I];b=(min(q[0] for q in B),min(q[1] for q in B),max(q[2] for q in B),max(q[3] for q in B));k=A/(b[3]-b[1])
    R=[i.crop(b).resize((round((b[2]-b[0])*k),A),Image.LANCZOS) for i in I];a=np.array(R[0])[...,3]
    f=np.where(a[int(A*.93):].max(0)>128)[0];cx=(f.min()+f.max())/2;m=[]
    for y in range(int(A*.80),int(A*.99)):
        o=a[y]>60;xs=np.where(o)[0];g=np.where(~o[xs.min():xs.max()])[0]+xs.min();m.append(set(g.tolist()))
    ok=set.intersection(*m) if all(m) else set();corte=int(np.median(list(ok))) if ok else int(np.median([np.median(list(q)) for q in m if q]))
    J.append([R[0].width,round(cx),corte,[[round((x-b[0])*k,1),round((y-42-b[1])*k,1)] for x,y in BR[n]['S']],BR[n]['manga'],BR[n]['pele']]);print(n,J[-1],len(ok));pe.append(R)
w=max(j[0] for j in J)+4;s=Image.new('RGBA',(w*9,(A+4)*8))
for i,R in enumerate(pe):
    for j,r in enumerate(R):s.paste(r,(i*w+2,j*(A+4)+2))
s.save('turma/referencia/tudo-junto/turma.webp',quality=82,method=6);print(s.size)
C=['#6f86b8','#de3444','#5f8a78','#e09a2c','#2f8a78','#d79a5a','#efe0d2','#a184c4','#4a62c0'];NO=['Gustavo','Juninho','Lucas','Vitor','Matheus','Suzu','Baiano','Stone','Chinês']
json.dump([[a,b]+j for a,b,j in zip(NO,C,J)],open('turma/ferramentas/turma.json','w'),ensure_ascii=False);json.dump(dict(w=w,a=A),open('turma/ferramentas/atlas.json','w'))

t=open('turma/ferramentas/turma-base.js').read().replace('@W',str(w)).replace('@A',str(A)).replace('@LISTA',open('turma/ferramentas/turma.json').read());open('turma/referencia/tudo-junto/turma.js','w').write(t)
