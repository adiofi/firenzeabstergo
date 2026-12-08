import test from 'node:test';
import assert from 'node:assert/strict';
import {createStore,musicGain,speechChunks,mapLinks,project} from '../core.js';
import {places} from '../data/places.js';
const memory=()=>{const entries=new Map();return {getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};};
test('Muted music stays muted when narration ends',()=>{
 const p={music:false,musicVolume:30,duck:true};assert.equal(musicGain(p,true),0);assert.equal(musicGain(p,false),0);
 p.music=true;assert.ok(Math.abs(musicGain(p,true)-.036)<1e-10);assert.equal(musicGain(p,false),.3);
 p.duck=false;assert.equal(musicGain(p,true),.3);
});
test('Preferences survive reload; visited places can be toggled both ways',()=>{
 const db=memory(),first=createStore(db,places.map(p=>p.id));first.prefs.music=false;first.prefs.voiceVolume=55;first.savePreferences();assert.equal(first.toggleVisited('duomo'),true);
 const second=createStore(db,places.map(p=>p.id));assert.equal(second.prefs.music,false);assert.equal(second.prefs.voiceVolume,55);assert.ok(second.visited.has('duomo'));assert.equal(second.toggleVisited('duomo'),false);assert.equal(second.toggleVisited('fake'),false);
});
test('Corrupt storage, denied storage, stale IDs and out-of-range preferences are handled',()=>{
 const db=memory();db.setItem('firenze.preferences','invalid');assert.equal(createStore(db).prefs.musicVolume,30);
 db.setItem('firenze.preferences',JSON.stringify({musicVolume:300,voiceVolume:-5,music:'yes'}));db.setItem('firenze.visited','["duomo","obsolete"]');const result=createStore(db,['duomo']);assert.equal(result.prefs.musicVolume,100);assert.equal(result.prefs.voiceVolume,0);assert.equal(result.prefs.music,true);assert.deepEqual([...result.visited],['duomo']);
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('denied');}};const privateStore=createStore(denied,['duomo']);assert.equal(privateStore.savePreferences(),false);assert.equal(privateStore.toggleVisited('duomo'),true);
});
test('Narration chunks retain all text in order and preserve paragraph associations',()=>{
 for(const p of places){const chunks=speechChunks(p.paragraphs);assert.ok(chunks.every(c=>c.text.length<=200));assert.equal(chunks.map(c=>c.text).join(' ').replace(/\s+/g,' '),p.paragraphs.join(' ').replace(/\s+/g,' '));assert.deepEqual([...new Set(chunks.map(c=>c.paragraph))],[0,1,2]);}
});
test('Maps use actual coordinates and repository-relative images are not confused with map coordinates',()=>{
 for(const p of places){const links=mapLinks(p),google=new URL(links.google),apple=new URL(links.apple);assert.equal(google.searchParams.get('api'),'1');assert.equal(google.searchParams.get('query'),`${p.lat},${p.lon}`);assert.equal(apple.searchParams.get('q'),p.name);const pos=project(p.lat,p.lon);assert.ok(pos.x>0&&pos.x<2000&&pos.y>0&&pos.y<1900);}
 const left=project(43.77,11.25),right=project(43.77,11.26),north=project(43.78,11.25);assert.ok(left.x<right.x);assert.ok(north.y<left.y);
});
