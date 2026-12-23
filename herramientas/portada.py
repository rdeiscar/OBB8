"""Recorta el observatorio de fondo.jpg, lo pasa a noche y prolonga el campo a los lados.
uso: portada.py <web original> <dist>"""
import sys
import cv2,numpy as np
from PIL import Image
O,D=sys.argv[1:3]
im=cv2.imread(O+'/fondo.jpg'); H,W=im.shape[:2]; k=W/1400   # las coordenadas de abajo son sobre 1400 px de ancho
P=lambda pts:(np.array(pts)*k).astype(np.int32)
bld=P([(345,1100),(349,745),(330,752),(326,742),(346,722),(345,676),(353,608),(372,556),(400,490),(455,426),(506,381),(549,357),(549,345),(608,343),(626,333),(770,331),(826,345),(891,363),(946,405),(1003,464),(1016,499),(1031,535),(1045,577),(1047,700),(1079,720),(1066,742),(1049,735),(1050,1100)])
s=.6; sm=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=sm.shape[:2]; hz=lambda y:int(y*k*s)
m=np.full((h,w),cv2.GC_PR_BGD,np.uint8); m[:hz(535)]=cv2.GC_BGD; m[hz(535):hz(640)]=cv2.GC_PR_FGD; m[hz(640):]=cv2.GC_FGD
hsv=cv2.cvtColor(sm,cv2.COLOR_BGR2HSV); g=sm.astype(int); sky=(g[...,0]>=g[...,2]+4)&(hsv[...,2]>95)
m[hz(535):hz(612)][sky[hz(535):hz(612)]]=cv2.GC_PR_BGD
b=np.zeros((h,w),np.uint8); cv2.fillPoly(b,[(bld*s).astype(np.int32)],1); m[b==1]=cv2.GC_FGD
cv2.grabCut(sm,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8); a[b==1]=1
_,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype(np.float32)
A=cv2.GaussianBlur(cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.6); A=np.clip((A-.45)/.4,0,1)
def line(p,q,t):
    c=np.zeros((H,W),np.uint8); cv2.line(c,tuple(P([p])[0].tolist()),tuple(P([q])[0].tolist()),255,t,cv2.LINE_AA); return c/255.
for q in (((691.5,174),(697,334),9),((816.5,101),(817,133),11),((817,133),(821,345),7)): A=np.maximum(A,line(*q))
# --- día a noche
f=(im/255.)**2.2; Y=f@np.array([.07,.72,.21]); luz=np.zeros((H,W),np.float32); cv2.fillPoly(luz,[bld],1); luz[int(1085*k):]=0; cv2.ellipse(luz,tuple(P([(698,1085)])[0].tolist()),(int(352*k),int(62*k)),0,0,180,1,-1)
yy=np.arange(H)[:,None]/H; inside=cv2.GaussianBlur(luz,(0,0),5)*(1-.8*np.clip((yy*H/k-960)/190,0,1))
sat=.30+.38*inside; n=Y[...,None]*(1-sat[...,None])+f*sat[...,None]
n=n*(np.array([1.55,.88,.55])*(1-inside[...,None])*.040+np.array([1.30,.92,.70])*(.225*inside[...,None]))
n*=(1-np.clip((yy-.80)/.2,0,1)*.75)[...,None]
n=np.clip(n,0,1)**(1/2.2)
# --- campo a los lados, con las franjas libres de la propia foto en espejo
e=int(322*k); rgba=np.dstack([n*255,A*255]).astype(np.uint8)[:,:int(1376*k)]; W=rgba.shape[1]; er=int(296*k); L=rgba[:,:e]; Rr=rgba[:,W-er:]
wide=np.hstack([L,L[:,::-1],rgba,Rr[:,::-1],Rr]); w2=wide.shape[1]
x=np.abs(np.linspace(-1,1,w2)); wide[...,:3]=(wide[...,:3]*(1-np.clip((x-.45)/.55,0,1)**1.2*.72)[None,:,None]).astype(np.uint8)
# ojo aparte: se abre hacia el cielo
cx,cy,r=(2*e+695*k,448*k,63*k); Yg,Xg=np.mgrid[0:H,0:w2]; d=np.hypot(Xg-cx,Yg-cy); eye=np.clip((r-d)/3+.5,0,1)
hole=wide.copy(); hole[...,3]=(hole[...,3]*(1-eye)).astype(np.uint8)
q=int(r*1.05); ey=wide[int(cy)-q:int(cy)+q,int(cx)-q:int(cx)+q].copy(); ey[...,3]=(eye[int(cy)-q:int(cy)+q,int(cx)-q:int(cx)+q]*255).astype(np.uint8)
top=int(85*k)   # por encima solo hay cielo
def out(arr,path,hh=None,q=84):
    p=Image.fromarray(cv2.cvtColor(arr,cv2.COLOR_BGRA2RGBA)); 
    if hh: p=p.resize((round(p.width*hh/p.height),hh),Image.LANCZOS)
    p.save(path,'WEBP',quality=q,method=5,alpha_quality=90); return p.size
c=hole[top:]
print('escena',out(c,D+'/img/hero/noche.webp',1500),out(c[:,int(1.15*e):int(1.15*e)+int(1.52*(H-top))],D+'/img/hero/noche-m.webp',1100,80),'ojo',out(ey,D+'/img/hero/ojo.webp',360,88))
hh=H-top; print('ojo en %% de la escena: x %.3f y %.3f d %.3f aspecto %.4f'%(cx/w2*100,(cy-top)/hh*100,2*q/hh*100,w2/hh)); mw=int(1.52*hh); print('movil: x %.3f aspecto %.4f'%((cx-int(1.15*e))/mw*100,mw/hh))
bgc=np.zeros_like(hole[top:,:,:3])+np.array([40,22,12],np.uint8); al=wide[top:,:,3:]/255.; cv2.imwrite('/tmp/bb8work/noche.jpg',cv2.resize((wide[top:,:,:3]*al+bgc*(1-al)).astype(np.uint8),(1700,round(1700*hh/w2)),interpolation=cv2.INTER_AREA))
