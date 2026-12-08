import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {places,imagePath} from '../data/places.js';
const root=new URL('../',import.meta.url),file=p=>new URL(p,root);
assert.equal(places.length,14);assert.equal(new Set(places.map(p=>p.id)).size,14);
for(const p of places){
 assert.ok(p.paragraphs.join(' ').split(/\s+/).length>=170&&p.paragraphs.join(' ').split(/\s+/).length<=210,`${p.id}: narrative length`);
 assert.ok(p.lat>43.7625&&p.lat<43.782&&p.lon>11.2425&&p.lon<11.271,`${p.id}: location outside map`);
 assert.ok(p.sources.length>=2);
 for(const source of p.sources)assert.equal(new URL(source[1]).protocol,'https:');
 for(const type of ['real','recreacion']){const f=await readFile(file(imagePath(p,type)));assert.equal(f.toString('ascii',0,4),'RIFF');assert.equal(f.toString('ascii',8,12),'WEBP');assert.ok(f.length>10000);}
}
const html=await readFile(file('index.html'),'utf8');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,'Duplicate HTML IDs');
for(const match of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)){await stat(file(match[1]));}
const css=await readFile(file('styles.css'),'utf8');for(const match of css.matchAll(/url\(['"]?(\.\/[^)'" ]+)['"]?\)/g))await stat(file(match[1]));
const manifest=JSON.parse(await readFile(file('manifest.webmanifest'),'utf8'));assert.equal(manifest.orientation,'portrait');assert.equal(manifest.start_url,'./');
for(const icon of manifest.icons)await stat(file(icon.src));
const credits=JSON.parse(await readFile(file('data/image-credits.json'),'utf8'));assert.equal(credits.places.length,14);
for(const p of places)assert.ok(credits.places.find(c=>c.id===p.id)?.photo_credit?.source_page);
const sw=await readFile(file('sw.js'),'utf8');for(const match of sw.matchAll(/'(\.\/[^']*)'/g))await stat(file(match[1]||'./'));
const total=(await Promise.all((await readdir(file('assets/images'))).map(async p=>(await stat(file('assets/images/'+p))).size))).reduce((a,b)=>a+b,0);
console.log(`Validated: 14 narratives (170–210 words), 28 WebP assets, geographic bounds, sources, local paths, PWA and cache entries. Images: ${(total/1e6).toFixed(2)} MB.`);
