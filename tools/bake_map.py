#!/usr/bin/env python3
"""(--exact: wersja bez filtrów, patrz niżej)
Zamienia ślad GPX na mapę gry:
  python3 tools/bake_map.py slad.gpx assets/maps/nazwa.json "Nazwa" [--reverse]
--reverse odwraca kierunek (np. dojazd pod górę -> zjazd).
Teren: kafelki wysokości Terrarium (AWS). Gra ma oś prostą (s w dół, d w bok), więc zakręty są
"prostowane": kąt względem uśrednionego kierunku trasy jest miękko ograniczony (nawrotki ~180° stają się ostrymi zakrętami).
Siatka terenu jest próbkowana w prawdziwych współrzędnych wzdłuż tej obróconej osi."""
import sys,re,math,json,base64,subprocess,io
import numpy as np
from PIL import Image
gpx,out,name=sys.argv[1],sys.argv[2],sys.argv[3]
REV="--reverse" in sys.argv
def opt(k,d):
    for a in sys.argv:
        if a.startswith('--'+k+'='):return float(a.split('=')[1])
    return d
EXACT="--exact" in sys.argv
PLAY="--play" in sys.argv  # jezdność: lekkie wygładzenie zachowujące kształt trasy (parametry: --sxy --sth --phi --sz --scx)
SXY,STH,SZ,SCX=opt('sxy',2.5),opt('sth',4.0),opt('sz',9.0),opt('scx',2.0);
PHI=opt('phi',1.05)  # maks. odchylenie kierunku od osi gry (rad)
pts=[(float(a),float(b),float(c)) for a,b,c in re.findall(r'<trkpt lat="([\d.\-]+)" lon="([\d.\-]+)">\s*<ele>([\d.\-]+)</ele>',open(gpx,encoding='utf8').read())]
if REV:pts=pts[::-1]
lat0,lon0=pts[0][0],pts[0][1];ky=110574.;kx=111320.*math.cos(math.radians(lat0))
E=np.array([[(p[1]-lon0)*kx,(p[0]-lat0)*ky] for p in pts]);ele=np.array([p[2] for p in pts])
def gs(a,sig):
    k=int(sig*3);x=np.arange(-k,k+1);w=np.exp(-x**2/(2*sig**2));w/=w.sum()
    p=np.pad(a,k,mode='edge');return np.convolve(p,w,'valid')
seg=np.hypot(*np.diff(E,axis=0).T);arc=np.concatenate([[0],np.cumsum(seg)])
keep=np.concatenate([[True],seg>.05]);E=E[keep];ele=ele[keep];arc=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(E,axis=0).T))])
A=float(arc[-1]);aa=np.arange(0,A,1.0)
X=np.interp(aa,arc,E[:,0]) if EXACT else gs(np.interp(aa,arc,E[:,0]),SXY);Y=np.interp(aa,arc,E[:,1]) if EXACT else gs(np.interp(aa,arc,E[:,1]),SXY)
def med(a,k):
    h=k//2;p=np.pad(a,h,mode='edge');return np.array([np.median(p[i:i+k]) for i in range(len(a))])
Z=np.interp(aa,arc,ele) if EXACT else gs(med(np.interp(aa,arc,ele),21),SZ)   # mediana usuwa skoki GPS, potem wygładzenie
th=np.unwrap(np.arctan2(np.gradient(Y),np.gradient(X)))
if not EXACT:th=gs(th,STH)
ref=gs(th,120.0)
phi=np.clip(th-ref,-1.45,1.45) if EXACT else PHI*np.tanh((th-ref)/PHI)
if EXACT:print('zakręty przycięte do +-83 stopni względem osi:',round(float((np.abs(th-ref)>1.45).mean()*100),1),'% trasy; maks. odchylenie',round(float(np.degrees(np.abs(th-ref).max())),1),'stopni')       # kierunek w grze względem osi s (+ = w lewo)
psi=th-phi                          # kierunek osi gry w świecie rzeczywistym
sg=np.cumsum(np.cos(phi))-np.cos(phi[0]);cxa=-np.cumsum(np.sin(phi))+np.sin(phi[0])
L=float(sg[-1]);ss=np.arange(0,int(L)+1,1.0)
cx_s=np.interp(ss,sg,cxa);ele_s=np.interp(ss,sg,Z);a_s=np.interp(ss,sg,aa)
if not EXACT:
    for i in range(1,len(ele_s)):ele_s[i]=min(ele_s[i],ele_s[i-1]+.10)   # podjazdy ograniczone do 10% (zjazd w grze)
    ele_s=gs(ele_s,6.0)
    cx_s=gs(cx_s,SCX)
# kafelki wysokości
Zt=14
def tile(la,lo):
    n=2**Zt;return (np.asarray(lo)+180)/360*n,(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n
SM,DM,GS=70,66,2.0
def realpos(s,d):
    """prawdziwe (wschód,północ) punktu gry (s,d)"""
    a=np.clip(np.interp(s,sg,aa),0,aa[-1]);i=int(min(len(aa)-1,round(a)));ps=psi[i]
    base=np.array([X[i],Y[i]]);dirv=np.array([math.cos(ps),math.sin(ps)]);right=np.array([math.sin(ps),-math.cos(ps)])
    extra=(s-L) if s>L else (s if s<0 else 0.0)
    return base[None,:]+dirv[None,:]*extra+right[None,:]*np.asarray(d)[:,None]
s0=-SM;nS=int((L+200-s0)/GS)+1;d0=-DM;nD=int(2*DM/GS)+1
S_=s0+np.arange(nS)*GS;D_=d0+np.arange(nD)*GS
P=np.concatenate([realpos(s,D_) for s in S_[::8]])
la=lat0+P[:,1]/ky;lo=lon0+P[:,0]/kx
tx,ty=tile(la,lo)
xs=range(int(tx.min())-1,int(tx.max())+2);ys=range(int(ty.min())-1,int(ty.max())+2)
dem=np.zeros((len(ys)*256,len(xs)*256))
for j,t_y in enumerate(ys):
    for i,t_x in enumerate(xs):
        raw=subprocess.run(['curl','-sS','-m','40',f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Zt}/{t_x}/{t_y}.png'],capture_output=True,check=True).stdout
        a=np.array(Image.open(io.BytesIO(raw)).convert('RGB')).astype(float)
        dem[j*256:(j+1)*256,i*256:(i+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def demat(la,lo):
    fx,fy=tile(la,lo);px=(fx-xs[0])*256-.5;py=(fy-ys[0])*256-.5
    x=np.clip(px,0,dem.shape[1]-1.001);y=np.clip(py,0,dem.shape[0]-1.001);i=x.astype(int);j=y.astype(int);u=x-i;v=y-j
    return dem[j,i]*(1-u)*(1-v)+dem[j,i+1]*u*(1-v)+dem[j+1,i]*(1-u)*v+dem[j+1,i+1]*u*v
grid=np.zeros((nS,nD))
for i,s in enumerate(S_):
    p=realpos(s,D_);h=demat(lat0+p[:,1]/ky,lon0+p[:,0]/kx);grid[i]=h-h[nD//2]
q=np.round(grid*10).astype(np.int16)
data={'name':name,'lat0':lat0,'lon0':lon0,'length':round(L,1),'cx':[round(float(x),2) for x in cx_s],'ele':[round(float(x-ele_s[0]),2) for x in ele_s],
 'grid':{'s0':s0,'ds':GS,'d0':d0,'dd':GS,'nS':nS,'nD':nD,'h':base64.b64encode(q.tobytes()).decode()}}
json.dump(data,open(out,'w'),separators=(',',':'))
sl=np.gradient(cx_s)
print('długość trasy',round(A),'m, długość w grze',round(L),'m, spadek',round(float(ele_s[0]-ele_s[-1])),'m')
print('kąt względem osi: maks',round(float(np.degrees(np.arctan(np.abs(sl).max()))),1),'°, rozstęp bocznie',round(float(cx_s.min())),round(float(cx_s.max())),'m; siatka',nS,nD,round(grid.min()),round(grid.max()),'m; plik',len(json.dumps(data))//1024,'KB')
