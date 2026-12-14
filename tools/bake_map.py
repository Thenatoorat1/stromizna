#!/usr/bin/env python3
"""Zamienia ślad GPX na mapę gry: python3 tools/bake_map.py ślad.gpx assets/maps/nazwa.json "Nazwa"
Teren: kafelki wysokości Terrarium (AWS). Wynik: oś trasy cx(s), wysokość trasy, siatka terenu wokół (s,d)."""
import sys,re,math,json,base64,subprocess,io
import numpy as np
from PIL import Image
gpx,out,name=sys.argv[1],sys.argv[2],sys.argv[3]
pts=[(float(a),float(b),float(c)) for a,b,c in re.findall(r'<trkpt lat="([\d.\-]+)" lon="([\d.\-]+)">\s*<ele>([\d.\-]+)</ele>',open(gpx,encoding='utf8').read())]
lat0,lon0=pts[0][0],pts[0][1];ky=110574.;kx=111320.*math.cos(math.radians(lat0))
E=np.array([[(p[1]-lon0)*kx,(p[0]-lat0)*ky] for p in pts]);ele=np.array([p[2] for p in pts])
u=E[-1]-E[0];u/=np.linalg.norm(u);v=np.array([u[1],-u[0]])  # v = w prawo patrząc wzdłuż trasy
S=E@u;Lat=E@v
S=np.maximum.accumulate(S)  # monotonicznie
L=float(S[-1])
def gs(a,sig):
    k=int(sig*3);x=np.arange(-k,k+1);w=np.exp(-x**2/(2*sig**2));w/=w.sum()
    p=np.pad(a,k,mode='edge');return np.convolve(p,w,'valid')
ss=np.arange(0,int(L)+1,1.0)
lat_s=gs(np.interp(ss,S+np.arange(len(S))*1e-6,Lat),4.0)
ele_s=gs(np.interp(ss,S+np.arange(len(S))*1e-6,ele),7.0)
# kafelki wysokości
Z=14
def tile(la,lo):
    n=2**Z;return (np.asarray(lo)+180)/360*n,(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n
SM,DM=70,66   # margines przed startem / za metą; połowa szerokości siatki
corners=[]
for s in (-SM,L+200):
    for d in (-DM-60,DM+60):
        e=E[0]+u*s+v*(float(np.interp(min(max(s,0),L),ss,lat_s))+d);corners.append((lat0+e[1]/ky,lon0+e[0]/kx))
x0=min(float(tile(*c)[0]) for c in corners);x1=max(float(tile(*c)[0]) for c in corners);y0=min(float(tile(*c)[1]) for c in corners);y1=max(float(tile(*c)[1]) for c in corners)
xs=range(int(x0),int(x1)+1);ys=range(int(y0),int(y1)+1)
dem=np.zeros((len(ys)*256,len(xs)*256))
for j,ty in enumerate(ys):
    for i,tx in enumerate(xs):
        raw=subprocess.run(['curl','-sS','-m','40',f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png'],capture_output=True,check=True).stdout
        a=np.array(Image.open(io.BytesIO(raw)).convert('RGB')).astype(float)
        dem[j*256:(j+1)*256,i*256:(i+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def demat(la,lo):
    fx,fy=tile(la,lo);px=(fx-xs[0])*256-.5;py=(fy-ys[0])*256-.5
    x=np.clip(px,0,dem.shape[1]-1.001);y=np.clip(py,0,dem.shape[0]-1.001);i=x.astype(int);j=y.astype(int);tx=x-i;ty=y-j
    return dem[j,i]*(1-tx)*(1-ty)+dem[j,i+1]*tx*(1-ty)+dem[j+1,i]*(1-tx)*ty+dem[j+1,i+1]*tx*ty
GS=2.0;s0=-SM;nS=int((L+200-s0)/GS)+1;d0=-DM;nD=int(2*DM/GS)+1
S_=s0+np.arange(nS)*GS;D_=d0+np.arange(nD)*GS
grid=np.zeros((nS,nD))
for i,s in enumerate(S_):
    c=float(np.interp(min(max(s,0),L),ss,lat_s))
    e=E[0][None,:]+u[None,:]*s+v[None,:]*(c+D_[:,None])
    h=demat(lat0+e[:,1]/ky,lon0+e[:,0]/kx)
    grid[i]=h-h[nD//2]
grid=gs(gs(grid.T,1.2).T,1.2) if False else grid
q=np.round(grid*10).astype(np.int16)
data={'name':name,'lat0':lat0,'lon0':lon0,'length':round(L,1),'cx':[round(float(x),2) for x in lat_s],'ele':[round(float(x-ele_s[0]),2) for x in ele_s],
 'grid':{'s0':s0,'ds':GS,'d0':d0,'dd':GS,'nS':nS,'nD':nD,'h':base64.b64encode(q.tobytes()).decode()}}
json.dump(data,open(out,'w'),separators=(',',':'))
print('długość s',L,'spadek',ele_s[0]-ele_s[-1],'siatka',nS,nD,'siatka min/max',grid.min(),grid.max(),'rozmiar',len(json.dumps(data)))
print('boczny wychył trasy min/max',lat_s.min(),lat_s.max())
