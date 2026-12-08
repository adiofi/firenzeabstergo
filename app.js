import {places,byId,imagePath} from './data/places.js';
import {createStore,mapLinks} from './core.js';
import {Sound} from './sound.js';
import {FirenzeMap} from './map.js?v=3';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let storage;try{storage=localStorage;}catch{}
const store=createStore(storage,places.map(p=>p.id));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const applyMotion=()=>document.body.classList.toggle('no-motion',!store.prefs.motion||reduced.matches);
applyMotion();reduced.addEventListener('change',applyMotion);
let active=places[0],currentFilter='all',scene='gate',map,credits=null,introTimer,toastTimer,collectionLoaded=false,imageIndex=0,appStarted=false;
const sound=new Sound(store.prefs,{onMessage:toast,onSpeech:renderSpeech});
function icon(id){return `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;}
function flash(){const el=$('.transition-shards');el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}
function toast(text){
 const node=$('#toast');const modal=$$('dialog[open]').at(-1);(modal||$('#app-shell')).append(node);node.textContent=text;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),4300);
}
function setScene(name){
 scene=name;for(const [id,value] of [['gate','gate'],['title-scene','title'],['journey','map']]){const n=$('#'+id);n.hidden=name!==value;if(name===value){n.classList.remove('revealing');void n.offsetWidth;n.classList.add('revealing');}}
 flash();if(name==='title')$('#title-title').focus({preventScroll:true});
}
function finishIntro(){clearTimeout(introTimer);if(scene!=='gate')return;setScene('title');}
function start(withMusic){
 if(appStarted)return;appStarted=true;
 store.prefs.music=withMusic;store.savePreferences();sound.unlock();$('#gate').classList.add('running');sound.effect();
 introTimer=setTimeout(finishIntro,(!store.prefs.motion||reduced.matches)?180:2650);
}
$('#activate').addEventListener('click',()=>start(true));$('#silent-start').addEventListener('click',()=>start(false));$('#skip-intro').addEventListener('click',finishIntro);
$('#enter-map').addEventListener('click',()=>{
 setScene('map');sound.resumePage();sound.effect();
 if(!map)map=new FirenzeMap($('#map-stage'),$('#map-world'),places,id=>{selectPlace(id);sound.effect();});
 requestAnimationFrame(()=>{map.fit();selectPlace(active.id);});
 const deep=location.hash.match(/^#recuerdo=([a-z-]+)$/)?.[1];if(deep&&byId[deep])openPlace(deep);
});
$('#back-title').addEventListener('click',()=>{setScene('title');sound.effect();});
function selectPlace(id){
 active=byId[id]||places[0];$('#preview-name').textContent=active.short;$('#preview-subtitle').textContent=active.subtitle;$('#preview-kind').textContent=store.visited.has(active.id)?'Recuerdo sincronizado':active.kind==='historia'?'Historia de Ezio':'Exploración del Animus';$('#preview-image').src=imagePath(active,'recreacion');$('#preview-image').alt=`${active.name} · recreación artística`;
 map?.select(active.id,store.visited);updateProgress();
}
selectPlace(active.id);
$('#open-place').addEventListener('click',()=>openPlace(active.id));
$('#zoom-in').addEventListener('click',()=>map?.zoom(1.3));$('#zoom-out').addEventListener('click',()=>map?.zoom(1/1.3));$('#fit-map').addEventListener('click',()=>map?.fit());
function setTab(tab){
 const isMap=tab==='map';$('#map-view').hidden=!isMap;$('#collection-view').hidden=isMap;
 for(const [id,selected] of [['nav-map',isMap],['nav-memories',!isMap]]){const button=$('#'+id);button.classList.toggle('active',selected);if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}
 if(!isMap){renderCollection();collectionLoaded=true;}else requestAnimationFrame(()=>map?.fit());sound.effect();
}
$('#nav-map').addEventListener('click',()=>setTab('map'));$('#nav-memories').addEventListener('click',()=>setTab('collection'));
function updateProgress(){
 const count=store.visited.size;$('#progress-label').textContent=`${count} de 14 recuerdos`;$('#collection-progress').textContent=count===14?'Los catorce recuerdos forman ya parte de vuestro viaje.':`${count} de 14 lugares guardados en vuestro viaje.`;
}
function renderCollection(){
 updateProgress();const query=$('#place-search').value.trim().toLocaleLowerCase('es');
 const list=places.filter(p=>(currentFilter==='all'||(currentFilter==='visited'?store.visited.has(p.id):p.kind===currentFilter))&&`${p.name} ${p.subtitle} ${p.area}`.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(query.normalize('NFD').replace(/\p{Diacritic}/gu,'')));
 const container=$('#place-list');container.replaceChildren();
 for(const p of list){const b=document.createElement('button');b.type='button';b.className='memory-card'+(store.visited.has(p.id)?' visited':'');const im=document.createElement('img');im.src=imagePath(p);im.alt='';im.loading='lazy';im.width=83;im.height=83;const copy=document.createElement('div'),h=document.createElement('h3'),sub=document.createElement('p'),tag=document.createElement('span');h.textContent=p.name;sub.textContent=p.subtitle;tag.className='memory-tag';tag.textContent=store.visited.has(p.id)?'Recuerdo sincronizado':p.kind==='historia'?'Historia de Ezio':'Exploración';copy.append(h,sub,tag);b.append(im,copy);b.addEventListener('click',()=>openPlace(p.id));container.append(b);}
 if(!list.length){const p=document.createElement('p');p.className='empty-state';p.textContent=currentFilter==='visited'?'Vuestro viaje acaba de comenzar. Marcad un lugar cuando lo visitéis.':'No hay recuerdos que coincidan con esa búsqueda.';container.append(p);}
}
$('#place-search').addEventListener('input',renderCollection);
$$('.filter').forEach(button=>button.addEventListener('click',()=>{currentFilter=button.dataset.filter;$$('.filter').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});renderCollection();}));
const placeDialog=$('#place-dialog');
async function loadCredits(){if(credits)return credits;try{const r=await fetch('./data/image-credits.json');if(!r.ok)throw Error('credits');credits=await r.json();return credits;}catch{return null;}}
function openPlace(id,{push=true}={}){
 const p=byId[id];if(!p)return;sound.stopSpeech();selectPlace(id);imageIndex=0;
 $('#place-name').textContent=p.name;$('#place-area').textContent=p.area;$('#detail-category').textContent=`${p.kind==='historia'?'Historia de Ezio':'Exploración'} · ${p.period}`;
 const narrative=$('#narrative');narrative.replaceChildren();p.paragraphs.forEach((text,index)=>{const paragraph=document.createElement('p');paragraph.textContent=text;paragraph.dataset.paragraph=index;narrative.append(paragraph);});
 const track=$('#carousel-track');track.replaceChildren();for(const [type,label] of [['real','Fotografía real'],['recreacion','Recreación artística · IA']]){const figure=document.createElement('figure'),im=document.createElement('img');im.src=imagePath(p,type);im.alt=`${p.name} · ${label.toLowerCase()}`;im.width=1200;im.height=750;im.decoding='async';figure.append(im);track.append(figure);}
 $('#image-label').textContent='Fotografía real';$('#image-count').textContent='1 / 2';$('#carousel-dots').children[0].classList.add('active');$('#carousel-dots').children[1].classList.remove('active');updateImage(0);updateVisitButton();renderSources(p);
 const next=places[(places.indexOf(p)+1)%places.length];$('#next-place').textContent=next.name;$('#next-place').dataset.id=next.id;
 if(!placeDialog.open){placeDialog.showModal();if(push)history.pushState({firenzePlace:id},'',`#recuerdo=${id}`);}else if(push)history.replaceState({firenzePlace:id},'',`#recuerdo=${id}`);
 placeDialog.scrollTop=0;requestAnimationFrame(()=>{track.scrollLeft=0;});sound.effect();
}
async function renderSources(p){
 const node=$('#place-sources');node.replaceChildren();const ul=document.createElement('ul');for(const [label,url] of p.sources){const li=document.createElement('li'),a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li);}node.append(ul);
 const data=await loadCredits();if(active.id!==p.id)return;const info=data?.places.find(item=>item.id===p.id);
 if(info){const credit=document.createElement('p');credit.append(document.createTextNode(`Fotografía: ${info.photo_credit.author}. `));const a=document.createElement('a');a.href=info.photo_credit.source_page;a.textContent='Ver fuente';a.target='_blank';a.rel='noopener noreferrer';const license=document.createElement('a');license.href=info.photo_credit.license_url;license.textContent=info.photo_credit.license;license.target='_blank';license.rel='noopener noreferrer';credit.append(a,document.createTextNode(' · '),license,document.createTextNode('. Recortada y redimensionada.'));node.append(credit);}
 const note=document.createElement('p');note.textContent='La segunda imagen es una recreación artística generada con IA, no una captura oficial ni una reconstrucción histórica exacta.';node.append(note);
 if(info?.illustration?.photo_reference_used){const ref=document.createElement('a');ref.href=info.illustration.reference_credit;ref.target='_blank';ref.rel='noopener noreferrer';ref.textContent=`Referencia de la recreación · ${info.illustration.license}`;node.append(ref);}
}
function updateVisitButton(){const visited=store.visited.has(active.id);$('#visit-place span').textContent=visited?'Recuerdo sincronizado':'Marcar como visitado';$('#visit-place').setAttribute('aria-pressed',String(visited));}
$('#visit-place').addEventListener('click',()=>{const visited=store.toggleVisited(active.id);updateVisitButton();selectPlace(active.id);if(collectionLoaded)renderCollection();sound.effect(visited?'visit':'tap');flash();toast(visited?(store.visited.size===14?'Florencia ya forma parte de vuestra memoria':'Recuerdo sincronizado'):'Lugar retirado de los visitados');});
$('#close-place').addEventListener('click',()=>placeDialog.close());
placeDialog.addEventListener('close',()=>{sound.stopSpeech();if(history.state?.firenzePlace)history.back();});
window.addEventListener('popstate',()=>{if(history.state?.firenzePlace&&byId[history.state.firenzePlace])openPlace(history.state.firenzePlace,{push:false});else if(placeDialog.open)placeDialog.close();});
$('#next-place').addEventListener('click',e=>openPlace(e.currentTarget.dataset.id));
function updateImage(index){imageIndex=index;$('#image-label').textContent=index===0?'Fotografía real':'Recreación artística · IA';$('#image-count').textContent=`${index+1} / 2`;$$('#carousel-dots button').forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index));});}
let scrollFrame=0;
$('#carousel-track').addEventListener('scroll',()=>{cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(()=>{const el=$('#carousel-track');if(el.clientWidth)updateImage(Math.min(1,Math.round(el.scrollLeft/el.clientWidth)));});},{passive:true});
$$('#carousel-dots button').forEach((b,i)=>b.addEventListener('click',()=>$('#carousel-track').scrollTo({left:$('#carousel-track').clientWidth*i,behavior:document.body.classList.contains('no-motion')?'instant':'smooth'})));
$('#narrate').addEventListener('click',()=>{sound.resumePage();sound.toggleSpeech(active.paragraphs);});$('#stop-narration').addEventListener('click',()=>sound.stopSpeech());
function renderSpeech({state,paragraph}){
 const speaking=state==='speaking',paused=state==='paused';$('.narration-box')?.classList.toggle('speaking',speaking);$('#narrate-label').textContent=speaking?'Pausar relato':paused?'Reanudar relato':'Escuchar relato';$('#narrate .play-disc').innerHTML=icon(speaking?'pause':'play');$('#stop-narration').hidden=state==='idle';
 $('#narration-status').textContent=speaking?(store.prefs.music&&store.prefs.duck?'Música atenuada durante el relato':'Escuchando la memoria del lugar'):paused?'Relato en pausa · al reanudar puede repetirse la última frase':'Una historia para escuchar mirando el lugar';
 $$('#narrative p').forEach((p,i)=>p.classList.toggle('reading',state!=='idle'&&i===paragraph));
}
function syncSettings(){
 for(const [id,key] of [['music-enabled','music'],['duck-enabled','duck'],['effects-enabled','effects'],['motion-enabled','motion']])$('#'+id).checked=store.prefs[key];
 for(const [id,key,output] of [['music-volume','musicVolume','music-value'],['voice-volume','voiceVolume','voice-value']]){const el=$('#'+id);el.value=store.prefs[key];el.style.setProperty('--range',el.value+'%');$('#'+output).textContent=el.value+' %';}
 $$('.sound-open').forEach(b=>b.querySelector('use')?.setAttribute('href',store.prefs.music?'#i-sound':'#i-mute'));
}
$$('.sound-open').forEach(b=>b.addEventListener('click',()=>{syncSettings();$('#sound-dialog').showModal();sound.effect();}));
for(const [id,key] of [['music-enabled','music'],['duck-enabled','duck'],['effects-enabled','effects'],['motion-enabled','motion']])$('#'+id).addEventListener('change',e=>{sound.setPreference(key,e.target.checked);store.savePreferences();syncSettings();applyMotion();});
for(const [id,key] of [['music-volume','musicVolume'],['voice-volume','voiceVolume']])$('#'+id).addEventListener('input',e=>{sound.setPreference(key,Number(e.target.value));store.savePreferences();syncSettings();});
syncSettings();
$$('.close-dialog').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$$('.sheet').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}));
$$('.about-open').forEach(b=>b.addEventListener('click',()=>$('#about-dialog').showModal()));
$('#open-maps').addEventListener('click',()=>{
 const urls=mapLinks(active);$('#apple-maps').href=urls.apple;$('#google-maps').href=urls.google;$('#maps-place').textContent=active.name;
 const isAndroid=/Android/i.test(navigator.userAgent);$('#apple-maps').hidden=isAndroid;$('#maps-dialog').showModal();
});
for(const id of ['apple-maps','google-maps'])$('#'+id).addEventListener('click',()=>{sound.leavePage();$('#maps-dialog').close();});
$$('.fullscreen').forEach(button=>button.addEventListener('click',async()=>{
 sound.effect();try{
  if(document.fullscreenElement){await document.exitFullscreen();try{screen.orientation.unlock();}catch{}return;}
  if(!$('#app-shell').requestFullscreen){$('#install-dialog').showModal();return;}
  await document.documentElement.requestFullscreen();try{await screen.orientation.lock('portrait');}catch{}
 }catch{$('#install-dialog').showModal();}
}));
document.addEventListener('fullscreenchange',()=>{$$('.fullscreen').forEach(b=>{const label=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa';b.setAttribute('aria-label',label);if(b.querySelector('span'))b.querySelector('span').textContent=label;});});
$('#dismiss-rotate').addEventListener('click',()=>$('#rotate-hint').classList.add('dismissed'));
window.addEventListener('orientationchange',()=>$('#rotate-hint').classList.remove('dismissed'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.leavePage();else if(sound.visibilityPaused)toast('Toca para recuperar el ambiente del viaje');});
document.addEventListener('pointerdown',()=>{if(sound.visibilityPaused)sound.resumePage();},{passive:true});
window.addEventListener('pagehide',()=>sound.leavePage());
if(!window.speechSynthesis){$('#narrate').disabled=true;$('#narrate-label').textContent='Lee el relato debajo';$('#narration-status').textContent='Este navegador no dispone de narración.';}
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
