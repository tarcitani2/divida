import cv2,numpy as np,sys,json
from elenco import *
EX=['calm','smug','shock','rage']
CORPO=dict(tarcitani=(165,142,292,185),juninho=(635,180,752,200),lucas=(1143,160,1258,180),vitor=(1638,172,1768,185),matheus=(137,520,270,560),suzu=(639,555,755,557),baiano=(1162,510,1275,540),stone=(1660,500,1783,545),chines=(140,925,262,935))
CAB=dict(
tarcitani=[(193,190,386,205),(662,170,822,185),(1180,165,1347,185),[(1650,8),(1680,60),(1692,88),(1706,120),(1745,155),(1785,185),(1815,196),(1840,170),(1862,125),(1880,85),(1895,45),(1960,8)]],
juninho=[(198,538,376,578),(640,530,808,580),(1180,545,1350,585),(1672,540,1845,585)],
lucas=[(212,870,385,940),(650,880,815,925),(1200,885,1365,920),(1682,880,1835,930)],
vitor=[(195,178,365,215),(645,180,795,200),(1178,200,1335,220),(1668,180,1830,200)],
matheus=[(205,500,395,565),(672,485,845,550),(1175,485,1352,545),[(1660,358),(1700,432),(1712,455),(1735,490),(1775,520),(1810,543),(1845,545),(1868,515),(1890,470),(1910,420),(1940,358)]],
suzu=[(230,850,390,880),(683,830,825,885),(1200,850,1372,885),(1712,832,1845,890)],
baiano=[(230,165,370,205),(675,155,808,215),(1232,190,1372,215),(1722,165,1860,205)],
stone=[(193,515,398,550),(668,490,835,545),(1180,490,1355,535),[(1645,358),(1668,400),(1686,412),(1697,450),(1716,488),(1750,525),(1800,564),(1826,545),(1862,490),(1890,425),(1912,358)]],
chines=[(208,830,375,865),(676,835,845,875),(1180,830,1340,860),[(1640,708),(1655,750),(1680,780),(1693,815),(1730,845),(1770,875),(1800,895),(1830,870),(1865,825),(1890,770),(1920,708)]])
def dist(X,Y,L,Rr,esq,dir_): # >0 acima da linha (cabeça)
    xs=[L[0]-1000,L[0],Rr[0],Rr[0]+1000];ys=[L[1]-1000*esq,L[1],Rr[1],Rr[1]-1000*dir_]
    return np.interp(X[0],xs,ys).astype(np.float32)[None]-Y
def corpo(n):
    k=N.index(n);i,a=ler(R+n+'/body.png');i,a,yq=cabecao(i,a,n);xs=np.where(a[yq]>.5)[0];x0=xs.min()-150;Y0=yq-160;p=CORPO[n];ox,oy=(k%4)*500,(k//4)*380
    f=lambda x,y:np.array([x0+(x-ox)/490*600,Y0+(y-oy)/490*600]);return i,a.astype(np.float32),f(p[0],p[1]),f(p[2],p[3])
def monta(n,e,C):
    i,a,L,Q=C;T,B=420,260;i=cv2.copyMakeBorder(i,T,0,B,B,cv2.BORDER_CONSTANT,value=INK.tolist());a=cv2.copyMakeBorder(a,T,0,B,B,cv2.BORDER_CONSTANT,value=0);L=L+[B,T];Q=Q+[B,T]
    H,W=a.shape;X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));topo=np.where((a>.5).any(1))[0][0];ym=(L[1]+Q[1])/2
    db=dist(X,Y,L,Q,.2 if n=='baiano' else .9,.5)
    h,ha=ler(R+n+f'/{e}.png');ha=ha.astype(np.float32);hh,hw=ha.shape;k=N.index(n);j=EX.index(e);ox,oy=j*500,(k%3)*350;g=lambda x,y:np.array([(x-ox)/490*hw,int(hh*.45)+(y-oy)/490*hw]);P=CAB[n][j];ht=np.where((ha>.5).any(1))[0][0]
    HX,HY=np.meshgrid(np.arange(hw,dtype=np.float32),np.arange(hh,dtype=np.float32))
    if isinstance(P,tuple):
        l,r=g(P[0],P[1]),g(P[2],P[3]);s=(ym-topo)/((l[1]+r[1])/2-ht);hm=suav(dist(HX,HY,l,r,.3 if n=='baiano' else 1.1,.15),-9,9)
        # perto da linha segue o pescoço do corpo; longe dela, só escala
        c=(L+Q)/2;ch=(l+r)/2;w=1-suav(db,0,130)
        ax=(r[0]-l[0])/(Q[0]-L[0]);sh=((r[1]-l[1])-(Q[1]-L[1])/s)/(Q[0]-L[0])
        dx,dy=X-c[0],Y-c[1];lim=np.clip(dx,L[0]-c[0]-40,Q[0]-c[0]+40)
        sx=ch[0]+dx/s+w*(ax-1/s)*lim;sy=ch[1]+dy/s+w*sh*lim
        o=cv2.remap(h,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderValue=INK.tolist());oa=cv2.remap(ha*hm,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_LINEAR);qx=0
    else:
        pg=np.array([g(ox-300,oy-2000),g(ox-300,oy+8)]+[g(*q) for q in P]+[g(ox+900,oy+8),g(ox+900,oy-2000)]);qx=pg[2:-2][np.argmax(pg[2:-2][:,1])];s=(ym-topo)*.98/(qx[1]-ht);hm=np.zeros((hh,hw),np.float32);cv2.fillPoly(hm,[pg.astype(np.int32)],1);hm=cv2.GaussianBlur(hm,(0,0),1.5)
        c=np.array([(L[0]+Q[0])/2+22,ym+34]);o=cv2.remap(h,(qx[0]+(X-c[0])/s).astype(np.float32),(qx[1]+(Y-c[1])/s).astype(np.float32),cv2.INTER_LINEAR,borderValue=INK.tolist());oa=cv2.remap(ha*hm,(qx[0]+(X-c[0])/s).astype(np.float32),(qx[1]+(Y-c[1])/s).astype(np.float32),cv2.INTER_LINEAR)
        # pescoço do corpo continua por trás do queixo
        pele=np.median(i[int(ym)-12:int(ym)+4,int(c[0])-25:int(c[0])+5].reshape(-1,3),0);q=np.array([[L[0],L[1]+6],[L[0],L[1]-60],[Q[0]-22,Q[1]-62],[Q[0],Q[1]+6]],np.int32);m1=np.zeros((H,W),np.float32);cv2.fillPoly(m1,[q],1);m0=cv2.dilate(m1,np.ones((9,13)))*(db>0);i=np.where(m0[...,None]>0,INK,i);i=np.where((m1*(db>0))[...,None]>0,pele,i).astype(np.float32);a=np.maximum(a*(db<=0),m0);db=np.where(m0>0,-50,db)
    bm=suav(-db,-9,9)*a
    oa=np.clip(oa,0,1);out=o*oa[...,None]+i*(1-oa[...,None])*1.0;al=np.maximum(oa,bm);return out.astype(np.float32),al.astype(np.float32),int(ym),(L,Q)
if __name__=='__main__':
    J={}
    for n in (sys.argv[1:] or N):
        C=corpo(n)
        for e in EX:
            o,a,y,LQ=monta(n,e,C);cv2.imwrite(f'elenco/{n}_c_{e}.png',estilo(o,a,15,8,45,y+20))
        J[n]=dict(H=o.shape[0],W=o.shape[1],y=y,L=LQ[0].tolist(),R=LQ[1].tolist());print(n,flush=True)
    json.dump(J,open('elenco/medidas.json','w'))
