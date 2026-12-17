'use strict';
(()=>{
 const edge=(x,a,b)=>Math.max(a,Math.min(x,b));
 const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 function attach({surface,overlay=surface,bounds,items,id,selected,set,blank}){
  let drag=null;
  const box=document.createElement('div');box.className='file-marquee';box.hidden=true;box.setAttribute('aria-hidden','true');overlay.append(box);
  function finish(restore){
   if(!drag)return;const d=drag;drag=null;d.events.abort();box.hidden=true;
   if(d.started&&restore)set(d.before);
   if(surface.hasPointerCapture(d.pointerId))surface.releasePointerCapture(d.pointerId);
  }
  surface.addEventListener('pointerdown',e=>{
   if(drag||!e.isPrimary||e.button!==0||e.pointerType==='touch'||!blank(e.target))return;
   const b=bounds();if(e.clientX<b.left||e.clientX>=b.right||e.clientY<b.top||e.clientY>=b.bottom)return;
   // A valid empty-space gesture must not start the browser's text drag.
   e.preventDefault();
   const events=new AbortController(),opts={signal:events.signal,capture:true};
   drag={pointerId:e.pointerId,x:e.clientX,y:e.clientY,before:new Set(selected()),mode:e.ctrlKey||e.metaKey?'toggle':e.shiftKey?'add':'replace',events,started:false};
   window.addEventListener('pointermove',move,{...opts,passive:false});
   window.addEventListener('pointerup',up,opts);
   window.addEventListener('pointercancel',event=>{if(event.pointerId===e.pointerId)finish(true);},opts);
   window.addEventListener('blur',()=>finish(true),opts);
   window.addEventListener('keydown',event=>{if(event.key!=='Escape')return;event.preventDefault();event.stopImmediatePropagation();finish(true);},opts);
  });
  surface.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId)finish(true);});
  function move(e){
   const d=drag;if(!d||e.pointerId!==d.pointerId)return;
   if(!d.started){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.started=true;window.getSelection()?.removeAllRanges();try{surface.setPointerCapture(e.pointerId);}catch{}}
   e.preventDefault();
   const b=bounds(),x=edge(e.clientX,b.left,b.right),y=edge(e.clientY,b.top,b.bottom),sx=edge(d.x,b.left,b.right),sy=edge(d.y,b.top,b.bottom);
   const r={left:Math.min(sx,x),right:Math.max(sx,x),top:Math.min(sy,y),bottom:Math.max(sy,y)};
   box.hidden=false;
   Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:r.right-r.left+'px',height:r.bottom-r.top+'px'});
   const hits=new Set();for(const el of items()){if(el.getClientRects().length&&intersects(r,el.getBoundingClientRect()))hits.add(id(el));}
   if(d.mode==='replace')set(hits);
   else{const next=new Set(d.before);for(const key of hits){if(d.mode==='toggle'&&next.has(key))next.delete(key);else next.add(key);}set(next);}
  }
  function up(e){
   if(!drag||e.pointerId!==drag.pointerId)return;
   if(drag.started)move(e);else if(drag.mode==='replace')set(new Set());
   finish(false);
  }
  return {cancel:()=>finish(false)};
 }
 function desktop({desktop,icons}){
  let chosen=new Set();const items=()=>[...icons.querySelectorAll('.shortcut[data-app]')];
  const refresh=()=>{for(const el of items())el.setAttribute('aria-pressed',String(chosen.has(el.dataset.app)));};
  const set=next=>{chosen=next;refresh();};
  const api=attach({surface:desktop,bounds:()=>{const r=desktop.getBoundingClientRect(),dock=desktop.querySelector('.dock');return {left:r.left,right:r.right,top:r.top,bottom:Math.min(r.bottom,dock?.getBoundingClientRect().top??r.bottom)};},items,id:el=>el.dataset.app,selected:()=>chosen,set,blank:el=>!desktop.inert&&!el.closest('.window,.dock,#appMenu,#fileContext,#fileDialog,.her-toast,button,input,textarea,a,[contenteditable]')});
  desktop.addEventListener('click',e=>{
   const icon=e.target.closest('#desktopIcons .shortcut');if(!icon)return;
   if(e.ctrlKey||e.metaKey){e.preventDefault();e.stopImmediatePropagation();const next=new Set(chosen),id=icon.dataset.app;if(next.has(id))next.delete(id);else next.add(id);set(next);}
   else if(chosen.size)set(new Set());
  },true);
  window.addEventListener('afterimage-files-changed',()=>{const keys=new Set(items().map(el=>el.dataset.app));set(new Set([...chosen].filter(id=>keys.has(id))));});
  return api;
 }
 window.afterimageMarquee={attach,desktop};
})();
