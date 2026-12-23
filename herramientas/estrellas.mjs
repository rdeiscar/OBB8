// Catálogo compacto: [AR, dec, magnitud, color B-V] en Float32, y las líneas de las constelaciones.
import {createRequire} from 'module'; import fs from 'fs'
const q=createRequire(import.meta.url), D='d3-celestial/data/'
const st=q(D+'stars.6.json').features.filter(f=>f.geometry.coordinates[1]>-52)
const a=new Float32Array(st.length*4); st.forEach((f,i)=>{const [r,d]=f.geometry.coordinates; a.set([r,d,f.properties.mag,parseFloat(f.properties.bv)||0.5],i*4)})
const seg=[]; for(const f of q(D+'constellations.lines.json').features) for(const l of f.geometry.coordinates) for(let i=1;i<l.length;i++) if(Math.max(l[i][1],l[i-1][1])>-52) seg.push(...l[i-1],...l[i])
fs.writeFileSync('dist/datos/estrellas.bin',Buffer.from(a.buffer)); fs.writeFileSync('dist/datos/lineas.bin',Buffer.from(new Float32Array(seg).buffer))
console.log(st.length,'estrellas',seg.length/4,'segmentos')
