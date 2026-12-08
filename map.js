import {project,clamp} from './core.js';
export class FirenzeMap {
 constructor(stage,world,places,onSelect){
  this.stage=stage;this.world=world;this.places=places;this.onSelect=onSelect;this.x=0;this.y=0;this.scale=.4;this.pointers=new Map();this.gesture=null;this.moved=false;this.ready=false;
  const markers=world.querySelector('#markers');
  for(const p of places){const pos=project(p.lat,p.lon);const b=document.createElement('button');b.type='button';b.className='marker'+(['ponte-vecchio','duomo','santa-croce','santa-maria-novella','palazzo-pitti'].includes(p.id)?' major':'');b.dataset.id=p.id;b.style.left=`${pos.x}px`;b.style.top=`${pos.y}px`;b.setAttribute('aria-label',p.name);b.innerHTML='<span class="diamond" aria-hidden="true"></span><span class="marker-label"></span>';b.querySelector('.marker-label').textContent=p.short;b.addEventListener('click',e=>{e.stopPropagation();if(!this.moved){let id=p.id;if(e.detail>0&&Number.isFinite(e.clientX)){const r=this.stage.getBoundingClientRect();const nearest=this.places.map(place=>{const q=project(place.lat,place.lon);return {id:place.id,d:Math.hypot(r.left+this.x+q.x*this.scale-e.clientX,r.top+this.y+q.y*this.scale-e.clientY)};}).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<36)id=nearest.id;}this.onSelect(id);}});markers.append(b);}
  this.buttons=[...markers.children];
  stage.addEventListener('pointerdown',e=>this.down(e));stage.addEventListener('pointermove',e=>this.move(e));stage.addEventListener('pointerup',e=>this.up(e));stage.addEventListener('pointercancel',e=>this.up(e));
  stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();this.zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  stage.addEventListener('keydown',e=>{const key=e.key;if(['+','=','-','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(key)){e.preventDefault();if(key==='Home')this.fit();else if(key==='+'||key==='=')this.zoom(1.25);else if(key==='-')this.zoom(.8);else{this.x+=key==='ArrowLeft'?40:key==='ArrowRight'?-40:0;this.y+=key==='ArrowUp'?40:key==='ArrowDown'?-40:0;this.render();}}});
  this.observer=new ResizeObserver(()=>{if(this.ready)this.fit();});this.observer.observe(stage);
 }
 fit(){
  if(!this.stage.clientWidth||!this.stage.clientHeight)return;
  const points=this.places.map(p=>project(p.lat,p.lon));const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
  const top=this.stage.clientHeight<700?145:165;const bottom=this.stage.clientHeight<700?230:270;
  const height=Math.max(160,this.stage.clientHeight-top-bottom),width=this.stage.clientWidth-64;
  this.scale=clamp(Math.min(width/(maxX-minX+60),height/(maxY-minY+70)),.18,1);
  this.x=this.stage.clientWidth/2-(minX+maxX)/2*this.scale;this.y=top+height/2-(minY+maxY)/2*this.scale;this.ready=true;this.render();
 }
 zoom(factor,cx=this.stage.clientWidth/2,cy=this.stage.clientHeight*.45){
  const next=clamp(this.scale*factor,.18,2.4),ratio=next/this.scale;this.x=cx-(cx-this.x)*ratio;this.y=cy-(cy-this.y)*ratio;this.scale=next;this.render();
 }
 down(e){
  if(e.button&&e.button!==0)return;
  this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});this.moved=false;
  // Keep marker click targeting intact; capture only when a drag really starts.
  const list=[...this.pointers.values()];
  this.gesture=list.length===1?{type:'pan',startX:e.clientX,startY:e.clientY,x:this.x,y:this.y}:{type:'pinch',distance:Math.hypot(list[0].x-list[1].x,list[0].y-list[1].y),scale:this.scale};
 }
 move(e){
  if(!this.pointers.has(e.pointerId)||!this.gesture)return;
  this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const list=[...this.pointers.values()];
  if(list.length===1&&this.gesture.type==='pan'){
   const dx=e.clientX-this.gesture.startX,dy=e.clientY-this.gesture.startY;if(Math.hypot(dx,dy)>6){this.moved=true;this.stage.classList.add('dragging');try{this.stage.setPointerCapture(e.pointerId);}catch{}}
   if(this.moved){this.x=this.gesture.x+dx;this.y=this.gesture.y+dy;this.render();}
  }else if(list.length>=2){this.moved=true;const distance=Math.hypot(list[0].x-list[1].x,list[0].y-list[1].y);if(this.gesture.type!=='pinch'){this.gesture={type:'pinch',distance,scale:this.scale};return;}const r=this.stage.getBoundingClientRect(),cx=(list[0].x+list[1].x)/2-r.left,cy=(list[0].y+list[1].y)/2-r.top;this.zoom((distance/this.gesture.distance*this.gesture.scale)/this.scale,cx,cy);}
 }
 up(e){
  this.pointers.delete(e.pointerId);this.stage.classList.remove('dragging');try{if(this.stage.hasPointerCapture(e.pointerId))this.stage.releasePointerCapture(e.pointerId);}catch{}
  if(this.pointers.size===1){const p=[...this.pointers.values()][0];this.gesture={type:'pan',startX:p.x,startY:p.y,x:this.x,y:this.y};}else this.gesture=null;
  setTimeout(()=>{if(!this.pointers.size)this.moved=false;},0);
 }
 render(){
  // Constrain the camera to the map with a little paper margin.
  const w=this.stage.clientWidth,h=this.stage.clientHeight,ww=2000*this.scale,wh=1900*this.scale;
  this.x=ww>w?clamp(this.x,w-ww-70,70):(w-ww)/2;
  this.y=wh>h?clamp(this.y,h-wh-80,140):clamp(this.y,40,Math.max(40,h-wh));
  this.world.style.transform=`translate(${this.x}px,${this.y}px) scale(${this.scale})`;this.world.style.setProperty('--marker-scale',1/this.scale);
  this.buttons.forEach((b,index)=>{
   b.classList.toggle('crowded',this.scale<.46&&['duomo'].includes(b.dataset.id));
   // Keep the entire label on the same side of the pin as the visible map.
   const place=this.places[index],pos=project(place.lat,place.lon),screenX=this.x+pos.x*this.scale;
   b.classList.toggle('label-left',screenX<100);
   b.classList.toggle('label-right',screenX>w-100);
  });
 }
 select(id,visited){this.buttons.forEach(b=>{b.classList.toggle('selected',b.dataset.id===id);b.classList.toggle('visited',visited.has(b.dataset.id));b.setAttribute('aria-pressed',String(b.dataset.id===id));});}
}
