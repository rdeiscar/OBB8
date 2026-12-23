// Genera dist/index.html, estilos y programa. Los textos salen de original/live/index.html, con las correcciones de correcciones.mjs.
import fs from 'fs'; import {build} from 'esbuild'; import {corrige} from './correcciones.mjs'
const html=corrige(fs.readFileSync('original/live/index.html','utf8')).replace(/<!-- Sección Astrofotografía \n[\s\S]*?-->/,''), obra=JSON.parse(fs.readFileSync('herramientas/obra.json')), album=JSON.parse(fs.readFileSync('herramientas/cielo.json'))
const URL_WEB=process.env.URL_WEB||'https://rdeiscar.github.io/OBB8/'
const sec=id=>{const m=html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`)); if(!m) throw Error('falta '+id); return m[0]}
const limpia=s=>s.replace(/\s+class="[^"]*"/g,'').replace(/target="_blank"/g,'target="_blank" rel="noopener"').replace(/\s+/g,' ').trim()
const uno=(s,re)=>{const m=s.match(re); if(!m) throw Error('sin texto '+re); return limpia(m[1])}
const todos=(s,re)=>[...s.matchAll(re)].map(m=>limpia(m[1]))
const h2=id=>uno(sec(id),/<h2[^>]*>([\s\S]*?)<\/h2>/), ps=id=>todos(sec(id),/<p[^>]*>([\s\S]*?)<\/p>/g)
const caps=JSON.parse('['+html.match(/const comoCaptions = \[([\s\S]*?)\];/)[1].trim()+']'); if(caps.length!==57) throw Error('pies '+caps.length)
const entre=todos(html.split('<!-- Sección de imágenes')[1].split('</section>')[0],/<p[^>]*>([\s\S]*?)<\/p>/g)
const esc=s=>s.replace(/&(?!\w+;)/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const img=(n,alt,o={})=>{const [w,h,wm]=obra[n]; return `<img src="img/obra/${n}.webp" srcset="img/obra/${n}-m.webp ${wm}w, img/obra/${n}.webp ${w}w" sizes="${o.sizes||'(max-width:760px) 88vw, 45vw'}" width="${w}" height="${h}" alt="${esc(alt)}" ${o.ya?'':'loading="lazy"'} decoding="async"${o.extra||''}>`}
const abre=(n,alt,o)=>`<button class="foto" data-foto="${n}" data-pie="${esc(alt)}" aria-label="Ampliar: ${esc(alt.slice(0,80))}">${img(n,alt,o)}</button>`
const dia=s=>{const [d,m,a]=s.split('/').map(Number); return Date.UTC(a,m-1,d)/864e5}
const fch=f=>f.split('-').reverse().join('/')
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']

const aro=(c='')=>`<svg class="aro ${c}" viewBox="-104 -104 208 208" aria-hidden="true"><path fill="var(--aro,#E07F22)" fill-rule="evenodd" d="M0-100A100 100 0 1 1 0 100A100 100 0 1 1 0-100ZM0-71A71 71 0 1 0 0 71A71 71 0 1 0 0-71Z"/><g fill="var(--aro,#E07F22)">${[45,135,225,315].map(a=>`<path transform="rotate(${a})" d="M-10-74L-10-53Q-10-44 0-44Q10-44 10-53L10-74Z"/>`).join('')}</g><g fill="var(--panel,#2b2e30)"><path d="M-37-52Q0-74 37-52L27-31Q0-41-27-31Z"/><path d="M-37 52Q0 74 37 52L27 31Q0 41-27 31Z"/><rect x="-39" y="-17" width="78" height="9"/><rect x="-39" y="-3" width="78" height="9"/><rect x="-39" y="11" width="78" height="9"/></g></svg>`
const bb8=`<svg viewBox="-60 -112 120 164" aria-hidden="true"><clipPath id="cb"><circle r="49"/></clipPath><g class="bola"><circle r="50" fill="#f3f3f0" stroke="#2b2e30" stroke-width="2.5"/>${[[0,0,25],[0,-52,22],[45,26,22],[-45,26,22]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#E07F22" stroke-width="8" clip-path="url(#cb)"/>`).join('')}<path d="M-12-5h24v4h-24zM-12 3h24v4h-24z" fill="#2b2e30"/></g><g class="cabeza"><path d="M7-92V-109M15-90V-102" stroke="#2b2e30" stroke-width="2"/><path d="M-32-49Q-33-91 0-92Q33-91 32-49Q0-41-32-49Z" fill="#f3f3f0" stroke="#2b2e30" stroke-width="2.5"/><path d="M-27-74Q0-83 27-74L25-79Q0-90-25-79Z" fill="#E07F22"/><path d="M-31-55Q0-47 31-55" stroke="#8b9092" stroke-width="4" fill="none"/><circle cx="-3" cy="-68" r="9.5" fill="#15181a"/><circle cx="-6" cy="-71" r="2.4" fill="#fff" opacity=".8"/><circle cx="15" cy="-62" r="4" fill="#15181a"/></g></svg>`

// --- Cómo se hizo
let prev=null; const T0=dia('24/12/2021'),T1=dia('11/06/2025')
const tarjetas=caps.map((c,i)=>{const [f]=c.split(':'),d=dia(f),n=`BB8_${String(i+1).padStart(2,'0')}`,hueco=prev===null?0:Math.max(0,d-prev); let meses=''
  if(hueco>150){const a=new Date(prev*864e5),b=new Date(d*864e5),l=[]; for(let x=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,1));x<b;x.setUTCMonth(x.getUTCMonth()+1)) l.push(`<i>${MES[x.getUTCMonth()]}</i>`); meses=`<li class="vacio" style="--dias:${hueco}" aria-hidden="true">${l.join('')}</li>`}
  prev=d; const [w,h]=obra[n]
  return `${meses}<li class="paso${w<h?' alto':''}" data-t="${((d-T0)/(T1-T0)).toFixed(4)}" style="--ar:${(w/h).toFixed(4)}">${abre(n,c,{sizes:w<h?'(max-width:760px) 70vw, 36vw':'(max-width:760px) 88vw, 70vw'})}<p><time>${f}:</time>${esc(c.slice(f.length+1))}</p></li>`}).join('\n')
const anios=[2022,2023,2024,2025].map(a=>`<span style="left:${((dia('01/01/'+a)-T0)/(T1-T0)*100).toFixed(2)}%">${a}</span>`).join('')
const puntos=[...new Set(caps.map(c=>((dia(c.split(':')[0])-T0)/(T1-T0)*100).toFixed(2)))].map(x=>`<b style="left:${x}%"></b>`).join('')

// --- 1993 → 2026 (rótulos tomados de sus propias fotos)
const HIST=[['1993','Refractor Allstar 700mm + lápiz y papel'],['2019','Meade ETX125 · NextImage 5'],['2020','Meade ETX125 · NextImage 5'],['2021','Mak 127 · ZWO ASI 224'],['2022','Mak 180 · ZWO ASI 224'],['2025','Meade Lightbridge 16″ · ZWO ASI 662 MC'],['2026','Meade Lightbridge 16″ · ZWO ASI 662 MC · 676 MM']]
const pila=(x,n)=>HIST.map(([a],i)=>`<button class="${i?'':'on'}" data-astro="${album.findIndex(o=>o.id===ORI[x][i])}" aria-label="${n}, ${a}: ver foto original"><img src="img/cielo/h-${x}-${a}.webp" alt="" class="${i?'':'papel'}" loading="lazy" decoding="async"><span>${i<3?'':fch(album.find(o=>o.id===ORI[x][i]).f)+' · '}Ver original</span></button>`).join('')

const de_=id=>{const i=album.findIndex(a=>a.id===id); if(i<0) throw Error('álbum: '+id); return i}
const corto=a=>a.e.length?`${a.e[0]} · ${a.e[2]}`:''
// ficha de las piezas grandes: astro, fecha, equipo y acceso a la foto completa
const ficha=id=>{const a=album[de_(id)]; return `<div class="ficha"><strong>${esc(a.t)}</strong><time>${fch(a.f)}</time>${a.e.filter(Boolean).map(x=>`<span>${x}</span>`).join('')}<button data-astro="${de_(id)}">${a.v?'Ver vídeo original':'Ver foto original'}</button></div>`}
const ORI={j:['220817-historia-astrofotografia','220817-historia-astrofotografia','220817-historia-astrofotografia','210830-jupiter','220918-jupiter-ii','250914-jupiter','260220-jupiter-ii'],s:['220817-historia-astrofotografia','220817-historia-astrofotografia','220817-historia-astrofotografia','210831-saturno','220822-saturno-6-satelites','250731-saturno','261016-saturno-color']}
const FIL=[['','Todo'],['sol','Sol'],['luna','Luna'],['venus','Venus'],['marte','Marte'],['jupiter','Júpiter'],['saturno','Saturno'],['urano','Urano'],['eclipse','Eclipses']]
const rejilla=album.map((a,i)=>`<li data-c="${a.c}"><button data-astro="${i}" aria-label="${esc(a.t)}, ${fch(a.f)}${a.v?' (vídeo)':''}"><img src="img/cielo-t/${a.id}.webp" width="520" height="520" alt="" loading="lazy" decoding="async"><svg class="amplia" viewBox="0 0 20 20" aria-hidden="true"><path d="M12 2h6v6M8 18H2v-6M18 2l-7 7M2 18l7-7"/></svg></button><p>${a.v?'<svg viewBox="0 0 10 10" aria-label="Vídeo"><path d="M1 0l9 5-9 5z"/></svg>':''}${esc(a.t)} <time>${fch(a.f)}</time>${corto(a)?`<span>${a.e[0]}<br>${a.e[2]}</span>`:''}</p></li>`).join('\n')
const flickr=sec('astrofotografia').match(/href="(https:\/\/www\.flickr[^"]+)"/)[1]

const [introTxt]=ps('inicio'), [mitad,lema]=[introTxt.replace(/<em>.*$/,'').trim(),introTxt.match(/<em>.*<\/em>/)[0]]
const eq=ps('equipamiento'), de=ps('decoracion'), ag=ps('agradecimientos'), co=ps('contacto'), vi=ps('video-motorizacion')[0], ro=ps('robotbb8')[0]
const NAV=[['como',h2('como')],['equipamiento',h2('equipamiento')],['video-motorizacion','Motorización'],['astrofotografia',h2('astrofotografia')],['decoracion','Decoración'],['agradecimientos',h2('agradecimientos')],['robotbb8',h2('robotbb8')],['contacto',h2('contacto')]]
const escena=(c='')=>`<div class="noche ${c}"><picture><source media="(max-width:760px)" srcset="img/hero/noche-m.webp"><img class="campo" src="img/hero/noche.webp" alt="El observatorio BB8 de noche" width="3054" height="1500"${c?' loading="lazy"':' fetchpriority="high"'}></picture><img class="ojo" src="img/hero/ojo.webp" alt="" width="360" height="360"${c?' loading="lazy"':''}></div>`

const out=`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${uno(html,/<title>([\s\S]*?)<\/title>/)}</title>
<meta name="description" content="${esc(mitad.split('. ')[1])}.">
<meta property="og:title" content="${uno(html,/<title>([\s\S]*?)<\/title>/)}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES">
<meta property="og:image" content="${URL_WEB}img/compartir.jpg"><meta property="og:url" content="${URL_WEB}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#05070d">
<link rel="icon" href="favicon.ico"><link rel="apple-touch-icon" href="icono.png">
<link rel="preload" href="fuentes/michroma.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fuentes/garamond.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="estilo.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<canvas id="cielo" aria-hidden="true"></canvas>
<header class="barra"><a href="#inicio" aria-label="Inicio"><img src="img/logo.webp" width="256" height="256" alt="Observatorio BB8"></a>
<button class="abre" aria-expanded="false" aria-controls="nav">Menú</button>
<nav id="nav">${NAV.map(([i,t])=>`<a href="#${i}">${t}</a>`).join('')}</nav></header>
<main>
<section id="inicio"><div class="fijo">
${escena()}
<h1>${uno(sec('inicio'),/<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/ /g,' <br>').replace('<br>BB8','<br>BB8')}</h1>
<p class="intro"><span class="texto">${mitad}</span> ${lema}</p>
</div></section>
<div class="amanecer" aria-hidden="true"></div>

<section class="actual yeso">
${aro('grande')}
<figure class="a">${abre('Actual',entre[0],{sizes:'(max-width:760px) 88vw, 46vw'})}<figcaption>${entre[0]}</figcaption></figure>
<figure class="b">${abre('Loquere',entre[1],{sizes:'(max-width:760px) 88vw, 32vw'})}<figcaption>${entre[1]}</figcaption></figure>
</section>

<section id="como" class="yeso">
<h2>${h2('como')}</h2>
<ol class="tira" tabindex="0" aria-label="${h2('como')}">
${tarjetas}
</ol>
<div class="mando"><button id="antes">← Anterior</button>
<div class="linea" aria-hidden="true"><div class="rail">${puntos}${anios}<div class="bb8">${bb8}</div></div></div>
<button id="luego">Siguiente →</button></div>
</section>

<section id="equipamiento" class="yeso">
<h2>${h2('equipamiento')}</h2>
<figure class="e1">${abre('teles_01',eq[0])}<figcaption>${eq[0]}</figcaption></figure>
<figure class="e2">${abre('teles_02',eq[1])}<figcaption>${eq[1]}</figcaption></figure>
<figure class="e3">${abre('teles_03',eq[2])}<figcaption>${eq[2]}</figcaption></figure>
</section>
<section class="uv"><figure class="e4">${abre('teles_04',eq[3],{sizes:'(max-width:760px) 100vw, 56vw'})}<figcaption>${eq[3]}</figcaption></figure></section>

<section id="video-motorizacion" class="uv2">
<h2>${h2('video-motorizacion')}</h2>
<p>${vi}</p>
<div class="video" data-yt="eCJCVRelD8k"><a href="https://www.youtube.com/watch?v=eCJCVRelD8k" target="_blank" rel="noopener" aria-label="Reproducir: Motorización de la montura Dobson"><img src="img/obra-g/motorizacion.webp" width="1280" height="720" alt="Motorización de la montura Dobson" loading="lazy"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><path d="M40 30l32 20-32 20z"/></svg></a></div>
</section>

<section id="astrofotografia">
<div class="planeta"><div class="fijo"><video muted loop playsinline preload="none" poster="img/cielo-t/v-230924-jupiter.webp" src="video/jupiter-grande.mp4" aria-label="Júpiter girando, 24/09/2023"></video><h2>${h2('astrofotografia')}</h2>${ficha('v-230924-jupiter')}</div></div>

<div class="historia" style="--n:${HIST.length}"><div class="fijo"><div class="par"><div class="pila">${pila('j','Júpiter')}</div><div class="pila">${pila('s','Saturno')}</div></div>
<ol class="anios">${HIST.map(([a,q],i)=>`<li class="${i?'':'on'}"><strong>${a}</strong><span>${q}</span></li>`).join('')}</ol></div></div>

<div class="lleno sol"><div class="fijo"><img src="img/cielo/g-sol.webp" alt="Manchas solares" loading="lazy" width="2200" height="1247">${ficha('201110-sol-46-ph')}</div></div>

<div class="corona"><div class="fijo"><div class="anillos"><img class="on" src="img/cielo/g-ecl-1.webp" alt="Eclipse total de Sol" loading="lazy" width="1200" height="1200"><img src="img/cielo/g-ecl-2.webp" alt="" loading="lazy" width="1200" height="1200"><img src="img/cielo/g-ecl-3.webp" alt="" loading="lazy" width="1200" height="1200"></div>${ficha('260812-eclipse-original')}</div></div>

<div class="lleno luna"><div class="fijo"><img src="img/cielo/g-saturno-luna.webp" alt="Saturno junto al borde de la Luna" loading="lazy" width="1280" height="766">${ficha('240821-saturno-eclipse')}</div></div>

<div class="album">
<div class="filtros" role="group" aria-label="Filtrar">${FIL.map(([k,t],i)=>`<button data-f="${k}" aria-pressed="${!i}">${t}</button>`).join('')}<a href="${flickr}" target="_blank" rel="noopener">Flickr</a></div>
<ul class="rejilla">
${rejilla}
</ul></div>
</section>

<section id="decoracion">
<h2>${h2('decoracion')}</h2>
<p class="entrada">${de[0]}</p>
<div class="cuatro">
${['Arecibo','Constelaciones','Funda','Luz_BB8'].map((n,i)=>`<figure>${abre(n,de[i+1],{sizes:'(max-width:760px) 88vw, 24vw'})}<figcaption>${de[i+1]}</figcaption></figure>`).join('\n')}
</div>
</section>

<section id="agradecimientos">
<h2>${h2('agradecimientos')}</h2>
<div class="gracias">${ag.map(p=>`<p>${p}</p>`).join('\n')}</div>
<img class="familia" src="img/obra/Familia.webp" alt="Mi familia" loading="lazy" width="1280" height="856">
</section>

<section id="robotbb8">
${aro()}
<div><h2>${h2('robotbb8')}</h2><p>${ro}</p></div>
${abre('RobotBB8','Robot BB8',{sizes:'(max-width:760px) 70vw, 34vw'})}
</section>

<section id="contacto">
${escena('final')}
<div class="rotulos" aria-hidden="true"></div>
<div class="datos"><h2>${h2('contacto')}</h2>
${co.map(p=>`<p>${p}</p>`).join('\n')}
<p class="hora"></p></div>
</section>
</main>
<dialog id="visor" aria-label="Foto ampliada"><div class="marco"></div><p></p><button class="cerrar" aria-label="Cerrar">✕</button><button class="ant" aria-label="Anterior">←</button><button class="sig" aria-label="Siguiente">→</button></dialog>
<script id="album" type="application/json">${JSON.stringify(album.map(a=>[a.id,a.t,fch(a.f),a.v||0,a.e.filter(Boolean).join(' · ')]))}</script>
<script type="module" src="bb8.js"></script>
<script data-goatcounter="https://observatoriobb8.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>`
fs.writeFileSync('dist/index.html',out)
await build({entryPoints:['src/bb8.js','src/estilo.css'],outdir:'dist',bundle:true,minify:true,format:'esm',target:'es2020',external:['fuentes/*','img/*'],logLevel:'warning'})
fs.writeFileSync('dist/.nojekyll','')
if(process.env.CLOUDFLARE) fs.writeFileSync('dist/_headers',`/img/*\n  Cache-Control: public, max-age=2592000\n/video/*\n  Cache-Control: public, max-age=2592000\n/fuentes/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`)
fs.writeFileSync('dist/licencias.txt','Software y datos de terceros usados en esta web\n\n== astronomy-engine ==\n'+fs.readFileSync('node_modules/astronomy-engine/esm/astronomy.js','utf8').match(/\/\*\*[\s\S]*?\*\//)[0]+'\n\n== d3-celestial (catálogo de estrellas y constelaciones) ==\n'+fs.readFileSync('node_modules/d3-celestial/LICENSE','utf8')+['michroma','pinyon-script'].map(f=>`\n\n== ${f} ==\n`+fs.readFileSync(`node_modules/@fontsource/${f}/LICENSE`,'utf8')).join('')+'\n\n== EB Garamond ==\n'+fs.readFileSync('node_modules/@fontsource-variable/eb-garamond/LICENSE','utf8'))
console.log('index.html',(out.length/1024).toFixed(0)+' kB','programa',(fs.statSync('dist/bb8.js').size/1024).toFixed(0)+' kB')
