import {musicGain, speechChunks, clamp} from './core.js';
export class Sound {
 constructor(prefs,{onSpeech=()=>{},onMessage=()=>{}}={}){
  this.prefs=prefs;this.onSpeech=onSpeech;this.onMessage=onMessage;this.ctx=null;this.source=null;this.gain=null;this.buffer=null;this.loading=null;this.offset=0;this.startedAt=0;this.running=false;this.unlocked=false;this.ducked=false;this.speechStatus='idle';this.chunks=[];this.index=0;this.token=0;this.utterance=null;this.voice=null;this.visibilityPaused=false;
  this.synth=window.speechSynthesis;
  this.updateVoices=()=>{const voices=this.synth?.getVoices()||[];this.voice=voices.find(v=>v.lang.replace('_','-').toLowerCase()==='es-es'&&v.localService)||voices.find(v=>v.lang.replace('_','-').toLowerCase()==='es-es')||voices.find(v=>v.lang.startsWith('es'))||null;};
  this.updateVoices();this.synth?.addEventListener('voiceschanged',this.updateVoices);
 }
 unlock(){
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext){this.onMessage('Este navegador no permite reproducir el ambiente. Podéis seguir explorando.');return Promise.resolve();}
  if(!this.ctx){this.ctx=new AudioContext();this.gain=this.ctx.createGain();this.gain.gain.value=0;this.gain.connect(this.ctx.destination);}
  this.unlocked=true;
  // resume() is called synchronously from the user's gesture, before any fetch/await.
  const resume=this.ctx.resume().catch(()=>this.onMessage('Toca Sonido para activar la música.'));
  if(this.prefs.music) this.loadMusic().then(()=>{if(this.prefs.music&&!document.hidden)this.playMusic();}).catch(()=>{});
  return resume;
 }
 async loadMusic(){
  if(this.buffer)return this.buffer;
  if(this.loading)return this.loading;
  this.loading=(async()=>{const r=await fetch('./assets/audio/ambiente.mp3');if(!r.ok)throw Error('audio');this.buffer=await this.ctx.decodeAudioData(await r.arrayBuffer());return this.buffer;})();
  try{return await this.loading;}catch{this.loading=null;this.onMessage('La música no se ha podido cargar. Puedes volver a activarla en Sonido.');throw Error('music-load');}
 }
 playMusic(){
  if(!this.ctx||!this.buffer||this.running||!this.prefs.music)return;
  this.source=this.ctx.createBufferSource();this.source.buffer=this.buffer;this.source.loop=true;this.source.loopStart=0;this.source.loopEnd=this.buffer.duration;this.source.connect(this.gain);this.source.start(0,this.offset%this.buffer.duration);this.startedAt=this.ctx.currentTime;this.running=true;this.applyGain(.6);
 }
 pauseMusic(){
  if(!this.running||!this.ctx)return;
  this.offset=(this.offset+this.ctx.currentTime-this.startedAt)%(this.buffer?.duration||90);
  try{this.source.stop();this.source.disconnect();}catch{}this.source=null;this.running=false;
 }
 applyGain(seconds=.25){
  if(!this.ctx||!this.gain)return;
  const param=this.gain.gain;const now=this.ctx.currentTime;
  // Linear ramps through a GainNode work independently of the phone's master volume.
  param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);param.linearRampToValueAtTime(musicGain(this.prefs,this.ducked),now+seconds);
 }
 setPreference(key,value){
  this.prefs[key]=value;
  if(key==='music'){
   if(value){this.unlock();}else{this.applyGain(.2);setTimeout(()=>{if(!this.prefs.music)this.pauseMusic();},220);}
  }else if(key==='musicVolume'||key==='duck')this.applyGain(.18);
 }
 effect(type='tap'){
  if(!this.prefs.effects||!this.ctx||this.ctx.state!=='running')return;
  const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),now=this.ctx.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(type==='visit'?660:920,now);osc.frequency.exponentialRampToValueAtTime(type==='visit'?990:600,now+.07);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.022,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.15);osc.connect(gain);gain.connect(this.ctx.destination);osc.start(now);osc.stop(now+.16);osc.onended=()=>{osc.disconnect();gain.disconnect();};
 }
 narrate(paragraphs){
  if(!this.synth||!window.SpeechSynthesisUtterance){this.onMessage('La lectura en voz alta no está disponible. El relato completo está debajo.');return;}
  this.stopSpeech(false);this.updateVoices();this.chunks=speechChunks(paragraphs);this.index=0;this.speechStatus='speaking';this.ducked=true;this.applyGain(.25);this.speakChunk();
 }
 speakChunk(){
  if(this.speechStatus!=='speaking')return;
  const chunk=this.chunks[this.index];
  if(!chunk){this.stopSpeech();return;}
  const token=this.token;
  const utter=new SpeechSynthesisUtterance(chunk.text);this.utterance=utter;utter.lang='es-ES';if(this.voice)utter.voice=this.voice;utter.rate=.96;utter.pitch=1;utter.volume=clamp(this.prefs.voiceVolume,0,100)/100;
  this.onSpeech({state:'speaking',paragraph:chunk.paragraph});
  utter.onend=()=>{if(token!==this.token||this.speechStatus!=='speaking')return;this.index++;this.speakChunk();};
  utter.onerror=(event)=>{if(token!==this.token||['interrupted','canceled'].includes(event.error))return;this.stopSpeech();this.onMessage('La voz se ha interrumpido. Toca Escuchar relato para intentarlo de nuevo.');};
  try{this.synth.speak(utter);}catch{this.stopSpeech();this.onMessage('No se pudo iniciar la voz del dispositivo.');}
 }
 toggleSpeech(paragraphs){
  if(this.speechStatus==='speaking'){
   // Pause at sentence level: cancel avoids native iOS/Chrome resume deadlocks.
   this.speechStatus='paused';this.token++;this.synth.cancel();this.utterance=null;this.ducked=false;this.applyGain(1.2);this.onSpeech({state:'paused',paragraph:this.chunks[this.index]?.paragraph});
  }else if(this.speechStatus==='paused'){
   this.speechStatus='speaking';this.ducked=true;this.applyGain(.25);this.speakChunk();
  }else this.narrate(paragraphs);
 }
 stopSpeech(restore=true){
  this.token++;this.speechStatus='idle';this.synth?.cancel();this.utterance=null;this.chunks=[];this.index=0;this.ducked=false;if(restore){this.applyGain(1.2);if(this.prefs.music&&this.unlocked&&!document.hidden)this.ctx?.resume().then(()=>{if(!this.running)this.playMusic();}).catch(()=>{});}this.onSpeech({state:'idle',paragraph:-1});
 }
 leavePage(){
  this.visibilityPaused=this.running;
  this.pauseMusic();
  if(this.speechStatus==='speaking'){this.speechStatus='paused';this.token++;this.synth.cancel();this.utterance=null;this.ducked=false;this.onSpeech({state:'paused',paragraph:this.chunks[this.index]?.paragraph});}
 }
 resumePage(){
  // Called on a tap after returning; never force audio from visibilitychange.
  if(!this.unlocked)return;
  this.ctx?.resume().catch(()=>{});if(this.prefs.music)this.playMusic();this.visibilityPaused=false;
 }
}
