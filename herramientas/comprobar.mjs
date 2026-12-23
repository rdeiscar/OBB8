// Comprueba dist/: textos del original ya corregidos, ficheros que existen, límites de Cloudflare y astronomía.
import fs from 'fs'; import path from 'path'; import * as A from 'astronomy-engine'; import {corrige} from './correcciones.mjs'
let mal=0; const ok=(c,t)=>{console.log(c?'bien ':'MAL  ',t); if(!c) mal++}
const txt=s=>s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g,' ').replace(/<br>/g,' ').replace(/<\/?(span|em|strong|a|time)\b[^>]*>/g,'').replace(/<[^>]+>/g,'\n').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&amp;/g,'&').replace(/[ \t\r]+/g,' ')
const norm=s=>s.replace(/\s+/g,' ').trim(), o=corrige(fs.readFileSync('original/live/index.html','utf8')), d=fs.readFileSync('dist/index.html','utf8')
const nuevo=norm(txt(d)), caps=JSON.parse('['+o.match(/const comoCaptions = \[([\s\S]*?)\];/)[1].trim()+']')
const bloques=[...o.replace(/<!--[\s\S]*?-->/g,'').matchAll(/<(h1|h2|p|button)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>norm(txt(m[2]))).filter(Boolean)
const faltan=[...bloques,...caps.map(norm)].filter(t=>!nuevo.includes(t)); ok(!faltan.length,`textos: ${bloques.length} bloques y ${caps.length} pies, faltan ${faltan.length} ${faltan.slice(0,4).join(' | ')}`)
const lk=s=>[...s.replace(/<!--[\s\S]*?-->/g,'').matchAll(/href="((?:https?:|mailto:)[^"]+)"/g)].map(m=>m[1]).filter(u=>!u.includes('fonts.googleapis')); const fl=lk(o).filter(u=>!d.includes(u)); ok(!fl.length,`enlaces: ${lk(o).length}, faltan ${fl}`)
const refs=new Set([...d.matchAll(/(?:src|href|poster|srcset)="([^"]+)"/g)].flatMap(m=>m[1].split(', ').map(x=>x.split(' ')[0])).filter(u=>u&&!/^(https?:|mailto:|#)/.test(u)))
for(const m of d.matchAll(/data-foto="([^"]+)"/g)) refs.add(`img/obra-g/${m[1]}.webp`)
for(const [id,,,v] of JSON.parse(d.match(/id="album"[^>]*>([\s\S]*?)<\/script>/)[1])){refs.add(`img/cielo/${id}.webp`); if(v) refs.add(`video/${id.slice(2)}.mp4`)}
const rotos=[...refs].filter(r=>!fs.existsSync('dist/'+r)); ok(!rotos.length,`ficheros enlazados: ${refs.size}, rotos ${rotos}`)
const todos=fs.readdirSync('dist',{recursive:true}).map(f=>path.join('dist',f)).filter(f=>fs.statSync(f).isFile()), t=todos.map(f=>fs.statSync(f).size); ok(todos.length<1000&&Math.max(...t)<25*2**20,`${todos.length} ficheros, ${(t.reduce((a,b)=>a+b)/2**20).toFixed(0)} MB, el mayor ${(Math.max(...t)/2**20).toFixed(1)} MB`)
const exif=todos.filter(f=>f.endsWith('.webp')&&fs.readFileSync(f).subarray(12).includes('EXIF')); ok(!exif.length,`fotos con metadatos: ${exif.length}`)
// astronomía: la proyección de src/cielo.js frente a la transformación completa de la biblioteca
const LAT=39+57/60+13/3600,LON=-(4+36/60+33.8/3600),R=Math.PI/180,obs=new A.Observer(LAT,LON,450); let peor=0
for(const f of ['2026-12-23T20:00:00Z','2027-06-21T01:00:00Z']) for(const [n,ra,de] of [['Sirio',101.287,-16.716],['Betelgeuse',88.793,7.407],['Polar',37.955,89.264],['Vega',279.235,38.784],['Antares',247.352,-26.432]]){
  const t=new Date(f), th=(A.SiderealTime(t)*15+LON)*R, H=th-ra*R, D=de*R, F=LAT*R, alt=Math.asin(Math.sin(F)*Math.sin(D)+Math.cos(F)*Math.cos(D)*Math.cos(H))/R
  const v=A.VectorFromSphere(new A.Spherical(de,ra,1),t), h=A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(t,obs),v),null); peor=Math.max(peor,Math.abs(h.lat-alt)) }
ok(peor<.5,`cielo: desviación máxima en altura ${peor.toFixed(2)}° (precesión desde J2000)`)
process.exit(mal?1:0)
