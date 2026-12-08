export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const project = (lat, lon) => ({x:(lon-11.2425)/(11.2710-11.2425)*2000,y:(43.7820-lat)/(43.7820-43.7625)*1900});
export function musicGain(prefs, speaking=false) {
  return prefs.music ? clamp(Number(prefs.musicVolume)||0,0,100)/100 * (speaking && prefs.duck ? .12 : 1) : 0;
}
export function speechChunks(paragraphs, max=200) {
 const chunks=[];
 paragraphs.forEach((text, paragraph)=>{
  // Short utterances avoid long native-synthesizer stalls. Preserve every word.
  const sentences=text.match(/[^.!?]+[.!?]+(?:[»”"'])?|[^.!?]+$/gu)||[text];
  for(const sentence of sentences){
   let buffer='';
   for(const word of sentence.trim().split(/\s+/u)){
    if(buffer && buffer.length+word.length+1>max){chunks.push({text:buffer,paragraph});buffer='';}
    buffer+=(buffer?' ':'')+word;
   }
   if(buffer) chunks.push({text:buffer,paragraph});
  }
 });
 return chunks;
}
export function mapLinks(place){
 const coords=`${place.lat},${place.lon}`;
 return {apple:`https://maps.apple.com/?ll=${coords}&q=${encodeURIComponent(place.name)}`,google:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coords)}`};
}
const defaults={music:true,musicVolume:30,voiceVolume:80,duck:true,effects:true,motion:true};
export function createStore(storage, validIds=[]){
 const allowed=new Set(validIds);
 const read=(key,fallback)=>{try{return JSON.parse(storage?.getItem(key)||'null')??fallback;}catch{return fallback;}};
 const write=(key,value)=>{try{storage?.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
 const raw=read('firenze.preferences',{});const prefs={...defaults};
 for(const k of ['music','duck','effects','motion'])if(typeof raw?.[k]==='boolean')prefs[k]=raw[k];
 for(const k of ['musicVolume','voiceVolume'])if(Number.isFinite(raw?.[k]))prefs[k]=clamp(raw[k],0,100);
 const ids=read('firenze.visited',[]);
 const visited=new Set(Array.isArray(ids)?ids.filter(id=>allowed.has(id)):[]);
 return {prefs,visited,savePreferences:()=>write('firenze.preferences',prefs),toggleVisited(id){if(!allowed.has(id))return false;if(visited.has(id))visited.delete(id);else visited.add(id);write('firenze.visited',[...visited]);return visited.has(id);}};
}
