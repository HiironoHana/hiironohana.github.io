'use strict';
(()=>{
 const desk=document.getElementById('desktop');
 let held=null,suppress=null;
 function eligible(target){
  if(!target?.closest||desk.inert||!desk.contains(target))return null;
  const file=target.closest('.ex-files');
  if(file)return target.closest('[data-entry]')||file;
  if(target.closest('.window,.dock,#appMenu,#fileContext,#fileDialog'))return null;
  return target.closest('button.shortcut,.touch-wall,.head-bop,.files')||
   (target===desk?desk:null);
 }
 const listener={passive:true,capture:true};
 function cancel(){if(held)clearTimeout(held.timer);held=null;}
 document.addEventListener('pointerdown',e=>{
  suppress=null;cancel();
  if(e.pointerType!=='touch'||!e.isPrimary)return;
  const hit=eligible(e.target);if(!hit)return;
  const h={id:e.pointerId,x:e.clientX,y:e.clientY,hit,timer:0};
  h.timer=setTimeout(()=>{
   if(held!==h||!eligible(hit)||!hit.isConnected)return;
   suppress={id:h.id,x:h.x,y:h.y,until:Infinity};
   const event=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:h.x,clientY:h.y});
   const accepted=!hit.dispatchEvent(event);
   if(!accepted)suppress=null;
   cancel();
  },460);
  held=h;
 },listener);
 document.addEventListener('pointermove',e=>{
  if(held?.id===e.pointerId&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>11)cancel();
 },listener);
 function end(e){
  if(held?.id===e.pointerId)cancel();
  if(suppress?.id===e.pointerId)suppress.until=performance.now()+800;
 }
 document.addEventListener('pointerup',end,listener);
 document.addEventListener('pointercancel',end,listener);
 document.addEventListener('scroll',cancel,listener);
 document.addEventListener('contextmenu',e=>{
  if(!e.isTrusted||!eligible(e.target))return;
  if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents||suppress&&performance.now()<suppress.until){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 document.addEventListener('click',e=>{
  if(!suppress||performance.now()>=suppress.until||e.detail===0)return;
  if(Math.hypot(e.clientX-suppress.x,e.clientY-suppress.y)>24)return;
  suppress=null;e.preventDefault();e.stopImmediatePropagation();
 },true);
 window.addEventListener('blur',()=>{suppress=null;cancel();});
})();
