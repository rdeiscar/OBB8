// El cielo real sobre el observatorio: 4.393 estrellas, constelaciones, planetas, Luna y Vía Láctea,
// proyectados para la latitud, la longitud y la hora de Cebolla.
import {Observer, Equator, SiderealTime, Horizon, Body} from 'astronomy-engine'

export const LAT = 39 + 57/60 + 13/3600, LON = -(4 + 36/60 + 33.8/3600)
const R = Math.PI/180, obs = new Observer(LAT, LON, 450)
const PLANETAS = [[Body.Venus,'Venus',[1,.97,.88]],[Body.Mars,'Marte',[1,.62,.4]],[Body.Jupiter,'Júpiter',[1,.93,.8]],[Body.Saturn,'Saturno',[1,.9,.68]],[Body.Moon,'Luna',[1,.98,.94]]]

/** Hora que se enseña: ahora mismo si es de noche en Cebolla; si no, las 23:00 de hoy. */
export function horaDeCielo() {
  const d = new Date(), e = Equator(Body.Sun, d, obs, true, true)
  if (Horizon(d, obs, e.ra, e.dec).altitude < -10) return d
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(d).map(x=>[x.type,+x.value]))
  return new Date(d.getTime() + ((23-p.hour)*3600 - p.minute*60 - p.second)*1000)
}

const VS = `attribute vec3 p; attribute vec4 c; attribute float s; uniform mat3 m; uniform float k,asp,dpr,t; varying vec4 v; varying float h;
void main(){ vec3 q=m*p; vec2 e=q.xy/(1.+q.z)*k; gl_Position=q.z<-.25?vec4(9.,9.,9.,1.):vec4(e.x/asp,e.y,0.,1.);
float tw=s>1.9&&s<14.?1.+.16*sin(t*(2.+fract(p.x*91.)*3.)+p.y*400.):1.; gl_PointSize=s*dpr; v=vec4(c.rgb,c.a*tw); h=s; }`
const FS = `precision mediump float; varying vec4 v; varying float h; uniform float luz;
void main(){ float d=length(gl_PointCoord-.5)*2.; float a=h>40.?pow(max(0.,1.-d),2.):h>5.?smoothstep(.34,.2,d)+.32*pow(max(0.,1.-d),2.6):smoothstep(1.,.15,d); gl_FragColor=vec4(v.rgb*v.a*a*luz,0.); }`
const VL = `attribute vec3 p; uniform mat3 m; uniform float k,asp; varying vec2 e; void main(){ vec3 q=m*p; e=q.xy/(1.+q.z)*k; gl_Position=q.z<-.05?vec4(9.,9.,9.,1.):vec4(e.x/asp,e.y,0.,1.); }`
const FL = `precision mediump float; varying vec2 e; uniform vec2 raton; uniform float base,luz; void main(){ float d=distance(e,raton); float a=base+.62*exp(-d*d*5.5); gl_FragColor=vec4(vec3(.62,1.,.72)*a*luz,0.); }`

const vec = (ra,dec) => [Math.cos(dec*R)*Math.cos(ra*R), Math.cos(dec*R)*Math.sin(ra*R), Math.sin(dec*R)]
function color(bv){ const t = Math.min(1,Math.max(0,(bv+.3)/2)); return t<.35 ? [.68+.9*t, .80+.55*t, 1] : [1, 1-.42*(t-.35), 1-1.05*(t-.35)] }

function viaLactea(n, nubes){
  let s = 42; const r = () => (s = (s*16807)%2147483647)/2147483647, g = () => Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.28318*r())
  // galácticas -> ecuatoriales J2000
  const G = [[-.0548756,.4941094,-.8676661],[-.8734371,-.4448296,-.1980764],[-.4838350,.7469822,.4559838]], out = []
  const ruido = (l,b) => Math.sin(l*.11+1.3)*.5+Math.sin(l*.29+b*.4)*.3+Math.sin(l*.61-b*.7)*.2
  for (let i=0; out.length<(n+nubes)*8 && i<4e5; i++){
    const nube = out.length >= n*8, l = r()*360-180, c = Math.exp(-((l/62)**2))
    if (r() > .30+.70*c) continue
    const b = g()*(4.2+5.5*Math.exp(-((l/28)**2))) + 2*Math.sin(l*.05)
    if (Math.abs(b-1.2-1.6*Math.sin(l*.07)) < 2.3+1.4*ruido(l,0) && l>-25 && l<95 && r()<.8) continue   // la Gran Grieta
    if (r() > .62+.38*ruido(l,b)) continue
    const x = Math.cos(b*R)*Math.cos(l*R), y = Math.cos(b*R)*Math.sin(l*R), z = Math.sin(b*R), f = .45+.55*c
    out.push(...G.map(q=>q[0]*x+q[1]*y+q[2]*z), ...(nube ? [.60,.66,.86,.030*f] : [.80+.2*r(),.84,.98,(.12+.34*r()*r())*f]), nube ? 90+110*r() : .9+.7*r())
  }
  return out
}

export async function crearCielo(cv, {base='', ligero=false}={}) {
  const gl = cv.getContext('webgl',{alpha:true,antialias:!ligero,premultipliedAlpha:true,powerPreference:'low-power'}); if (!gl) return null
  const [E,L] = await Promise.all(['estrellas','lineas'].map(f=>fetch(base+'datos/'+f+'.bin').then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}).then(b=>new Float32Array(b))))
  const prog = (v,f) => { const p=gl.createProgram(); for (const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p,o) } gl.linkProgram(p); return new Proxy({p},{get:(o,k)=>k in o?o[k]:(o[k]=k[0]==='$'?gl.getAttribLocation(p,k.slice(1)):gl.getUniformLocation(p,k))}) }
  const P = prog(VS,FS), Q = prog(VL,FL)
  const pts = viaLactea(ligero?9000:26000, ligero?420:900)
  for (let i=0;i<E.length;i+=4){ const m=E[i+2], c=color(E[i+3]); pts.push(...vec(E[i],E[i+1]), ...c, Math.min(1,.42*Math.pow(2.512,(4.4-m)*.48)+.16), m<1.8 ? 10+(1.8-m)*4 : Math.max(1.5,4.5-.52*m)) }
  const nPts = pts.length/8, buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW)
  const lin = []; for (let i=0;i<L.length;i+=2) lin.push(...vec(L[i],L[i+1]))
  const bl = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bl); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lin),gl.STATIC_DRAW)
  const bp = gl.createBuffer(); let pl = [], plT = 0, W=1,H=1,dpr=1
  const attrs = b => { gl.bindBuffer(gl.ARRAY_BUFFER,b); [[P.$p,3,0],[P.$c,4,12],[P.$s,1,28]].forEach(([a,n,o])=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,32,o)}) }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE)
  const api = {
    medir(){ dpr=Math.min(devicePixelRatio||1,ligero?1.5:2); W=cv.clientWidth;H=cv.clientHeight; cv.width=W*dpr; cv.height=H*dpr; gl.viewport(0,0,cv.width,cv.height) },
    /** v: {fecha, acimut (0=sur, + al oeste), altura, campo, raton:[x,y] en px, lineas, luz} */
    pintar(v){
      const th = (SiderealTime(v.fecha)*15+LON)*R, f=LAT*R, A=v.acimut*R, a=v.altura*R, c=Math.cos, s=Math.sin
      const Sv=[s(f)*c(th), s(f)*s(th), -c(f)], Wv=[s(th),-c(th),0], Uv=[c(f)*c(th),c(f)*s(th),s(f)]
      const der=[0,1,2].map(i=>Wv[i]*c(A)-Sv[i]*s(A)), h=[0,1,2].map(i=>Sv[i]*c(A)+Wv[i]*s(A))
      const fr=[0,1,2].map(i=>h[i]*c(a)+Uv[i]*s(a)), ar=[0,1,2].map(i=>Uv[i]*c(a)-h[i]*s(a))
      const m=[der[0],ar[0],fr[0],der[1],ar[1],fr[1],der[2],ar[2],fr[2]], k=1/Math.tan(v.campo/4*R), asp=W/H, luz=v.luz??1
      if (Math.abs(v.fecha-plT)>3e5){ plT=+v.fecha; pl=PLANETAS.map(([b,n,col])=>{const e=Equator(b,v.fecha,obs,false,true); return {n,col,p:vec(e.ra*15,e.dec)}})
        gl.bindBuffer(gl.ARRAY_BUFFER,bp); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pl.flatMap(o=>[...o.p,...o.col,1,o.n==='Luna'?34:o.n==='Venus'||o.n==='Júpiter'?19:14])),gl.DYNAMIC_DRAW) }
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT)
      const rx=v.raton?(v.raton[0]/W*2-1)*asp:9, ry=v.raton?1-v.raton[1]/H*2:9
      gl.useProgram(Q.p); gl.uniformMatrix3fv(Q.m,false,m); gl.uniform1f(Q.k,k); gl.uniform1f(Q.asp,asp); gl.uniform2f(Q.raton,rx,ry); gl.uniform1f(Q.base,v.lineas||0); gl.uniform1f(Q.luz,luz)
      gl.bindBuffer(gl.ARRAY_BUFFER,bl); gl.enableVertexAttribArray(Q.$p); gl.vertexAttribPointer(Q.$p,3,gl.FLOAT,false,0,0); gl.drawArrays(gl.LINES,0,lin.length/3)
      gl.useProgram(P.p); gl.uniformMatrix3fv(P.m,false,m); gl.uniform1f(P.k,k); gl.uniform1f(P.asp,asp); gl.uniform1f(P.dpr,dpr); gl.uniform1f(P.t,performance.now()/1000); gl.uniform1f(P.luz,luz)
      attrs(buf); gl.drawArrays(gl.POINTS,0,nPts); attrs(bp); gl.drawArrays(gl.POINTS,0,pl.length)
      // posición en pantalla de los planetas, para rotularlos
      return pl.map(({n,p})=>{ const d=(x)=>x[0]*p[0]+x[1]*p[1]+x[2]*p[2], z=d(fr), x=d(der)/(1+z)*k/asp, y=d(ar)/(1+z)*k; return {n, x:(x+1)/2*W, y:(1-y)/2*H, ve:z>0&&Math.abs(x)<1&&Math.abs(y)<1&&d(Uv)>.03} })
    }
  }
  api.medir(); return api
}
