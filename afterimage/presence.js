'use strict';
window.afterimageCharacterReady=(() => {
 const canvas=document.getElementById('living-portrait'),desk=document.getElementById('desktop'),bop=document.getElementById('head-bop'),response=document.getElementById('bop-response');
 const ctx=canvas?.getContext('2d',{alpha:true});if(!ctx||!desk)return Promise.resolve();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:680px)');
 const rig={},eyes=[];let assembled=false,raf=0,start=null,last=-Infinity,aimX=0,aimY=0,lookX=0,lookY=0,bopAt=-Infinity,cooldownTimer=0,stillTimer=0;
 let touchId=null;
 const COOLDOWN=10000,BLUSH_MS=4100;
 const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
 function fetchSprite(name,meta){
  return new Promise((resolve,reject)=>{
   const img=new Image(),b=meta.sprites[name];img.onload=()=>resolve({name,img,b});img.onerror=()=>reject(new Error('Missing layer: '+name));img.src='whole-rig/'+b[4]+"?v=12.1";
  });
 }
 function draw(sprite){if(sprite)ctx.drawImage(sprite.img,...sprite.b.slice(0,4));}
 function pivot(x,y,angle,dx,dy,sx=1,sy=sx){
  ctx.translate(x+dx,y+dy);ctx.rotate(angle);ctx.scale(sx,sy);ctx.translate(-x,-y);
 }
 function makeEye(side){
  const white=rig[side+'-eye'],pupil=rig[side+'-pupil'],stage=document.createElement('canvas');
  stage.width=white.b[2];stage.height=white.b[3];
  return {white,pupil,stage,c:stage.getContext('2d')};
 }
 function eye(e,amount,shock){
  const {white,pupil,stage,c}=e,[wx,wy,ww,wh]=white.b,[px,py,pw,ph]=pupil.b;
  c.clearRect(0,0,ww,wh);
  const sx=1-.27*shock,sy=1-.11*shock,x=px-wx+pw*.5+lookX*ww*.101,y=py-wy+ph*.5+lookY*wh*.065;
  c.drawImage(pupil.img,x-pw*sx*.5,y-ph*sy*.5,pw*sx,ph*sy);
  c.globalCompositeOperation='destination-in';c.drawImage(white.img,0,0,ww,wh);
  c.globalCompositeOperation='destination-over';c.drawImage(white.img,0,0,ww,wh);c.globalCompositeOperation='source-over';
  const open=Math.max(.035,1-amount);ctx.drawImage(stage,wx,wy+wh*(1-open)*.45,ww,wh*open);
 }
 function cheeks(strength){
  if(strength<.012)return;
  ctx.save();ctx.globalAlpha=strength;
  draw(rig.cheek);
  ctx.translate(1228,-8);ctx.scale(-1,1);draw(rig.cheek);
  ctx.restore();
 }
 function blink(t){
  let close=0;const local=t%18;
  for(const at of [1.50,5.4,9.1,9.56,14.4,17.1]){
   const age=local-at;
   if(age>=0&&age<.30){const p=age<.104?ease(age/.104):1-ease((age-.104)/.19);close=Math.max(close,p);}
  }
  return close*.98;
 }
 function render(t,still=false){
  if(!assembled)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,1.25,1450/w,1000/h),bw=Math.max(1,Math.round(w*d)),bh=Math.max(1,Math.round(h*d));
  if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
  ctx.setTransform(bw/w,0,0,bh/h,0,0);ctx.clearRect(0,0,w,h);
  const scale=mobile.matches?Math.min(w/759,h/1295):Math.min(w/1200,h/1175),x0=w*.5-596*scale,y0=(mobile.matches?.203:.071)*h;
  if(bop){bop.style.left=(x0+321*scale)+'px';bop.style.top=(y0+35*scale)+'px';bop.style.width=(553*scale)+'px';bop.style.height=(509*scale)+'px';}
  const age=(performance.now()-bopAt)/1000,react=age>=0&&age<BLUSH_MS/1000;
  const shock=react?(still?.58:1-ease((age-.37)/1.30)):0;
  const jump=react&&!still?ease(age/.085)*(1-ease((age-.085)/.43)):0;
  const pink=react?(still?.72:ease((age-.10)/.32)*(1-ease((age-2.22)/1.80))):0;
  const blend=still?0:ease(t/.62);
  if(still||touchId!==null){lookX=desk.inert?0:aimX;lookY=desk.inert?0:aimY;}
  else{lookX+=(aimX-lookX)*.27;lookY+=(aimY-lookY)*.27;}
  // All pieces use the exact same resting pose while the glass opens.
  const realX=lookX,realY=lookY;
  const gazeBlend=!desk.inert&&(still||touchId!==null)?1:blend;
  lookX*=gazeBlend;lookY*=gazeBlend;
  const breath=blend*Math.sin(t*1.52-1.11),sway=blend*Math.sin(t*.73),phase=still?0:t%12.8;
  const approach=ease((phase-2.4)/1.35)*(1-ease((phase-5.3)/1.83));
  const other=ease((phase-8.3)/1.9)*(1-ease((phase-11.2)/1.60));
  ctx.save();ctx.translate(x0,y0);ctx.scale(scale,scale);
  pivot(558,1440,.002*sway,1.7*sway,-2.7*breath-3.1*jump,1+.012*breath,1+.005*breath);
  ctx.save();pivot(319,781,blend*(.013*Math.sin(t*.84)-.007*approach),0,-1.7*breath);draw(rig['left-arm']);ctx.restore();
  ctx.save();pivot(831,781,blend*(-.011*Math.sin(t*.77+.5)+.007*approach),0,-1.5*breath);draw(rig['right-arm']);ctx.restore();
  ctx.save();pivot(585,775,.017,0,0);draw(rig.torso);ctx.restore();
  // Hair is under the neck. Nothing is painted or draped over the neck edge.
  ctx.save();pivot(602,608,-.018*sway+.025*lookX-.048*approach+.031*other+.020*jump,5.5*lookX-7.5*approach,-4.8*approach+3.1*lookY-18*jump,1+.035*approach);
   ctx.save();pivot(586,253,blend*.009*Math.sin(t*1.44-.8),-1.2*sway,0);draw(rig['back-hair']);ctx.restore();
  ctx.restore();
  draw(rig.neck);
  ctx.save();pivot(602,608,-.018*sway+.025*lookX-.048*approach+.031*other+.020*jump,5.5*lookX-7.5*approach,-4.8*approach+3.1*lookY-18*jump,1+.035*approach);
   draw(rig.head);cheeks(pink);for(const data of eyes)eye(data,still?0:blink(t)*(1-shock),shock);
   ctx.save();pivot(583,148,-blend*.007*Math.sin(t*1.55-1.22),1.6*sway,.8*breath);draw(rig['front-hair']);ctx.restore();
  ctx.restore();
  ctx.restore();lookX=realX;lookY=realY;canvas.classList.add('ready');
 }
 function tick(now){
  if(document.hidden||reduce.matches||desk.inert||desk.dataset.character==='false'){raf=0;return;}
  if(start===null)start=now;
  if(now-last>15){render((now-start)/1000);last=now;}
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  if(raf)cancelAnimationFrame(raf);raf=0;
  if(!assembled||document.hidden||desk.dataset.character==='false')return;
  if(desk.inert)touchId=null;
  if(desk.inert||reduce.matches){start=null;last=-Infinity;lookX=0;lookY=0;render(0,true);return;}
  raf=requestAnimationFrame(tick);
 }
 function unlockBop(){
  const timeLeft=COOLDOWN-(performance.now()-bopAt);
  if(timeLeft>0){cooldownTimer=setTimeout(unlockBop,timeLeft);return;}
  bop?.removeAttribute('aria-disabled');
 }
 bop?.addEventListener('click',()=>{
  const now=performance.now();
  if(desk.inert||!assembled||now-bopAt<COOLDOWN)return;
  bopAt=now;bop.setAttribute('aria-disabled','true');
  clearTimeout(cooldownTimer);cooldownTimer=setTimeout(unlockBop,COOLDOWN);
  if(response){response.textContent='';requestAnimationFrame(()=>{response.textContent='She looks startled, then blushes.';});}
  if(reduce.matches){render(0,true);clearTimeout(stillTimer);stillTimer=setTimeout(()=>{if(reduce.matches)render(0,true);},BLUSH_MS+35);}
 });
 const clampGaze=value=>Math.max(-1,Math.min(1,value));
 function paintTouch(force=false){
  if(reduce.matches){render(0,true);return;}
  const now=performance.now();
  if(!force&&now-last<16)return;
  render(start===null?0:Math.max(0,(now-start)/1000));
  last=now;
 }
 function aim(e,immediate=false){
  if(e.pointerType==='touch'){
   const r=canvas.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const scale=mobile.matches?Math.min(r.width/759,r.height/1295):Math.min(r.width/1200,r.height/1175);
   const eyeX=r.left+r.width*.5+20*scale;
   const eyeY=r.top+(mobile.matches?.203:.071)*r.height+406*scale;
   aimX=clampGaze((e.clientX-eyeX)/(r.width*.34));aimY=clampGaze((e.clientY-eyeY)/(r.height*.28));
  }else{
   aimX=clampGaze((e.clientX/innerWidth-.5)*2.65);
   aimY=clampGaze((e.clientY/innerHeight-(mobile.matches?.47:.42))*2.6);
  }
  if(e.pointerType==='touch')paintTouch(immediate);
  else if(reduce.matches)render(0,true);
 }
 const listening={passive:true,capture:true};
 function recenter(){aimX=0;aimY=0;if(reduce.matches&&!desk.inert)render(0,true);}
 window.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!e.isPrimary||desk.inert||!desk.contains(e.target))return;
  touchId=e.pointerId;aim(e,true);
 },listening);
 window.addEventListener('pointermove',e=>{
  if(desk.inert||(e.pointerType==='touch'?e.pointerId!==touchId:touchId!==null))return;
  aim(e);
 },listening);
 function endTouch(e){
  if(e.pointerId!==touchId)return;
  touchId=null;recenter();
 }
 window.addEventListener('pointerup',endTouch,listening);
 window.addEventListener('pointercancel',endTouch,listening);
 window.addEventListener('blur',()=>{touchId=null;recenter();});
 document.documentElement.addEventListener('pointerleave',()=>{if(touchId===null)recenter();});
 window.addEventListener('afterimage-appearance',sync);
 new MutationObserver(sync).observe(desk,{attributeFilter:['inert']});
 reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 window.addEventListener('resize',()=>{if(desk.inert||reduce.matches)render(0,true)},{passive:true});
 return fetch('whole-rig/parts.json?v=12.1').then(r=>{if(!r.ok)throw new Error('Missing character manifest');return r.json();}).then(meta=>Promise.all(Object.keys(meta.sprites).map(name=>fetchSprite(name,meta)))).then(parts=>{
  for(const p of parts)rig[p.name]=p;
  eyes.push(makeEye('left'),makeEye('right'));assembled=true;if(bop)bop.hidden=false;sync();
 }).catch(()=>{});
})();
