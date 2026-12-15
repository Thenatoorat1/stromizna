#!/usr/bin/env python3
"""Uzupełnia wysokości w GPX bez <ele> z kafelków Terrarium: python3 tools/gpx_fill_ele.py wej.gpx wyj.gpx"""
import sys,re,math,io,subprocess
import numpy as np
from PIL import Image
src=open(sys.argv[1],encoding='utf8').read()
pts=[(float(a),float(b)) for a,b in re.findall(r'<trkpt lat="([\d.\-]+)" lon="([\d.\-]+)"',src)]
Z=14;n=2**Z
def tile(la,lo):return (lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
cache={}
def get(tx,ty):
    if (tx,ty) not in cache:
        raw=subprocess.run(['curl','-sS','-m','40',f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png'],capture_output=True,check=True).stdout
        a=np.array(Image.open(io.BytesIO(raw)).convert('RGB')).astype(float);cache[(tx,ty)]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return cache[(tx,ty)]
def h(la,lo):
    fx,fy=tile(la,lo);tx,ty=int(fx),int(fy);px=(fx-tx)*256;py=(fy-ty)*256
    x=min(max(int(px),0),254);y=min(max(int(py),0),254);u=px-x;v=py-y;d=get(tx,ty)
    return d[y,x]*(1-u)*(1-v)+d[y,x+1]*u*(1-v)+d[y+1,x]*(1-u)*v+d[y+1,x+1]*u*v
it=iter(pts)
out=re.sub(r'(<trkpt lat="([\d.\-]+)" lon="([\d.\-]+)">)\s*(</trkpt>)',lambda m:f'{m[1]}<ele>{h(float(m[2]),float(m[3])):.1f}</ele>{m[4]}',src)
open(sys.argv[2],'w',encoding='utf8').write(out)
