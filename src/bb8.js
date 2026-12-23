import {crearCielo, horaDeCielo} from './cielo.js'
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)]
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches, lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), tramo=(p,a,b)=>lim((p-a)/(b-a)), suave=x=>x*x*(3-2*x)
const raiz=document.documentElement

/* --- barra --- */
const abre=$('.abre'), menu=v=>{raiz.classList.toggle('menu',v);abre.setAttribute('aria-expanded',v);abre.textContent=v?'Cerrar':'Menú'}
abre.onclick=()=>menu(!raiz.classList.contains('menu')); $$('#nav a').forEach(a=>a.addEventListener('click',()=>menu(false)))
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const claros=$$('.yeso,#robotbb8,.sol'), destinos=$$('#nav a').map(a=>[a,$(a.getAttribute('href'))])

/* --- texto de la portada, palabra a palabra --- */
const texto=$('.intro .texto'), lema=$('.intro em')
if(!quieto){ const w=texto.textContent.split(/(\s+)/); texto.textContent=''; for(const x of w) if(/\S/.test(x)){const s=document.createElement('span');s.textContent=x;texto.append(s)}else texto.append(x) }
const palabras=$$('span',texto)

/* --- desplazamiento --- */
const inicio=$('#inicio'), noche=$('#inicio .noche'), ojo=$('.ojo',noche), h1=$('h1'), planeta=$('.planeta'), jup=$('.planeta video'), hist=$('.historia'), corona=$('.corona'), contacto=$('#contacto')
const aros=$$('.aro'), llenos=$$('.lleno'), anillos=$$('.anillos img'), pasosH=$$('.anios li'), pilas=$$('.pila').map(p=>$$('button',p))
let vh=innerHeight, vw=innerWidth, geo={}
const avance=el=>{const r=el.getBoundingClientRect(); return lim(-r.top/(r.height-vh))}, visto=el=>{const r=el.getBoundingClientRect(); return r.top<vh*1.1&&r.bottom>-vh*.1}
function medir(){ vh=innerHeight; vw=innerWidth; const t=noche.style.transform; noche.style.transform='none'; const n=noche.getBoundingClientRect(), f=noche.parentElement.getBoundingClientRect(), o=ojo.getBoundingClientRect(); noche.style.transform=t
  geo={dx:vw/2-(o.left+o.width/2-f.left), dy:vh/2-(o.top+o.height/2-f.top), max:1.25*Math.hypot(vw,vh)/(o.width*.9)}; cielo?.medir() }
let yAnt=scrollY, p0=quieto?0:avance(inicio), hIdx=-1, claro=null
function portada(){
  if(quieto) return
  const r=inicio.getBoundingClientRect(); if(r.bottom<-vh*.5) return
  const meta=avance(inicio); p0+=(meta-p0)*.13; if(Math.abs(meta-p0)<1e-4)p0=meta
  const z=suave(tramo(p0,.03,.44)), s=Math.exp(Math.log(geo.max)*z), q=Math.min(1,z*1.5)
  noche.style.transform=`translate(${geo.dx*q}px,${geo.dy*q}px) scale(${s})`; noche.style.visibility=z>=1?'hidden':''
  ojo.style.opacity=1-tramo(p0,.12,.30)
  const t=tramo(p0,.02,.13); h1.style.opacity=1-t; h1.style.transform=`translateY(${-60*t}px)`
  const k=tramo(p0,.42,.76)*(palabras.length+8); palabras.forEach((w,i)=>w.style.opacity=lim((k-i)/8))
  lema.style.opacity=tramo(p0,.78,.88)
}
function resto(){
  if(!quieto) aros.forEach(a=>{if(visto(a.parentElement)) a.style.transform=`rotate(${scrollY*.03}deg)`})
  const v=visto(planeta); if(v){ if(jup.paused&&!quieto) jup.play().catch(()=>{}); const p=quieto?1:avance(planeta); jup.style.transform=`scale(${.34+.66*suave(tramo(p,0,.75))})` } else if(!jup.paused) jup.pause()
  if(visto(hist)){ const i=Math.min(pasosH.length-1,Math.floor(avance(hist)*pasosH.length)); if(i!==hIdx){hIdx=i; pasosH.forEach((l,j)=>l.classList.toggle('on',i===j)); pilas.forEach(p=>p.forEach((m,j)=>m.classList.toggle('on',i===j)))} }
  llenos.forEach(l=>{if(visto(l)){const r=l.getBoundingClientRect(), p=lim((vh-r.top)/(r.height+vh)); $('img',l).style.transform=quieto?'':`translateY(${-9*p}%)`}})
  if(visto(corona)){ const p=avance(corona); anillos[1].style.opacity=suave(tramo(p,.30,.48)); anillos[2].style.opacity=suave(tramo(p,.62,.80)); if(!quieto) $('.anillos').style.transform=`scale(${.62+.5*p})` }
  const c=claros.some(e=>{const r=e.getBoundingClientRect(); return r.top<46&&r.bottom>46}); if(c!==claro){claro=c;raiz.classList.toggle('claro',c)}
  const y=scrollY, enSol=y<inicio.offsetHeight-vh*.5; if(Math.abs(y-yAnt)>6){raiz.classList.toggle('oculta',!enSol&&y>yAnt);yAnt=y} raiz.classList.toggle('fondo',!enSol)
  let aqui=null; for(const [a,s] of destinos) if(s.getBoundingClientRect().top<vh*.4) aqui=a
  destinos.forEach(([a])=>a.classList.toggle('aqui',a===aqui))
}
$('.anios').addEventListener('click',e=>{const i=pasosH.indexOf(e.target.closest('li')); if(i>=0) scrollTo({top:hist.offsetTop+hist.offsetParent.offsetTop+(i+.5)/pasosH.length*(hist.offsetHeight-vh)})})

/* --- cielo --- */
let cielo=null, raton=null, base=horaDeCielo(), t0=performance.now()
const rot=$('.rotulos'), marcas={}
addEventListener('pointermove',e=>{raton=[e.clientX,e.clientY]},{passive:true})
function pintaCielo(){
  if(!cielo) return
  const enI=inicio.getBoundingClientRect().bottom>-vh*.6, rc=contacto.getBoundingClientRect(), enC=rc.top<vh
  if(!enI&&!enC) return
  const s=quieto?0:(performance.now()-t0)/1000, der=raton&&!quieto?(raton[0]/vw-.5)*3:0
  $('#cielo').style.setProperty('--g',enC?.75:(1-.82*tramo(p0,.2,.5)).toFixed(3))
  if(enC){ // aquí, el cielo a su hora exacta
    const v=cielo.pintar({fecha:new Date(+base+(performance.now()-t0)),acimut:der,altura:vw<761?46:34,campo:vw<761?84:72,raton,lineas:.10})
    for(const o of v){const m=marcas[o.n]??=rot.appendChild(Object.assign(document.createElement('span'),{textContent:o.n})); m.style.transform=`translate(${o.x}px,${o.y-rc.top}px)${o.x>vw-110?' translateX(calc(-100% - 1.4em))':''}`; m.style.opacity=o.ve&&o.y<vh*.62?.9:0}
  } else { const z=quieto?0:tramo(p0,.05,1); cielo.pintar({fecha:new Date(+base+s*3e4+z*2.6*36e5),acimut:der+z*14,altura:30+38*z,campo:74-10*z,raton,lineas:.05*tramo(p0,.46,.7),luz:1+.5*tramo(p0,.3,.6)}) }
}
$('.hora').textContent='El cielo de Cebolla, '+new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',dateStyle:'long',timeStyle:'short'}).format(base)

/* --- cómo se hizo --- */
const tira=$('.tira'), pasos=$$('.paso'), bb=$('.bb8'), bola=$('.bola'), cab=$('.cabeza'), rail=$('.rail')
const px=i=>pasos[i].offsetLeft-parseFloat(getComputedStyle(tira).paddingLeft), actual=()=>{const x=tira.scrollLeft; if(x>=tira.scrollWidth-tira.clientWidth-4) return pasos.length-1; let b=0; pasos.forEach((p,i)=>{if(px(i)<=x+vw*.18)b=i}); return b}
const irA=(i,c='smooth')=>tira.scrollTo({left:px(lim(i,0,pasos.length-1)),behavior:quieto?'auto':c})
let destino=null, reloj; const mueve=d=>{const i=lim((destino??actual())+d,0,pasos.length-1); destino=i; irA(i); clearTimeout(reloj); reloj=setTimeout(()=>destino=null,900)}
$('#antes').onclick=()=>mueve(-1); $('#luego').onclick=()=>mueve(1)
tira.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();mueve(1)} if(e.key==='ArrowLeft'){e.preventDefault();mueve(-1)}})
let bx=0, vis=0
function rueda(){ // BB-8 rueda por la línea del tiempo hasta la fecha de la foto
  if(!visto(tira.parentElement)) return
  const x=tira.scrollLeft; let i=0; while(i<pasos.length-1&&px(i+1)<=x) i++
  const a=px(i), b=i<pasos.length-1?px(i+1):a+1, f=lim((x-a)/(b-a)), t0=+pasos[i].dataset.t, t1=+(pasos[i+1]??pasos[i]).dataset.t
  let t=t0+(t1-t0)*f; if(x>=tira.scrollWidth-tira.clientWidth-4) t=1
  const W=rail.clientWidth, meta=t*W; const v=(meta-bx)*(quieto?1:.12); bx+=v; vis+=(v-vis)*.2
  bb.style.transform=`translateX(${bx}px)`; bola.style.transform=`rotate(${bx/(29*.83)*57.3}deg)`; cab.style.transform=`rotate(${lim(vis*2.4,-24,24)}deg)`
}
{ const l=$('.linea'); let d=false; const lleva=(e,c)=>{const r=rail.getBoundingClientRect(), t=lim((e.clientX-r.left)/r.width); let b=0; pasos.forEach((p,i)=>{if(Math.abs(p.dataset.t-t)<Math.abs(pasos[b].dataset.t-t))b=i}); irA(b,c)}
  l.onpointerdown=e=>{d=true;l.setPointerCapture(e.pointerId);lleva(e,'smooth')}; l.onpointermove=e=>{if(d)lleva(e,'auto')}; l.onpointerup=l.onpointercancel=()=>d=false }
{ let x0=null,s0=0,movido=false,vel=0,ux=0 // arrastrar con el ratón
  tira.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return; x0=ux=e.clientX;s0=tira.scrollLeft;movido=false;vel=0})
  addEventListener('pointermove',e=>{if(x0===null)return; if(Math.abs(e.clientX-x0)>5&&!movido){movido=true;tira.classList.add('agarra')} if(movido){tira.scrollLeft=s0-(e.clientX-x0);vel=.7*vel+.3*(ux-e.clientX);ux=e.clientX}})
  addEventListener('pointerup',()=>{if(x0===null)return; x0=null; const sigue=()=>{if(Math.abs(vel)<.5||x0!==null)return; tira.scrollLeft+=vel;vel*=.94;requestAnimationFrame(sigue)}; sigue(); setTimeout(()=>tira.classList.remove('agarra'),0)})
  tira.addEventListener('click',e=>{if(movido){e.preventDefault();e.stopPropagation();movido=false}},true); tira.addEventListener('dragstart',e=>e.preventDefault()) }

/* --- vídeo de YouTube, solo al pulsar --- */
$('.video a').addEventListener('click',e=>{e.preventDefault(); const c=e.currentTarget.parentElement, f=document.createElement('iframe'); f.src=`https://www.youtube-nocookie.com/embed/${c.dataset.yt}?autoplay=1`; f.title='Motorización de la montura Dobson'; f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen=true; c.replaceChildren(f)})

/* --- filtros --- */
const fichas=$$('.rejilla li'), filtros=$$('.filtros button')
filtros.forEach(b=>b.onclick=()=>{const hacer=()=>{filtros.forEach(x=>x.setAttribute('aria-pressed',x===b)); fichas.forEach(l=>l.hidden=!!b.dataset.f&&!l.dataset.c.split(' ').includes(b.dataset.f))}; hacer()})

/* --- visor --- */
const album=JSON.parse($('#album').textContent), visor=$('#visor'), marco=$('.marco'), pie=$('p',visor); let lista=[], cur=0
function pon(i){ cur=(i+lista.length)%lista.length; const o=lista[cur]; let m
  if(o.v){m=document.createElement('video');Object.assign(m,{src:`video/${o.id.slice(2)}.mp4`,poster:`img/cielo/${o.id}.webp`,controls:true,loop:true,muted:true,autoplay:true,playsInline:true})}
  else {m=new Image();m.src=o.src;m.alt=o.pie;m.onclick=e=>{m.style.transformOrigin=`${e.offsetX}px ${e.offsetY}px`;m.classList.toggle('lupa')}}
  marco.replaceChildren(m); pie.textContent=o.pie; if(o.eq) pie.append(Object.assign(document.createElement('em'),{textContent:o.eq})); if(lista[cur+1]?.src) new Image().src=lista[cur+1].src }
const cierra=()=>visor.close(), abrirVisor=(l,i)=>{lista=l;pon(i);visor.showModal()}
visor.addEventListener('close',()=>marco.replaceChildren())
$('.cerrar',visor).onclick=cierra; $('.ant',visor).onclick=()=>pon(cur-1); $('.sig',visor).onclick=()=>pon(cur+1)
visor.addEventListener('keydown',e=>{if(e.key==='ArrowRight')pon(cur+1);if(e.key==='ArrowLeft')pon(cur-1)})
{let x=null; marco.addEventListener('touchstart',e=>x=e.touches.length===1?e.touches[0].clientX:null,{passive:true}); marco.addEventListener('touchend',e=>{if(x===null)return; const d=e.changedTouches[0].clientX-x; if(Math.abs(d)>60&&!$('.lupa',marco))pon(cur+(d<0?1:-1));x=null})}
const fotos=$$('.foto'), listaFotos=fotos.map(b=>({src:`img/obra-g/${b.dataset.foto}.webp`,pie:b.dataset.pie.replace(/<[^>]+>/g,'')}))
fotos.forEach((b,i)=>b.addEventListener('click',()=>abrirVisor(listaFotos,i)))
$$('[data-astro]').forEach(b=>b.addEventListener('click',()=>{const vis=fichas.filter(l=>!l.hidden||!b.closest('.rejilla')).map(l=>+$('button',l).dataset.astro); abrirVisor(vis.map(i=>{const [id,t,f,v,eq]=album[i];return {id,v,eq,pie:`${t} ${f}`,src:v?null:`img/cielo/${id}.webp`}}),vis.indexOf(+b.dataset.astro))}))

/* --- bucle --- */
crearCielo($('#cielo'),{ligero:vw<761}).then(c=>{cielo=c}).catch(e=>console.warn('cielo:',e))
let anchoAnt=0; new ResizeObserver(()=>{ if(innerWidth!==anchoAnt||Math.abs(innerHeight-vh)>140){anchoAnt=innerWidth;medir()} }).observe(document.body); addEventListener('load',medir); medir()
;(function bucle(){ if(!document.hidden){ if(!visor.open){portada();resto();rueda();pintaCielo()} } requestAnimationFrame(bucle) })()
