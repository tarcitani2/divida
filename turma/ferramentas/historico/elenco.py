import cv2,numpy as np,sys
R='/mnt/user-data/uploads/BancoImobiliario/client/art/fichas_hd/'
N=['tarcitani','juninho','lucas','vitor','matheus','suzu','baiano','stone','chines']
INK=np.array([48,15,22],np.float32) # BGR
def ler(p):
    i=cv2.imread(p,cv2.IMREAD_UNCHANGED).astype(np.float32);a=i[...,3:]/255;return i[...,:3]*a+INK*(1-a),a[...,0]
def suav(p,a,b):t=np.clip((p-a)/(b-a),0,1);return t*t*(3-2*t)
def cabecao(rgb,al,n):
    H,W=al.shape
    # sombra do chão
    lum=rgb.max(2);y0=int(H*.925);cor=((lum>95)&(al>.5)).astype(np.uint8);cor[:y0]=0;cor=cv2.morphologyEx(cor,cv2.MORPH_CLOSE,np.ones((31,61)));cor=cv2.dilate(cor,np.ones((15,17)));al=al.copy();al[y0:]*=cor[y0:]
    # queixo e eixo do pescoço: linha mais estreita entre 9% e 20% da altura
    larg=[(al[y]>.5).sum() for y in range(int(H*.10),int(H*.17))];yp=int(H*.10)+int(np.argmin(larg));xs=np.where(al[yp]>.5)[0];xc=xs.mean()
    # escala por linha: cabeça grande, transição no pescoço, corpo e pernas mais curtos
    y=np.arange(H,dtype=np.float32);k=2.15-1.02*suav(y,yp-H*.012,yp+H*.05);sy=np.where(y<yp,2.15,k);sy=np.where(y>H*.45,1.13-.33*suav(y,H*.45,H*.6),sy)
    Y=np.concatenate([[0],np.cumsum(sy)]);HH=int(Y[-1]);yi=np.interp(np.arange(HH),Y[:-1],y);kx=np.interp(yi,y,np.where(y<yp,2.15,k));WW=int(W*1.45);cx=WW/2+(xc-W/2)*1.1
    mx=((np.arange(WW)[None]-cx)/kx[:,None]+xc).astype(np.float32);my=np.repeat(yi[:,None],WW,1).astype(np.float32)
    f=lambda i,b:cv2.remap(i,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=b)
    return f(rgb,INK.tolist()),np.clip(f(al.astype(np.float32),0),0,1),int(yp*2.15)
def grade(c): # cor de noite, sem apagar
    b,g,r=c/255;l=(max(c)+min(c))/510;v=np.array([r,g,b])
    v=np.clip((l+(v-l)*1.12),0,1);t=.13+.12*(1-l);v=v*(1-t)+np.array([.25,.18,.62])*t;return (v[::-1]*255)
def estilo(rgb,al,k=11,esp=6,peq=60,corte=None):
    # corte = linha do queixo: acima dela, traço fino; abaixo, roupa lisa
    H=al.shape[0];yy=np.arange(H,dtype=np.float32)[:,None];cab=np.ones((H,1),np.float32) if corte is None else 1-suav(yy,corte-10,corte+70)
    u0=np.clip(rgb,0,255).astype(np.uint8)
    if corte is not None:
        g=cv2.GaussianBlur(rgb,(0,0),4);pass
    u=cv2.bilateralFilter(u0,7,26,5);v=u0
    for _ in range(7):v=cv2.bilateralFilter(v,11,42,9)
    if corte is None:
        for _ in range(3):u=cv2.bilateralFilter(u,9,34,7)
    u=(u*cab[...,None]+v*(1-cab[...,None])).astype(np.uint8)
    L=cv2.cvtColor(u,cv2.COLOR_BGR2LAB).astype(np.float32);m=al>.5;P=L[m]
    rng=np.random.RandomState(3);am=P[rng.choice(len(P),min(60000,len(P)),False)];cv2.setRNGSeed(4)
    _,_,C=cv2.kmeans(am*np.array([.85,1.25,1.25],np.float32),k,None,(3,40,.3),4,cv2.KMEANS_PP_CENTERS)
    F=L.reshape(-1,3)*np.array([.85,1.25,1.25],np.float32);D=((F[:,None]-C[None])**2).sum(2);lb=D.argmin(1).reshape(L.shape[:2]).astype(np.int32)
    if corte is not None: # cor só de roupa não entra no rosto
        tp=np.where(m.any(1))[0][0];cima=(yy<corte-40)&(yy>tp+.62*(corte-tp))&m;nc=np.bincount(lb[cima],minlength=k);nt=np.bincount(lb[m],minlength=k);crm=(C/np.array([.85,1.25,1.25]))[:,1]-128;so=(nc<.06*nt)&(crm>45);D2=D.reshape(L.shape[0],L.shape[1],-1).copy();D2[...,so]=1e9;lb=np.where(cima,D2.argmin(2),lb).astype(np.int32)
    cr=cv2.cvtColor(np.clip(C/np.array([.85,1.25,1.25]),0,255).astype(np.uint8)[None],cv2.COLOR_LAB2BGR)[0].astype(np.float32);lum=cr@np.array([.114,.587,.299])
    esc=lum<46;p=int(np.argmin(lum))
    for i in range(k):
        if esc[i]:lb[lb==i]=p
    lb[~m]=p
    for i in range(k): # tira risquinhos soltos
        c,l,st,_=cv2.connectedComponentsWithStats((lb==i).astype(np.uint8),connectivity=4)
        if c<2:continue
        lim=np.where((corte is None)|(st[1:,1]<(corte or 0)),peq,peq*5);rm=np.where(st[1:,4]<lim)[0]+1
        if len(rm):
            mm=np.isin(l,rm);viz=cv2.medianBlur(lb.astype(np.uint8),9);lb[mm]=viz[mm]
    best=None
    for i in range(k):
        f=(lb==i).astype(np.float32);q=cv2.GaussianBlur(f,(0,0),1.5)*cab+cv2.GaussianBlur(f,(0,0),3.0)*(1-cab)
        if best is None:best=q;o=np.zeros_like(lb)
        else:
            w=q>best;o[w]=i;best=np.maximum(best,q)
    pal=np.array([INK if i==p else grade(cr[i]) for i in range(k)]);img=pal[o].astype(np.float32);img=cv2.GaussianBlur(img,(0,0),.8)
    ch=(cv2.GaussianBlur((al>.5).astype(np.float32),(0,0),2.2)>.5).astype(np.float32);d=lambda r:cv2.GaussianBlur(cv2.dilate(ch,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2)),(0,0),1.6)
    mi=cv2.GaussianBlur((al>.5).astype(np.float32),(0,0),1.6);t=np.clip((mi-.4)/.2,0,1)[...,None];ink=np.clip((d(esp)-.4)/.2,0,1)[...,None];lil=np.clip((d(int(esp*1.9))-.4)/.2,0,1)[...,None]
    LI=np.array([240,191,205],np.float32);im=LI*(1-ink)+(INK*(1-t)+img*t)*ink;return np.dstack([im,lil*255]).clip(0,255).astype(np.uint8)
pad=lambda i,a,p:(cv2.copyMakeBorder(i,p,p,p,p,cv2.BORDER_CONSTANT,value=INK.tolist()),cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_CONSTANT,value=0))
if __name__=='__main__':
    for n in (sys.argv[1:] or N):
        i,a=ler(R+n+'/body.png');i,a,c=cabecao(i,a,n);i,a=pad(i,a.astype(np.float32),24);o=estilo(i,a,14,8,45,c+24);ys,xs=np.where(o[...,3]>20);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite(f'elenco/{n}_corpo.png',o)
        for e in['calm','smug','shock','rage']:
            i,a=ler(R+n+f'/{e}.png');i,a=pad(i,a.astype(np.float32),24);o=estilo(i,a,12,7,70);cv2.imwrite(f'elenco/{n}_{e}.png',o)
        print(n,flush=True)
