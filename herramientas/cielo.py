"""Álbum de astrofotografía: copia sin metadatos, miniaturas y piezas grandes. uso: cielo.py <Astrofotos> <dist>"""
import sys,os,json,unicodedata,re
from concurrent.futures import ProcessPoolExecutor
import cv2,numpy as np
from PIL import Image,ImageOps
A,D=sys.argv[1:3]; HERE=os.path.dirname(os.path.abspath(__file__))
# fichero | título | fecha (la rotulada en la foto) | cuerpos | modo de miniatura (p=planeta, e=entera, c=centro)
T='''190719 Jupiter + Saturno PIPP.jpg|Júpiter + Saturno|2019-07-19|jupiter saturno|e
190807 Progreso mensual.jpg|Progreso mensual|2019-08-07|jupiter saturno|e
190827 Saturno.jpg|Saturno|2019-08-27|saturno|p
200806 Jupiter II IA.jpg|Júpiter II|2020-08-06|jupiter|p
200825 Marte 02-24.jpg|Marte|2020-08-25|marte|p
200830 Jupiter 00-12 Ps.jpg|Júpiter|2020-08-30|jupiter|p
201110 Sol 46 Ph.jpg|Sol|2020-11-10|sol|c
201118 Mars_193109 Ph.jpg|Marte|2020-11-18|marte|p
201128 Sun_094623 PH.jpg|Sol|2020-11-28|sol|c
201220 Conjunción.jpg|Conjunción|2020-12-20|jupiter saturno|e
201226 Composicion.jpg|Composición|2020-12-26|saturno marte|e
210814 Júpiter.jpg|Júpiter|2021-08-14|jupiter|p
210814 Pareja.jpg|Pareja|2021-08-14|jupiter saturno|e
210814 Saturno.jpg|Saturno|2021-08-14|saturno|p
210821 Júpiter Eclipse de IO.jpg|Júpiter Eclipse de Io|2021-08-21|jupiter|p
210821 Saturno.jpg|Saturno|2021-08-21|saturno|p
210823 Júpiter.jpg|Júpiter|2021-08-23|jupiter|p
210829 Historia astrofotografía.jpg|Historia astrofotografía|2021-08-29|jupiter saturno|e
210830 Júpiter II.jpg|Júpiter II|2021-08-30|jupiter|p
210830 Júpiter.jpg|Júpiter|2021-08-30|jupiter|p
210831 Saturno.jpg|Saturno|2021-08-31|saturno|p
210912 Júpiter y sus satélites.jpg|Júpiter y sus satélites|2021-09-12|jupiter|e
211022 Jupiter .jpg|Júpiter|2021-10-22|jupiter|p
211022 Saturno.jpg|Saturno|2021-10-21|saturno|p
211022 Venus.jpg|Venus|2021-10-22|venus|p
220720 Luna Copernicus.jpg|Luna Copernicus|2022-07-20|luna|c
220720 Luna.jpg|Luna|2022-07-20|luna|c
220730 Pareja.jpg|Pareja|2022-07-30|jupiter saturno|e
220731 Sol AS.jpg|Sol|2022-07-31|sol|e
220808 Comparación.jpg|Comparación|2022-08-08|jupiter saturno marte urano|e
220808 Júpiter II.jpg|Júpiter II|2022-08-08|jupiter|p
220808 Júpiter.jpg|Júpiter|2022-08-08|jupiter|p
220808 Marte.jpg|Marte|2022-08-08|marte|p
220808 Saturno.jpg|Saturno|2022-08-08|saturno|p
220808 Urano.jpg|Urano|2022-08-08|urano|p
220815 Saturno.jpg|Saturno|2022-08-15|saturno|p
220817 Historia astrofotografía.jpg|Historia astrofotografía|2022-08-17|jupiter saturno|e
220820 Júpiter.jpg|Júpiter|2022-08-20|jupiter|p
220822 Saturno 6 satélites.jpg|Saturno 6 satélites|2022-08-22|saturno|p
220830 Júpiter.jpg|Júpiter|2022-08-30|jupiter|p
220830 Saturno - Jápeto.jpg|Saturno - Jápeto|2022-08-30|saturno|p
220918 Júpiter II.jpg|Júpiter II|2022-09-18|jupiter|p
220918 Júpiter.jpg|Júpiter|2022-09-18|jupiter|p
221002 Júpiter II.jpg|Júpiter II|2022-10-02|jupiter|p
221002 Júpiter.jpg|Júpiter|2022-10-02|jupiter|p
221126 Marte.jpg|Marte|2022-11-25|marte|p
221224 Marte.jpg|Marte|2022-12-24|marte|p
230203 Marte.jpg|Marte|2023-02-03|marte|p
230913 Júpiter I.jpg|Júpiter I|2023-09-24|jupiter|p
230913 Urano.jpg|Urano|2023-09-24|urano|p
231125 Júpiter.jpg|Júpiter|2023-11-25|jupiter|p
231216 Júpiter.jpg|Júpiter|2023-12-16|jupiter|p
240821 Saturno Eclipse.jpg|Saturno Eclipse|2024-08-21|saturno luna eclipse|c
250731 Saturno.jpg|Saturno|2025-07-31|saturno|p
250809 Sol.jpg|Sol|2025-08-09|sol|e
250914 Júpiter.jpg|Júpiter|2025-09-14|jupiter|p
251109 Júpiter II.jpg|Júpiter II|2025-11-09|jupiter|p
251109 Júpiter.jpg|Júpiter|2025-11-09|jupiter|p
260106 Júpiter.jpg|Júpiter|2026-01-06|jupiter|p
260214 Júpiter II.jpg|Júpiter II|2026-02-14|jupiter|p
260214 Júpiter.jpg|Júpiter|2026-02-14|jupiter|p
260219 Júpiter II.jpg|Júpiter II|2026-02-19|jupiter|p
260219 Júpiter.jpg|Júpiter|2026-02-19|jupiter|p
260220 Júpiter II.jpg|Júpiter II|2026-02-20|jupiter|p
260220 Júpiter.jpg|Júpiter|2026-02-20|jupiter|p
260228 Sol.jpg|Sol|2026-02-28|sol|e
260720 Saturno.jpg|Saturno|2026-07-20|saturno|p
260812 Eclipse Blanca.jpg|Eclipse Blanca|2026-08-12|sol eclipse|p
260812 Eclipse anochecer.jpeg|Eclipse anochecer|2026-08-12|sol eclipse|c
260812 Eclipse exagerada.jpg|Eclipse exagerada|2026-08-12|sol eclipse|p
260812 Eclipse original.jpeg|Eclipse original|2026-08-12|sol eclipse|p
260828 Eclipse lunar.jpg|Eclipse lunar|2026-08-28|luna eclipse|c
261016 Saturno Color.jpg|Saturno Color|2026-10-18|saturno|p
261016 Saturno Mono.jpg|Saturno Mono|2026-10-18|saturno|p
261101 Júpiter.jpg|Júpiter|2026-11-01|jupiter|p
261229 Saturno.jpg|Saturno|2026-12-29|saturno|p
261230 Composición.jpg|Composición|2026-12-30|jupiter saturno marte|e
261230 Júpiter.jpg|Júpiter|2026-12-30|jupiter|p
261230 Marte.jpg|Marte|2026-12-30|marte|p'''
V=[('210829-jupiter','Júpiter','2021-08-29','jupiter'),('221002-jupiter','Júpiter','2022-10-02','jupiter'),('221002-jupiter-ii','Júpiter II','2022-10-02','jupiter'),('230103-jupiter','Júpiter','2023-01-03','jupiter'),('230924-jupiter','Júpiter','2023-09-24','jupiter'),('250823-sol','Sol 4191','2025-08-23','sol'),('250914-jupiter','Júpiter','2025-09-14','jupiter'),('260828-eclipse-lunar','Eclipse Lunar','2026-08-28','luna eclipse')]
# Equipo, leído del rótulo de cada foto. Las que no lo llevan rotulado no aparecen aquí: solo muestran la fecha.
PRP='PIPP + Registax 6 + Photoshop'; AS='Astrosurface + PS'; AK='Autostakkert + Astrosurface + PS'
ETX='Meade ETX 125 + AZ-GTi'; M127='Mak 127 + AZ-GTi'; M180='Mak 180 + EQ5'; LB='Meade Lightbridge 16″'
EQ={}
def eq(ids,tubo,cam,barlow,prog):
    for i in ids.split(): EQ[i]=[tubo,barlow,cam,prog]
eq('190719-jupiter-saturno-pipp 190807-progreso-mensual','Meade ETX 125','Neximage 5 FP','Barlow Meade 2x',PRP)
eq('190827-saturno 200806-jupiter-ii-ia 200825-marte-02-24 200830-jupiter-00-12-ps 201110-sol-46-ph',ETX,'Neximage 5 FP','Barlow Meade 2x',PRP)
eq('201118-mars-193109-ph 201128-sun-094623-ph 201226-composicion',ETX,'ZWO ASI 224 MC','Barlow Televue x3',PRP)
eq('201220-conjuncion',ETX,'ZWO ASI 224 MC','',PRP)
eq('210814-jupiter 210814-pareja 210814-saturno 210821-jupiter-eclipse-de-io 210821-saturno 210823-jupiter 210830-jupiter 210831-saturno 210912-jupiter-y-sus-satelites 211022-jupiter 211022-saturno 211022-venus v-210829-jupiter',M127,'ZWO ASI 224 MC','Barlow Televue x3',PRP)
eq('210830-jupiter-ii',M127,'ZWO ASI 224 MC','Barlow Televue x3',AS)
eq('220730-pareja',M180,'ZWO ASI 224 MC','Barlow Televue','PIPP + Registax 6 + PS')
eq('220731-sol-as',M180,'ZWO ASI 224 MC','Solar Continuum',AS)
eq('220808-comparacion 220808-jupiter 220808-jupiter-ii 220808-marte 220808-saturno 220808-urano 220815-saturno 220820-jupiter 220822-saturno-6-satelites 220830-jupiter 220830-saturno-japeto 220918-jupiter 220918-jupiter-ii',M180,'ZWO ASI 224 MC','Barlow Televue',AS)
eq('221002-jupiter 221002-jupiter-ii 221126-marte 221224-marte 230203-marte 230913-jupiter-i 230913-urano 231125-jupiter v-221002-jupiter v-221002-jupiter-ii v-230103-jupiter v-230924-jupiter',M180,'ZWO ASI 462 MC','Barlow Televue',AS)
eq('231216-jupiter',M180,'ZWO ASI 662 MC','Barlow Televue',AS)
eq('240821-saturno-eclipse','Lightbridge 16″','ZWO ASI 662 MC','Barlow Televue',AS)
# Sin rótulo en la foto; equipo confirmado por Rubén. Eclipses, Luna de 2022 e «Historia»: decidió no ponerlo.
eq('250731-saturno 250809-sol v-250823-sol 250914-jupiter v-250914-jupiter 251109-jupiter 251109-jupiter-ii 260106-jupiter 260214-jupiter 260214-jupiter-ii',LB,'ZWO ASI 662 MC','','')
eq('260219-jupiter 260219-jupiter-ii 260220-jupiter 260220-jupiter-ii',LB,'ZWO ASI 662 MC','Barlow Televue 3x',AK)
eq('261230-jupiter 261230-marte',LB,'ZWO ASI 662 MC','Barlow Televue 3x',AK)
eq('261230-composicion',LB,'ZWO ASI 662 MC y 676 MM','Barlow Televue 3x',AK)
eq('260228-sol',LB,'ZWO ASI 662 MC','Baader Solar Continuum',AK)
eq('260720-saturno 261016-saturno-color 261016-saturno-mono 261101-jupiter 261229-saturno',LB,'ZWO ASI 676 MM LRGB','Barlow Televue 3x',AK)
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',os.path.splitext(s)[0]).encode('ascii','ignore').decode().lower()).strip('-')
def blob(a):
    """centro y tamaño del astro más grande, ignorando los rótulos rojos y el logotipo"""
    r,g,b=[a[...,i].astype(int) for i in range(3)]; H,W=r.shape
    m=((np.maximum(np.maximum(r,g),b)>34)&~((r>70)&(g<r*.33)&(b<r*.45))).astype(np.uint8)
    if H>=900: m[int(H*.72):,int(W*.80):]=0      # logotipo BB8 / firma
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
    n,l,st,c=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((5,5))))
    i=1+int(np.argmax(st[1:,4])); x,y,w,h=st[i,:4]; return x+w/2,y+h/2,max(w,h),(l==i)
def cut(a,cx,cy,side,mask=None,out=520):
    if mask is not None:
        k=int(max(9,side*.10))|1; mm=cv2.dilate(mask.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))); f=cv2.GaussianBlur(mm.astype(np.float32),(0,0),k*.22)
        a=(a*np.clip(f*1.15,0,1)[...,None]).astype(np.uint8)
    p=int(side); q=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_CONSTANT); x0=int(cx-side/2)+p; y0=int(cy-side/2)+p
    return Image.fromarray(q[y0:y0+p,x0:x0+p]).resize((out,out),Image.LANCZOS)
def thumb(a,mode):
    H,W=a.shape[:2]
    if mode=='p': cx,cy,d,m=blob(a); return cut(a,cx,cy,max(d*1.55,70),m)
    if mode=='c': s=min(H,W); return Image.fromarray(a[(H-s)//2:(H+s)//2,(W-s)//2:(W+s)//2]).resize((520,520),Image.LANCZOS)
    return ImageOps.pad(Image.fromarray(a),(520,520),Image.LANCZOS)
def go(l):
    f,t,d,c,mode=l.split('|'); im=Image.open(f'{A}/{f}').convert('RGB'); s=slug(f)
    im.save(f'{D}/img/cielo/{s}.webp','WEBP',quality=90,method=5)
    a=np.array(im)
    if s=='201110-sol-46-ph': a=a[:1420]
    if s=='240821-saturno-eclipse': a=a[:600,240:840]
    # en estas tres el astro más grande es un recuadro (referencia de Stellarium, ampliación): se usa la foto del centro
    if s in ('220808-marte','220808-saturno','261230-marte'): a=a[300:600,380:900]
    thumb(a,mode).save(f'{D}/img/cielo-t/{s}.webp','WEBP',quality=82,method=5)
    return dict(id=s,t=t,f=d,c=c,w=im.width,h=im.height)
def govid(v):
    s,t,d,c=v; cap=cv2.VideoCapture(f'{D}/video/{s}.mp4'); cap.set(cv2.CAP_PROP_POS_MSEC,2500 if 'lunar' not in s else 40000); a=cv2.cvtColor(cap.read()[1],cv2.COLOR_BGR2RGB)
    thumb(a,'p' if 'jupiter' in s else 'c').save(f'{D}/img/cielo-t/v-{s}.webp','WEBP',quality=82); Image.fromarray(a).save(f'{D}/img/cielo/v-{s}.webp','WEBP',quality=85)
    return dict(id='v-'+s,t=t,f=d,c=c,w=a.shape[1],h=a.shape[0],v=1)
def grandes(_):
    o=lambda f:np.array(Image.open(f'{A}/{f}').convert('RGB')); sv=lambda i,n,q=84:i.save(f'{D}/img/cielo/{n}.webp','WEBP',quality=q,method=5)
    H=o('220817 Historia astrofotografía.jpg'); inv=lambda x0,y0,x1,y1:Image.fromarray(H[y0:y1,x0:x1])
    sv(inv(0,2,293,377),'h-j-1993',90); sv(inv(0,572,295,958),'h-s-1993',90)
    def reg(a,x0,y0,x1,y1,n,tam):
        c=a[y0:y1,x0:x1].copy(); cx,cy,d,m=blob(c); sv(cut(c,cx,cy,d*1.3,m,tam),n,88)
    reg(H,300,20,490,200,'h-j-2019',640); reg(H,520,95,705,270,'h-j-2020',640); reg(H,302,750,498,860,'h-s-2019',800); reg(H,490,640,735,780,'h-s-2020',800)
    for f,n in (('210830 Júpiter.jpg','h-j-2021'),('220918 Júpiter II.jpg','h-j-2022'),('250914 Júpiter.jpg','h-j-2025'),('260220 Júpiter II.jpg','h-j-2026')): a=o(f); reg(a,0,0,a.shape[1],a.shape[0],n,640)
    for f,n in (('210831 Saturno.jpg','h-s-2021'),('220822 Saturno 6 satélites.jpg','h-s-2022'),('250731 Saturno.jpg','h-s-2025'),('261016 Saturno Color.jpg','h-s-2026')): a=o(f); reg(a,0,0,a.shape[1],a.shape[0],n,800)
    s=Image.fromarray(o('201110 Sol 46 Ph.jpg')[:1430]); s.thumbnail((2200,2200)); sv(s,'g-sol',66)
    sv(Image.fromarray(o('240821 Saturno Eclipse.jpg')[:766]),'g-saturno-luna',88)
    for f,n in (('260812 Eclipse original.jpeg','g-ecl-1'),('260812 Eclipse exagerada.jpg','g-ecl-2'),('260812 Eclipse Blanca.jpg','g-ecl-3')):
        a=cv2.GaussianBlur(o(f),(0,0),.8); c=a[638-240:638+240,773-240:773+240]; c=cv2.resize(c,(1200,1200),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        y,x=np.mgrid[0:1200,0:1200]; r=np.hypot(x-600,y-600); c=np.clip(c-10,0,255)*1.04*np.clip((590-r)/190,0,1)[...,None]; sv(Image.fromarray(np.clip(c,0,255).astype(np.uint8)),n,88)
if __name__=='__main__':
    L=T.split('\n'); assert {l.split('|')[0] for l in L}=={f for f in os.listdir(A) if not f.endswith('.mp4')}
    with ProcessPoolExecutor(8) as ex: g=ex.submit(grandes,0); R=list(ex.map(go,L))+list(ex.map(govid,V)); g.result()
    assert not set(EQ)-{r['id'] for r in R}, set(EQ)-{r['id'] for r in R}
    for r in R: r['e']=EQ.get(r['id'],[])
    R.sort(key=lambda r:(r['f'],r['id']),reverse=True); json.dump(R,open(HERE+'/cielo.json','w'),ensure_ascii=False,indent=0); print(len(R),'piezas; sin equipo rotulado:',sum(not r['e'] for r in R),*[r['id'] for r in R if not r['e']])
