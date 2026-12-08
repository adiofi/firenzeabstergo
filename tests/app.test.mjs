import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
const root=new URL('../',import.meta.url);
const {document,window}=parseHTML(await readFile(new URL('index.html',root),'utf8'));
const wait=()=>new Promise(r=>setTimeout(r,25));
const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
const location={protocol:'https:',hash:''};
let historyEntries=[{state:null,hash:''}],historyIndex=0;
const history={state:null,pushState(state,_title,url){this.state=state;location.hash=url;historyEntries=historyEntries.slice(0,++historyIndex);historyEntries.push({state,hash:url});},replaceState(state,_title,url){this.state=state;location.hash=url;historyEntries[historyIndex]={state,hash:url};},back(){if(historyIndex){historyIndex--;const entry=historyEntries[historyIndex];this.state=entry.state;location.hash=entry.hash;window.dispatchEvent(new window.Event('popstate'));}}};
const spoken=[];
const synth={getVoices:()=>[{lang:'es-ES',localService:true,name:'Test voice'}],addEventListener(){},speak:u=>spoken.push(u),cancel(){}};
class Utterance{constructor(text){this.text=text;}}
const gain={value:0,cancelScheduledValues(){},setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;}};
class Context{constructor(){this.state='running';this.currentTime=0;this.destination={};}resume(){return Promise.resolve();}createGain(){return {gain:{...gain},connect(){},disconnect(){}};}createBufferSource(){return {connect(){},disconnect(){},start(){},stop(){}};}decodeAudioData(){return Promise.resolve({duration:90});}createOscillator(){return {frequency:{...gain},connect(){},disconnect(){},start(){},stop(){}};}}
window.AudioContext=Context;window.speechSynthesis=synth;window.SpeechSynthesisUtterance=Utterance;
window.location=location;window.history=history;
Object.defineProperty(document,'hidden',{value:false,writable:true});
for(const dialog of document.querySelectorAll('dialog')){dialog.open=false;dialog.showModal=function(){this.open=true;this.setAttribute('open','');};dialog.close=function(){this.open=false;this.removeAttribute('open');this.dispatchEvent(new window.Event('close'));};}
for(const el of document.querySelectorAll('.carousel-track')){el.scrollTo=function({left}){this.scrollLeft=left;this.dispatchEvent(new window.Event('scroll'));};Object.defineProperty(el,'clientWidth',{value:390});}
const stage=document.querySelector('#map-stage');stage.getBoundingClientRect=()=>({left:0,top:0,width:390,height:844});Object.defineProperty(stage,'clientWidth',{value:390});Object.defineProperty(stage,'clientHeight',{value:844});
const globals={window,document,localStorage:storage,location,history,SpeechSynthesisUtterance:Utterance,matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,ResizeObserver:class{observe(){}},screen:{orientation:{lock:async()=>{},unlock(){}}}};
for(const [key,value] of Object.entries(globals))Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Mozilla/5.0 (Android) Chrome'},configurable:true});
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url,root),'utf8')),arrayBuffer:async()=>new ArrayBuffer(8)});
await import('../app.js');
const $=s=>document.querySelector(s);
await test('Journey, collection, carousel, narration, settings and navigation work together',async t=>{
 await t.test('Start without music; intro can be skipped; title opens the real map',async()=>{
  $('#silent-start').click();$('#skip-intro').click();assert.equal($('#title-scene').hidden,false);$('#enter-map').click();await wait();assert.equal($('#journey').hidden,false);assert.equal(document.querySelectorAll('.marker').length,14);assert.match($('#map-world').style.transform,/scale/);assert.equal($('#preview-name').textContent,'Ponte Vecchio');
 });
 await t.test('Nearby map markers select the landmark nearest the tap',()=>{
  const values=$('#map-world').style.transform.match(/translate\(([-.0-9]+)px,([-.0-9]+)px\) scale\(([-.0-9]+)\)/);assert.ok(values);const [,tx,ty,scale]=values.map(Number);const x=(11.2562-11.2425)/(11.2710-11.2425)*2000;const y=(43.7820-43.7691)/(43.7820-43.7625)*1900;const event=new window.Event('click',{bubbles:true});Object.defineProperties(event,{detail:{value:1},clientX:{value:tx+x*scale},clientY:{value:ty+y*scale}});document.querySelector('.marker[data-id="loggia-dei-lanzi"]').dispatchEvent(event);assert.equal($('#preview-name').textContent,'Palazzo Vecchio');
 });
 await t.test('Collection has fourteen memories and searching narrows it',()=>{
  $('#nav-memories').click();assert.equal(document.querySelectorAll('.memory-card').length,14);$('#place-search').value='Duomo';$('#place-search').dispatchEvent(new window.Event('input'));assert.equal(document.querySelectorAll('.memory-card').length,2);assert.ok([...document.querySelectorAll('.memory-card h3')].some(h=>h.textContent.includes('Santa Maria del Fiore')));$('#place-search').value='';$('#place-search').dispatchEvent(new window.Event('input'));
 });
 await t.test('Each place opens a two-image story with real source links',async()=>{
  document.querySelectorAll('.memory-card')[4].click();await wait();assert.equal($('#place-dialog').open,true);assert.match($('#place-name').textContent,/Duomo/);assert.equal($('#carousel-track').children.length,2);assert.equal(document.querySelectorAll('#narrative p').length,3);assert.ok($('#place-sources').querySelectorAll('a').length>=3);$('#carousel-dots').children[1].click();await wait();assert.equal($('#image-count').textContent,'2 / 2');assert.match($('#image-label').textContent,/Recreación/);
 });
 await t.test('Narration starts, pauses, resumes and stops; muted music is not enabled',()=>{
  $('#narrate').click();assert.ok(spoken.length);assert.equal(spoken.at(-1).lang,'es-ES');assert.equal(spoken.at(-1).volume,.8);assert.equal($('#narrate-label').textContent,'Pausar relato');$('#narrate').click();assert.equal($('#narrate-label').textContent,'Reanudar relato');$('#narrate').click();assert.equal($('#narrate-label').textContent,'Pausar relato');$('#stop-narration').click();assert.equal($('#narrate-label').textContent,'Escuchar relato');assert.equal(JSON.parse(values.get('firenze.preferences')).music,false);
 });
 await t.test('Visit persists and the control toggles back',()=>{
  $('#visit-place').click();assert.equal($('#visit-place').getAttribute('aria-pressed'),'true');assert.deepEqual(JSON.parse(values.get('firenze.visited')),['duomo']);assert.match($('#progress-label').textContent,/1 de 14/);$('#visit-place').click();assert.equal($('#visit-place').getAttribute('aria-pressed'),'false');assert.deepEqual(JSON.parse(values.get('firenze.visited')),[]);
 });
 await t.test('Android maps choice uses coordinates and hides Apple option',()=>{
  $('#open-maps').click();assert.equal($('#maps-dialog').open,true);assert.equal($('#apple-maps').hidden,true);assert.match($('#google-maps').getAttribute('href'),/api=1/);$('#maps-dialog').querySelector('.close-dialog').click();
 });
 await t.test('Volume and motion settings persist independently',()=>{
  $('#place-dialog .sound-open').click();assert.equal($('#sound-dialog').open,true);$('#voice-volume').value='60';$('#voice-volume').dispatchEvent(new window.Event('input'));$('#music-volume').value='15';$('#music-volume').dispatchEvent(new window.Event('input'));$('#motion-enabled').checked=false;$('#motion-enabled').dispatchEvent(new window.Event('change'));const prefs=JSON.parse(values.get('firenze.preferences'));assert.equal(prefs.voiceVolume,60);assert.equal(prefs.musicVolume,15);assert.equal(prefs.music,false);assert.equal(document.body.classList.contains('no-motion'),true);$('#sound-dialog .close-dialog').click();
 });
 await t.test('Fullscreen fallback is useful; closing the story stops its voice',()=>{
  $('#close-place').click();assert.equal($('#place-dialog').open,false);document.querySelector('.fullscreen').click();assert.equal($('#install-dialog').open,true);$('#install-dialog .close-dialog').click();
 });
});
await test('Every memory can be opened from the collection and advanced without retaining speech',async()=>{
 $('#nav-memories').click();$('#place-search').value='';$('#place-search').dispatchEvent(new window.Event('input'));
 const cards=[...document.querySelectorAll('.memory-card')];assert.equal(cards.length,14);
 for(const card of cards){card.click();await wait();assert.equal($('#place-dialog').open,true);assert.equal($('#carousel-track').children.length,2);assert.equal($('#narrate-label').textContent,'Escuchar relato');assert.ok($('#narrative').textContent.length>850);$('#close-place').click();assert.equal($('#place-dialog').open,false);}
});
