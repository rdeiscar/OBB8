"""Prepara las fotos de la obra y del interior: gira según EXIF, quita metadatos (GPS incluido) y reduce.
uso: fotos.py <web original> <dist>"""
import sys,glob,os,json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageOps
O,D=sys.argv[1:3]
def go(job):
    src,name=job
    im=ImageOps.exif_transpose(Image.open(src)).convert('RGB'); w,h=im.size
    def save(path,hh,q):
        s=min(1,hh/h); r=im if s==1 else im.resize((round(w*s),round(h*s)),Image.LANCZOS); r.save(path,'WEBP',quality=q,method=5); return r.size
    a=save(f'{D}/img/obra/{name}.webp',1100,80); b=save(f'{D}/img/obra/{name}-m.webp',620,76)
    s=min(1,2000/max(w,h)); im.resize((round(w*s),round(h*s)),Image.LANCZOS).save(f'{D}/img/obra-g/{name}.webp','WEBP',quality=82,method=5)
    return name,[a[0],a[1],b[0]]
jobs=[(f,os.path.splitext(os.path.basename(f))[0]) for f in glob.glob(O+'/fotos/*/*.jpg') if '/astro/' not in f]+[(f'{O}/{n}.jpg',n) for n in ('Actual','Loquere','Familia','RobotBB8')]
if __name__=='__main__':
    with ProcessPoolExecutor(6) as ex: r=dict(ex.map(go,jobs))
    json.dump(r,open(os.path.dirname(os.path.abspath(__file__))+'/obra.json','w'),indent=0,sort_keys=True); print(len(r))
